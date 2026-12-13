// components/heartbeat/Heartbeat3DLoading.tsx
export function Heartbeat3DLoading() {
  return (
    <div className="h-80 w-full rounded-xl overflow-hidden relative bg-gradient-to-br from-secondary/50 to-secondary/20">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary to-primary/20 animate-spin"></div>
            <div className="absolute inset-4 rounded-full bg-background flex items-center justify-center">
              <div className="w-6 h-6 rounded-full bg-primary animate-pulse"></div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Initializing 3D Hologram...</p>
        </div>
      </div>
      
      {/* Animated grid */}
      <div className="absolute inset-0 opacity-20">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="absolute h-px w-full bg-primary/30"
            style={{ top: `${i * 10}%` }}
          />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-px h-full bg-primary/30"
            style={{ left: `${i * 10}%` }}
          />
        ))}
      </div>
    </div>
  );
}