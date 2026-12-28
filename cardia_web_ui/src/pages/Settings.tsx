import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Globe,
  Accessibility,
  Eye,
  Shield,
  Wifi,
  WifiOff,
  RotateCcw,
  Info,
  AlertTriangle,
  Lock,
  Database,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { resetDemoState } from "@/lib/demoData";

export default function Settings() {
  const { toast } = useToast();
  const [language, setLanguage] = useState("en");
  const [fontSize, setFontSize] = useState([16]);
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const resetDemoData = () => {
    resetDemoState();
    toast({
      title: "Demo Data Reset",
      description: "All mock data has been reset to default values.",
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Settings & Safety</h1>
          <p className="text-muted-foreground">
            Configure accessibility, privacy, and system preferences
          </p>
        </div>

        {/* Language */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Language & Region
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Interface Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">🇺🇸 English</SelectItem>
                  <SelectItem value="es">🇪🇸 Español</SelectItem>
                  <SelectItem value="fr">🇫🇷 Français</SelectItem>
                  <SelectItem value="hi">🇮🇳 हिंदी</SelectItem>
                  <SelectItem value="zh">🇨🇳 中文</SelectItem>
                  <SelectItem value="ar">🇸🇦 العربية</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                CARDIA supports multilingual care plan recommendations
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Accessibility */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Accessibility className="w-5 h-5 text-primary" />
              Accessibility Options
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Font Size */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Font Size
                </Label>
                <span className="text-sm text-muted-foreground">{fontSize[0]}px</span>
              </div>
              <Slider
                value={fontSize}
                onValueChange={setFontSize}
                min={12}
                max={24}
                step={2}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Small</span>
                <span>Default</span>
                <span>Large</span>
              </div>
            </div>

            {/* High Contrast */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  High Contrast Mode
                </Label>
                <p className="text-xs text-muted-foreground">
                  Increase contrast for better visibility
                </p>
              </div>
              <Switch checked={highContrast} onCheckedChange={setHighContrast} />
            </div>

            {/* Reduce Motion */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Reduce Motion</Label>
                <p className="text-xs text-muted-foreground">
                  Minimize animations and transitions
                </p>
              </div>
              <Switch checked={reduceMotion} onCheckedChange={setReduceMotion} />
            </div>
          </CardContent>
        </Card>

        {/* Privacy Notice */}
        <Card className="shadow-card border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Privacy & Data
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-success/10 border border-success/20">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-success">Privacy-First Design</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    CARDIA uses <strong>synthetic data only</strong> for this demonstration. 
                    No real patient data is collected, stored, or transmitted.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-secondary/50">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Local Processing</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    In production, CARDIA is designed to process health data locally on-device, 
                    with optional encrypted sync for backup. Real-time heartbeat monitoring 
                    runs entirely on edge devices.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Offline Mode */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Wifi className="w-5 h-5 text-primary" />
              Offline Capability
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
                <WifiOff className="w-6 h-6 text-success" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Offline Mode Ready</p>
                <p className="text-sm text-muted-foreground">
                  Core features work without internet connection
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p className="font-medium">Available Offline:</p>
              <ul className="space-y-1 text-muted-foreground pl-4">
                <li>✓ View cached care plans and trends</li>
                <li>✓ Log health data (syncs when online)</li>
                <li>✓ Real-time heartbeat monitoring</li>
                <li>✓ GSM-based emergency alerts</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Demo Controls */}
        <Card className="shadow-card border-dashed">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="w-5 h-5 text-muted-foreground" />
              Demo Controls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Reset Demo Data</p>
                <p className="text-sm text-muted-foreground">
                  Restore all mock data to initial state
                </p>
              </div>
              <Button variant="outline" onClick={resetDemoData} className="gap-2">
                <RotateCcw className="w-4 h-4" />
                Reset Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Safety Disclaimer */}
        <Card className="bg-warning/5 border-warning/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-warning flex-shrink-0" />
              <div>
                <p className="font-medium">Important Safety Information</p>
                <p className="text-sm text-muted-foreground mt-1">
                  CARDIA is a prototype demonstration for chronic disease care planning. 
                  It is <strong>not a certified medical device</strong> and should not be used 
                  for actual clinical decisions. Always consult qualified healthcare professionals 
                  for medical advice.
                </p>
                <p className="text-xs text-muted-foreground mt-3">
                  Built with ❤️ for healthcare innovation | Hackathon Prototype 2026
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
