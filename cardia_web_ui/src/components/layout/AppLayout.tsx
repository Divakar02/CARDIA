import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileInput,
  TrendingUp,
  History,
  Heart,
  Settings,
  Menu,
  X,
  Wifi,
  WifiOff,
  Globe,
  User,
  GitCompare,
  BookOpen,
  Pill,
  UserCircle,
  Bell,
  ChevronRight,
  HeartPulse,
  HeartHandshake,
  Eye,
  Vibrate,
  Computer,
  LucideVibrate,
  AlertTriangle,
  Phone,
  MessageSquare,
  Navigation,
  Info,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ThemeToggle } from "@/components/ThemeToggle";

const navigation = [

  { name: "Meddy Buddy", href: "/meddybuddy", icon: HeartHandshake },


  { name: "Heartbeat Detector", href: "/heartbeat", icon: HeartPulse },
    { name: "Heartbeat Stimulation", href: "/log-input", icon: Computer },
    { name: "Heartbeat Insights", href: "/dashboard", icon: LayoutDashboard },
  { name: "Seizure Detector", href: "/seizure", icon: Vibrate },
  { name: "Fall Detector", href: "/visionguard", icon: Eye },

  // { name: "Trends & Insights", href: "/trends", icon: TrendingUp },

  { name: "Care Plan History", href: "/history", icon: History },
  { name: "Plan Comparison", href: "/comparison", icon: GitCompare },

  { name: "Guidelines", href: "/guidelines", icon: BookOpen },


  { name: "Medication Reminder", href: "/medications", icon: Pill },
  { name: "Patient Profile", href: "/profile", icon: UserCircle },
  { name: "Settings & Safety", href: "/settings", icon: Settings },

];

