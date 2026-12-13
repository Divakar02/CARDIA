package com.simbridge.cardia

import android.annotation.SuppressLint
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.*
import android.widget.ProgressBar
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.isVisible
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import com.google.android.material.snackbar.Snackbar
import java.net.URL
import kotlin.system.exitProcess

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var swipeRefreshLayout: SwipeRefreshLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var networkChangeReceiver: BroadcastReceiver

    private val PREFS_NAME = "cardia_prefs"
    private val KEY_FRONTEND_URL = "frontend_url"
    private val KEY_LAST_URL = "last_loaded_url"

    private val DEFAULT_URL = "http://192.168.1.12:8080"
    private val TIMEOUT_DURATION = 15000L // 15 seconds
    private var isPageLoaded = false
    private var timeoutHandler = Handler(Looper.getMainLooper())
    private var isOfflineMode = false

    // For handling double back press to exit
    private var backPressedOnce = false
    private val exitHandler = Handler(Looper.getMainLooper())
    private val exitRunnable = Runnable { backPressedOnce = false }

    companion object {
        private const val USER_AGENT = "CardiaApp/1.0"
        private const val MAX_CACHE_SIZE = 50 * 1024 * 1024 // 50MB
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Set immersive fullscreen mode
        setImmersiveMode()

        // Initialize views
        setupViews()

        // Configure WebView
        configureWebView()

        // Setup network monitoring
        setupNetworkMonitoring()

        // Handle back button
        setupBackButtonHandler()

        // Load URL with retry logic
        loadUrlWithRetry()
    }

    private fun setImmersiveMode() {
        window.setFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN,
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        )

        window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_FULLSCREEN
                        or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                )
    }

    private fun setupViews() {
        // Create main container
        val mainLayout = SwipeRefreshLayout(this).apply {
            id = R.id.swipe_refresh_layout
            setColorSchemeResources(
                android.R.color.holo_blue_bright,
                android.R.color.holo_green_light,
                android.R.color.holo_orange_light,
                android.R.color.holo_red_light
            )
            setOnRefreshListener {
                reloadCurrentPage()
            }
        }

        // Create WebView
        webView = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
        }

        // Create progress bar
        progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            )
            progress = 0
            isVisible = true
        }

        // Add views to layout
        mainLayout.addView(webView)
        mainLayout.addView(progressBar)

        swipeRefreshLayout = mainLayout
        setContentView(mainLayout)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val settings = webView.settings

        // Basic settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.setAppCacheEnabled(true)
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        // Security settings
        settings.allowFileAccess = false
        settings.allowContentAccess = true
        settings.allowFileAccessFromFileURLs = false
        settings.allowUniversalAccessFromFileURLs = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW

        // Performance settings
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.loadsImagesAutomatically = true
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false
        settings.layoutAlgorithm = WebSettings.LayoutAlgorithm.NORMAL

        // Advanced settings
        settings.setSupportMultipleWindows(false)
        settings.javaScriptCanOpenWindowsAutomatically = false
        settings.mediaPlaybackRequiresUserGesture = false
        settings.setGeolocationEnabled(false)

        // Set user agent
        settings.userAgentString = "$USER_AGENT ${settings.userAgentString}"

        // Set cache
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.safeBrowsingEnabled = true
        }
        settings.setAppCachePath(cacheDir.path)
        settings.setAppCacheMaxSize(MAX_CACHE_SIZE)

        // WebView client with enhanced error handling
        webView.webViewClient = object : WebViewClient() {
            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)

                if (request?.isForMainFrame == true) {
                    timeoutHandler.removeCallbacksAndMessages(null)

                    if (!isPageLoaded) {
                        // Show error dialog after delay
                        Handler(Looper.getMainLooper()).postDelayed({
                            if (!isPageLoaded && !isFinishing) {
                                showErrorDialog(error?.description?.toString())
                            }
                        }, 1000)
                    }
                }
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                super.onReceivedHttpError(view, request, errorResponse)
                if (request?.isForMainFrame == true) {
                    showSnackbar("HTTP Error: ${errorResponse?.statusCode}")
                }
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                super.onPageStarted(view, url, favicon)
                isPageLoaded = false
                progressBar.isVisible = true
                progressBar.progress = 10

                // Set timeout
                timeoutHandler.postDelayed({
                    if (!isPageLoaded && !isFinishing) {
                        showErrorDialog("Connection timeout")
                    }
                }, TIMEOUT_DURATION)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                isPageLoaded = true
                timeoutHandler.removeCallbacksAndMessages(null)
                progressBar.isVisible = false
                swipeRefreshLayout.isRefreshing = false

                // Save last loaded URL
                url?.let { saveLastUrl(it) }

                // Re-enable immersive mode after page load
                Handler(Looper.getMainLooper()).postDelayed({
                    setImmersiveMode()
                }, 100)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val url = request.url.toString()

                // Handle external URLs in browser
                if (!url.startsWith("http://") && !url.startsWith("https://")) {
                    try {
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(intent)
                        return true
                    } catch (e: Exception) {
                        showSnackbar("Cannot open external link")
                    }
                }

                // For http/https URLs, check if same domain
                val currentDomain = getDomainFromUrl(webView.url ?: "")
                val newDomain = getDomainFromUrl(url)

                return if (currentDomain != newDomain) {
                    // Different domain - ask user
                    showExternalLinkDialog(url)
                    true
                } else {
                    false
                }
            }
        }

        // WebChromeClient for progress updates
        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                super.onProgressChanged(view, newProgress)
                progressBar.progress = newProgress
                if (newProgress >= 100) {
                    progressBar.isVisible = false
                }
            }

            override fun onReceivedTitle(view: WebView?, title: String?) {
                super.onReceivedTitle(view, title)
                // Optional: Update activity title
                // supportActionBar?.title = title
            }
        }
    }

    private fun setupNetworkMonitoring() {
        networkChangeReceiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                if (isNetworkAvailable()) {
                    if (isOfflineMode) {
                        isOfflineMode = false
                        showSnackbar("Network restored")
                        reloadCurrentPage()
                    }
                } else {
                    isOfflineMode = true
                    showSnackbar("No internet connection", Snackbar.LENGTH_INDEFINITE)
                }
            }
        }

        val filter = IntentFilter(ConnectivityManager.CONNECTIVITY_ACTION)
        registerReceiver(networkChangeReceiver, filter)
    }

    private fun setupBackButtonHandler() {
        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (webView.canGoBack()) {
                        webView.goBack()
                    } else {
                        if (backPressedOnce) {
                            exitHandler.removeCallbacks(exitRunnable)
                            finishAffinity()
                            exitProcess(0)
                        } else {
                            backPressedOnce = true
                            showSnackbar("Press back again to exit")
                            exitHandler.postDelayed(exitRunnable, 2000)
                        }
                    }
                }
            }
        )
    }

    private fun loadUrlWithRetry() {
        val savedUrl = getSavedFrontendUrl()
        val lastUrl = getLastUrl()

        // Try last URL first, then saved URL, then default
        val urlToLoad = when {
            lastUrl.isNotEmpty() && isValidUrl(lastUrl) -> lastUrl
            savedUrl.isNotEmpty() && isValidUrl(savedUrl) -> savedUrl
            else -> DEFAULT_URL
        }

        webView.loadUrl(urlToLoad)
    }

    private fun reloadCurrentPage() {
        if (isNetworkAvailable()) {
            webView.reload()
        } else {
            swipeRefreshLayout.isRefreshing = false
            showSnackbar("Cannot refresh - no internet connection")
        }
    }

    private fun showErrorDialog(errorMessage: String? = null) {
        if (isFinishing || isDestroyed) return

        AlertDialog.Builder(this)
            .setTitle("Connection Error")
            .setMessage(
                "Unable to connect to the server.\n\n" +
                        "Error: ${errorMessage ?: "Unknown error"}\n\n" +
                        "Please check:\n" +
                        "• Server is running\n" +
                        "• Correct IP address and port\n" +
                        "• Network connection"
            )
            .setCancelable(false)
            .setPositiveButton("Change URL") { _, _ ->
                showUrlInputDialog()
            }
            .setNegativeButton("Retry") { _, _ ->
                loadUrlWithRetry()
            }
            .setNeutralButton("Use Default") { _, _ ->
                saveFrontendUrl(DEFAULT_URL)
                loadUrlWithRetry()
            }
            .show()
    }

    private fun showUrlInputDialog() {
        val input = EditText(this).apply {
            hint = "https://example.com:8080"
            setText(getSavedFrontendUrl())
            setSelection(text.length)
        }

        AlertDialog.Builder(this)
            .setTitle("Server URL")
            .setMessage("Enter the full URL of your Cardia frontend:")
            .setView(input)
            .setPositiveButton("Save & Connect") { _, _ ->
                val url = input.text.toString().trim()
                if (isValidUrl(url)) {
                    saveFrontendUrl(url)
                    loadUrlWithRetry()
                } else {
                    showSnackbar("Invalid URL format")
                    showUrlInputDialog()
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun showExternalLinkDialog(url: String) {
        AlertDialog.Builder(this)
            .setTitle("Open External Link")
            .setMessage("Open in browser?")
            .setPositiveButton("Open") { _, _ ->
                try {
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(intent)
                } catch (e: Exception) {
                    showSnackbar("Cannot open link")
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun showSnackbar(message: String, duration: Int = Snackbar.LENGTH_SHORT) {
        Snackbar.make(
            swipeRefreshLayout,
            message,
            duration
        ).show()
    }

    // Storage methods
    private fun getSavedFrontendUrl(): String {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_FRONTEND_URL, DEFAULT_URL) ?: DEFAULT_URL
    }

    private fun saveFrontendUrl(url: String) {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putString(KEY_FRONTEND_URL, url).apply()
    }

    private fun getLastUrl(): String {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_LAST_URL, "") ?: ""
    }

    private fun saveLastUrl(url: String) {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putString(KEY_LAST_URL, url).apply()
    }

    // Utility methods
    private fun isValidUrl(url: String): Boolean {
        return try {
            val uri = Uri.parse(url)
            (uri.scheme == "http" || uri.scheme == "https") &&
                    uri.host != null &&
                    uri.host!!.isNotEmpty() &&
                    URL(url).toURI() != null
        } catch (e: Exception) {
            false
        }
    }

    private fun getDomainFromUrl(url: String): String {
        return try {
            Uri.parse(url).host ?: ""
        } catch (e: Exception) {
            ""
        }
    }

    private fun isNetworkAvailable(): Boolean {
        val connectivityManager = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val network = connectivityManager.activeNetwork ?: return false
            val capabilities = connectivityManager.getNetworkCapabilities(network) ?: return false

            return capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                    capabilities.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                    capabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)
        } else {
            @Suppress("DEPRECATION")
            val networkInfo = connectivityManager.activeNetworkInfo ?: return false
            @Suppress("DEPRECATION")
            return networkInfo.isConnected
        }
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        // Handle volume keys if needed
        if (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN || keyCode == KeyEvent.KEYCODE_VOLUME_UP) {
            // Optionally handle volume keys here
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        setImmersiveMode()
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
    }

    override fun onDestroy() {
        super.onDestroy()

        // Unregister network receiver
        try {
            unregisterReceiver(networkChangeReceiver)
        } catch (e: IllegalArgumentException) {
            // Receiver was not registered
        }

        // Clean up handlers
        timeoutHandler.removeCallbacksAndMessages(null)
        exitHandler.removeCallbacksAndMessages(null)

        // Proper WebView cleanup
        webView.apply {
            stopLoading()
            settings.javaScriptEnabled = false
            clearHistory()
            clearCache(true)
            loadUrl("about:blank")

            // Remove from parent
            (parent as? ViewGroup)?.removeView(this)

            // Destroy in separate runnable to avoid crashes
            post {
                destroy()
            }
        }
    }
}

// Add to your res/values/ids.xml or create it:
// <?xml version="1.0" encoding="utf-8"?>
// <resources>
//     <item name="swipe_refresh_layout" type="id" />
// </resources>