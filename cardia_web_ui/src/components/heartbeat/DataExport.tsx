// components/heartbeat/DataExport.tsx - ENHANCED
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Database, Download, Copy, RefreshCw, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface DataExportProps {
  rawJson: any;
  isLoading: boolean;
}

export default function DataExport({ rawJson, isLoading }: DataExportProps) {
  const { toast } = useToast();
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = () => {
    if (!rawJson) return;
    
    navigator.clipboard.writeText(JSON.stringify(rawJson, null, 2));
    toast({
      title: "Copied!",
      description: "JSON data copied to clipboard",
      duration: 2000,
    });
  };

  const handleDownload = () => {
    if (!rawJson) return;
    
    const dataStr = JSON.stringify(rawJson, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cardia-raw-data-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Downloaded!",
      description: "Raw data downloaded as JSON file",
      duration: 2000,
    });
  };

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  return (
    <Card className="border-0 shadow-xl backdrop-blur-sm bg-card/95">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Database className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Raw Sensor Data</CardTitle>
              <p className="text-sm text-muted-foreground">
                {rawJson?.mode === "SAFE_SIMULATION" 
                  ? "Using rhythmic simulation data" 
                  : "Live sensor telemetry"}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleCopy}
              className="gap-2 hover:bg-primary/10"
            >
              <Copy className="w-4 h-4" />
              Copy
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleDownload}
              className="gap-2 hover:bg-primary/10"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsExpanded(!isExpanded)}
              className="gap-2 hover:bg-primary/10"
            >
              {isExpanded ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              {isExpanded ? "Collapse" : "Expand"}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsAutoRefresh(!isAutoRefresh)}
              className={`gap-2 ${isAutoRefresh ? 'bg-primary/20' : ''}`}
            >
              <RefreshCw className={`w-4 h-4 ${isAutoRefresh ? 'animate-spin' : ''}`} />
              {isAutoRefresh ? "Auto" : "Manual"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div className="text-xs text-muted-foreground mb-2 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            Last updated: {new Date().toLocaleTimeString()}
          </div>
          <pre className={`text-xs bg-gradient-to-b from-secondary/50 to-secondary/20 p-4 rounded-lg overflow-auto border ${
            isExpanded ? 'max-h-96' : 'max-h-64'
          } backdrop-blur-sm transition-all duration-300`}>
            {rawJson ? JSON.stringify(rawJson, null, 2) : 'No data available'}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}