// SimBridge API base used by the global Emergency Response overlay.
// Extracted from VisionGuard.tsx so Call / Alert / Location work app-wide.
const SIMBRIDGE_API = "http://10.84.224.150:9090";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOffline] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  // ---------------------------------------------------------------------
  // Global Emergency Response state (moved from VisionGuard.tsx)
  // ---------------------------------------------------------------------
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [smsRecipients, setSmsRecipients] = useState<string>("");
  const [smsMessage, setSmsMessage] = useState<string>(
    "Emergency: Assistance required at [Location]."
  );
  const [emergencyAction, setEmergencyAction] = useState<"call" | "alert" | "location">("call");
  const [isSending, setIsSending] = useState(false);

  // Emergency Response Functions (unchanged logic from VisionGuard.tsx)
  const makeEmergencyCall = async () => {
    try {
      console.log("Attempting to make call to:", SIMBRIDGE_API + "/make-call");
      const response = await fetch(SIMBRIDGE_API + "/make-call", {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ number: "6385585685" }),
      });

      const data = await response.text();
      console.log("Call response:", response.status, data);

      if (response.ok) {
        alert("✅ Emergency call initiated to Care Taker");
      } else {
        alert(`❌ Failed to initiate emergency call: ${response.status} - ${data}`);
      }
    } catch (error) {
      console.error("Error making emergency call:", error);
      alert(
        `❌ Error making emergency call: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  };

  const sendBulkSMS = async (numbers: string[], message: string) => {
    const results = [];
    for (const number of numbers) {
      try {
        console.log(`Sending SMS to ${number}`);
        const response = await fetch(SIMBRIDGE_API + "/send-sms", {
          method: "POST",
          mode: "cors",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            number: number.trim(),
            message: message,
          }),
        });

        const data = await response.text();
        results.push({
          number,
          success: response.ok,
          status: response.status,
          data: data,
        });

        // Small delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (error) {
        results.push({
          number,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return results;
  };

  const sendLocationAlert = async () => {
    const numbers = smsRecipients
      .split(",")
      .map((num) => num.trim())
      .filter((num) => num);
    if (numbers.length === 0) {
      alert("Please enter at least one phone number");
      return;
    }

    let locationMessage = "Location unavailable";
    try {
      if (navigator.geolocation) {
        const position = await new Promise<GeolocationPosition>(
          (resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 5000,
              maximumAge: 0,
            });
          }
        );

        locationMessage = `Current Location: https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
      }
    } catch (error) {
      console.log("Geolocation error:", error);
      locationMessage =
        "Current Location: 123 Main St, Care Facility. Coordinates: 40.7128° N, 74.0060° W";
    }

    const message = `${smsMessage}\n\n📍 ${locationMessage}`;

    setIsSending(true);
    const results = await sendBulkSMS(numbers, message);
    setIsSending(false);

    const successCount = results.filter((r) => r.success).length;
    const failedCount = results.filter((r) => !r.success).length;

    if (failedCount === 0) {
      alert(`✅ Location alerts sent successfully to ${successCount} recipient(s)`);
    } else {
      alert(
        `⚠️ Sent to ${successCount}/${numbers.length} recipients. ${failedCount} failed. Check console for details.`
      );
      console.log("SMS Results:", results);
    }

    setShowSmsModal(false);
  };

  const sendAlertToCaregivers = async () => {
    const numbers = smsRecipients
      .split(",")
      .map((num) => num.trim())
      .filter((num) => num);
    if (numbers.length === 0) {
      alert("Please enter at least one phone number");
      return;
    }

    const alertMessage = `${smsMessage}\n\n🚨 EMERGENCY: Immediate assistance required.`;

    setIsSending(true);
    const results = await sendBulkSMS(numbers, alertMessage);
    setIsSending(false);

    const successCount = results.filter((r) => r.success).length;
    const failedCount = results.filter((r) => !r.success).length;

    if (failedCount === 0) {
      alert(`✅ Alerts sent successfully to ${successCount} caregiver(s)`);
    } else {
      alert(
        `⚠️ Sent to ${successCount}/${numbers.length} recipients. ${failedCount} failed. Check console for details.`
      );
      console.log("Alert Results:", results);
    }

    setShowSmsModal(false);
  };

  const handleEmergencyAction = async (action: "call" | "alert" | "location") => {
    setEmergencyAction(action);

    if (action === "call") {
      await makeEmergencyCall();
    } else {
      setShowSmsModal(true);
    }
  };
  // ---------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      {/* Animated Background Gradient */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-transparent rounded-full blur-3xl animate-pulse-slow opacity-50" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-purple-500/5 via-transparent to-transparent rounded-full blur-3xl animate-pulse-slow opacity-50" style={{ animationDelay: '1s' }} />
      </div>

      {/* Top Bar with Glassmorphism */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50 shadow-lg shadow-black/5">
        <div className="flex h-16 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden hover:bg-secondary/80 transition-all duration-300 hover:scale-105"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? (
                <X className="h-5 w-5 transition-transform duration-300 rotate-90" />
              ) : (
                <Menu className="h-5 w-5 transition-transform duration-300" />
              )}
            </Button>
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 via-pink-500 to-purple-600 shadow-lg shadow-primary/25 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-xl group-hover:shadow-primary/40">
                <Heart className="h-5 w-5 text-white animate-pulse-soft" />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  CARDIA
                </span>
                <span className="text-[10px] text-muted-foreground font-medium -mt-1">
                  Health Intelligence
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-secondary/80 transition-all duration-300 hover:scale-105"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 border-2 border-background animate-pulse" />
            </Button>

            {/* Offline/Online Badge with Animation */}
            <div
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-500 shadow-sm",
                isOffline
                  ? "bg-gradient-to-r from-orange-500/10 to-red-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20"
                  : "bg-gradient-to-r from-emerald-500/10 to-green-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              )}
            >
              {isOffline ? (
                <>
                  <WifiOff className="h-3.5 w-3.5 animate-pulse" />
                  <span>Offline</span>
                </>
              ) : (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  <span>Online</span>
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </>
              )}
            </div>

            {/* Language Selector */}
            <Select defaultValue="en">
              <SelectTrigger className="w-[110px] h-9 text-xs border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-sm">
                <Globe className="h-3.5 w-3.5 mr-1.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="hi">हिंदी</SelectItem>
              </SelectContent>
            </Select>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Profile with Status */}
            <div className="flex items-center gap-2.5 rounded-full bg-gradient-to-r from-secondary to-secondary/50 px-3 py-1.5 border border-border/50 hover:border-primary/50 transition-all duration-300 cursor-pointer hover:shadow-md group">
              <div className="relative">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background animate-pulse-soft" />
              </div>
              <span className="text-sm font-medium hidden sm:inline">Divakar Ejlan</span>
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-16 bottom-0 z-40 w-72 border-r border-border/50 backdrop-blur-xl bg-card/95 shadow-2xl shadow-black/10 transition-all duration-500 ease-in-out lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-purple-500/5 pointer-events-none" />
        
        <nav className="relative flex flex-col gap-1.5 p-4 overflow-y-auto h-[calc(100vh-12rem)]">
          {navigation.map((item, index) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                onMouseEnter={() => setHoveredItem(item.name)}
                onMouseLeave={() => setHoveredItem(null)}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-300",
                  "hover:translate-x-1",
                  isActive
                    ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 scale-[1.02]"
                    : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground hover:shadow-md"
                )}
                style={{
                  animationDelay: `${index * 50}ms`,
                  animation: sidebarOpen ? 'slideInLeft 0.3s ease-out forwards' : 'none'
                }}
              >
                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full shadow-lg animate-pulse-soft" />
                )}
                
                {/* Icon with Animation */}
                <div className={cn(
                  "transition-all duration-300",
                  isActive ? "scale-110" : "group-hover:scale-110"
                )}>
                  <item.icon className={cn(
                    "h-5 w-5 transition-all duration-300",
                    isActive && "drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
                  )} />
                </div>
                
                <span className="flex-1">{item.name}</span>
                
                {/* Hover Arrow */}
                <ChevronRight className={cn(
                  "h-4 w-4 transition-all duration-300",
                  hoveredItem === item.name || isActive 
                    ? "opacity-100 translate-x-0" 
                    : "opacity-0 -translate-x-2"
                )} />

                {/* Gradient Overlay on Hover */}
                {!isActive && (
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/0 via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Enhanced Safety Disclaimer */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="relative rounded-xl bg-gradient-to-br from-secondary/80 to-secondary/40 backdrop-blur-sm p-4 border border-border/50 shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300">
            {/* Animated Border Glow */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-red-500/20 to-pink-500/20 border border-red-500/30">
                  <span className="text-sm">⚕️</span>
                </div>
                <p className="font-semibold text-foreground text-sm">Medical Disclaimer</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                CARDIA is for informational purposes only. Always consult your healthcare provider for medical advice.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Enhanced Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-md lg:hidden animate-fadeIn"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content with Smooth Transition */}
      <main className="pt-16 lg:pl-72 transition-all duration-300">
        <div className="p-6 lg:p-8 animate-fadeIn">{children}</div>
      </main>

      {/* ------------------------------------------------------------- */}
      {/* Global Emergency Response Overlay (extracted from VisionGuard) */}
      {/* Floats above every page so Call / Alert / Location are always */}
      {/* one tap away, regardless of which feature screen is active.   */}
      {/* ------------------------------------------------------------- */}
      <div className="fixed bottom-4 right-4 z-40 w-[min(92vw,26rem)] lg:left-auto">
        <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-black rounded-xl border border-red-900/40 shadow-2xl p-5">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2.5 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white leading-tight">Emergency Response</h3>
              <p className="text-xs text-gray-400">Immediate action protocols</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleEmergencyAction("call")}
              className="px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-lg text-white text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all shadow-md hover:shadow-lg"
            >
              <Phone className="w-4 h-4" />
              <span>Call Care Taker</span>
            </button>

            <button
              onClick={() => handleEmergencyAction("alert")}
              className="px-3 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-lg text-white text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all shadow-md hover:shadow-lg"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Alert Caregivers</span>
            </button>

            <button
              onClick={() => handleEmergencyAction("location")}
              className="px-3 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-lg text-white text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all shadow-md hover:shadow-lg"
            >
              <Navigation className="w-4 h-4" />
              <span>Share Location</span>
            </button>
          </div>
        </div>
      </div>

      {/* SMS / Location Modal (shared by Alert Caregivers & Share Location) */}
      {showSmsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {emergencyAction === "location" ? "Share Location" : "Alert Caregivers"}
                </h3>
                <button
                  onClick={() => setShowSmsModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <XCircle className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Numbers <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={smsRecipients}
                    onChange={(e) => setSmsRecipients(e.target.value)}
                    placeholder="+1234567890, +0987654321"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Enter multiple numbers separated by commas
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Message
                  </label>
                  <textarea
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                  <p className="text-sm text-blue-700 dark:text-blue-300 flex items-start">
                    <Info className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>
                      {emergencyAction === "location"
                        ? "Location data will be attached to the message automatically."
                        : "This will send an emergency alert to all specified caregivers."}
                    </span>
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={
                      emergencyAction === "location"
                        ? sendLocationAlert
                        : sendAlertToCaregivers
                    }
                    disabled={isSending}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-60 text-white rounded-lg font-medium transition-all"
                  >
                    {isSending ? "Sending..." : "Send"}
                  </button>
                  <button
                    onClick={() => setShowSmsModal(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-medium transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.05);
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-pulse-soft {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};