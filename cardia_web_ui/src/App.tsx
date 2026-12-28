// App.tsx - Optimized and Cleaned Version
import { lazy, Suspense, useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, useLocation, useNavigate } from "react-router-dom";
import { ThemeProvider } from "@/hooks/use-theme";
import ErrorBoundary from "@/components/layout/ErrorBoundary";
import LoadingScreen from "@/components/layout/LoadingScreen";
import SeizureDetector from "./pages/SeizureDetector";

// Lazy load pages for better performance
const Landing = lazy(() => import("./pages/Landing"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const LogInput = lazy(() => import("./pages/LogInput"));
const Trends = lazy(() => import("./pages/Trends"));
const History = lazy(() => import("./pages/History"));
const CarePlanComparison = lazy(() => import("./pages/CarePlanComparison"));
const GuidelinesExplorer = lazy(() => import("./pages/GuidelinesExplorer"));
const HeartbeatAnalysis = lazy(() => import("./pages/HeartBeatAnalysis"));
const MedicationReminders = lazy(() => import("./pages/MedicationReminders"));
const PatientProfile = lazy(() => import("./pages/PatientProfile"));
const Settings = lazy(() => import("./pages/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));
const MeddyBuddy = lazy(() => import("./pages/MeddyBuddy"));
const FeelYourBeat = lazy(() => import("./pages/FeelYourBeat"));
const VisionGuard = lazy(() => import("./pages/VisionGuard"));

// Configure QueryClient with optimized defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      gcTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: true,
      refetchOnMount: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Page wrapper with guaranteed loading screen
const PageWrapper = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState(location.pathname);

  useEffect(() => {
    // Trigger loading on path change
    if (location.pathname !== currentPath) {
      setIsLoading(true);
      setCurrentPath(location.pathname);
    }
  }, [location.pathname, currentPath]);

  if (isLoading) {
    return (
      <LoadingScreen 
        key={location.pathname} // Force new instance on route change
        onLoadingComplete={() => setIsLoading(false)} 
      />
    );
  }

  return <>{children}</>;
};

// Suspense wrapper - simpler approach
const PageSuspense = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  
  return (
    <Suspense 
      key={location.pathname}
      fallback={<LoadingScreen onLoadingComplete={() => {}} />}
    >
      <PageWrapper>
        {children}
      </PageWrapper>
    </Suspense>
  );
};

// Create router
const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <PageSuspense>
        <Landing />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/meddybuddy",
    element: (
      <PageSuspense>
        <MeddyBuddy />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/dashboard",
    element: (
      <PageSuspense>
        <Dashboard />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/feelyourbeat",
    element: (
      <PageSuspense>
        <FeelYourBeat />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/log-input",
    element: (
      <PageSuspense>
        <LogInput />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/trends",
    element: (
      <PageSuspense>
        <Trends />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/history",
    element: (
      <PageSuspense>
        <History />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
   {
    path: "/seizure",
    element: (
      <PageSuspense>
        <SeizureDetector />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/visionguard",
    element: (
      <PageSuspense>
        <VisionGuard />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/comparison",
    element: (
      <PageSuspense>
        <CarePlanComparison />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/guidelines",
    element: (
      <PageSuspense>
        <GuidelinesExplorer />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/heartbeat",
    element: (
      <PageSuspense>
        <HeartbeatAnalysis />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/medications",
    element: (
      <PageSuspense>
        <MedicationReminders />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/profile",
    element: (
      <PageSuspense>
        <PatientProfile />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "/settings",
    element: (
      <PageSuspense>
        <Settings />
      </PageSuspense>
    ),
    errorElement: <ErrorBoundary><div>Error loading page</div></ErrorBoundary>,
  },
  {
    path: "*",
    element: (
      <PageSuspense>
        <NotFound />
      </PageSuspense>
    ),
  },
], { basename: import.meta.env.BASE_URL });

const App = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <TooltipProvider delayDuration={300} skipDelayDuration={500}>
            {/* Global UI Providers */}
            <Toaster />
            
            {/* Main Router */}
            <RouterProvider router={router} />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;