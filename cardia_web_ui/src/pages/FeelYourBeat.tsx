import { useEffect, useState } from "react"
import { AppLayout } from "@/components/layout/AppLayout"

type LiveVitals = {
  status: "LIVE"
  bpm: number
  spo2: number
  respiration: number
  pulse_strength: number
  stress_index: number
}

type NoHand = {
  status: "NO_HAND"
  message: string
}

type VitalsData = LiveVitals | NoHand

const POLL_INTERVAL = 1000

export default function FeelYourBeat() {
  const [data, setData] = useState<VitalsData | null>(null)

  useEffect(() => {
    const updateSyntheticVitals = () => {
      const tick = Math.floor(Date.now() / 5000)
      setData({
        status: "LIVE",
        bpm: 70 + (tick % 7),
        spo2: 97 + (tick % 2),
        respiration: 14 + (tick % 3),
        pulse_strength: 78 + (tick % 8),
        stress_index: 22 + (tick % 10),
      })
    }

    updateSyntheticVitals()
    const timer = window.setInterval(updateSyntheticVitals, POLL_INTERVAL)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6 px-1">
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-200">
          <strong>Prototype simulation:</strong> readings are generated locally for interface demonstration. No pulse sensor is connected. Values are not measurements and must not be used for health decisions.
        </div>
        <Header simulated />

        {!data ? (
          <LoadingState />
        ) : data.status === "NO_HAND" ? (
          <NoHandState message={data.message} />
        ) : (
          <LiveDashboard data={data} />
        )}
      </div>
    </AppLayout>
  )
}

/* ---------- UI SECTIONS ---------- */

function Header({ simulated }: { simulated: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <h1 className="text-2xl font-semibold text-slate-800">
        FeelYourBeat
      </h1>

      {simulated && (
        <span className="text-xs px-3 py-1 rounded-full bg-blue-100 text-blue-700">
          Synthetic demo data
        </span>
      )}
    </div>
  )
}

function NoHandState({ message }: { message: string }) {
  return (
    <div className="h-96 bg-white rounded-2xl shadow flex flex-col items-center justify-center">
      <div className="text-6xl animate-pulse text-rose-400 mb-4">❤️</div>
      <p className="text-lg text-slate-700">{message}</p>
      <p className="text-sm text-slate-500 mt-1">
        Gently place your finger on the sensor
      </p>
    </div>
  )
}

function LiveDashboard({ data }: { data: LiveVitals }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <MetricCard title="Heart Rate">
        <PulseRing value={data.bpm} />
      </MetricCard>

      <MetricCard title="SpO₂">
        <Progress value={data.spo2} unit="%" color="emerald" />
      </MetricCard>

      <MetricCard title="Respiration">
        <BreathWave value={data.respiration} />
      </MetricCard>

      <MetricCard title="Pulse Strength">
        <Progress value={data.pulse_strength} unit="%" color="blue" />
      </MetricCard>

      <MetricCard title="Stress Index">
        <Progress value={data.stress_index} unit="%" color="rose" />
      </MetricCard>
    </div>
  )
}

/* ---------- ATOMS ---------- */

function MetricCard({
  title,
  children
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="text-sm font-medium text-slate-500 mb-4">{title}</h3>
      {children}
    </div>
  )
}

function PulseRing({ value }: { value: number }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <div className="absolute inset-0 rounded-full border-4 border-rose-200 animate-ping" />
        <div className="absolute inset-0 rounded-full border-4 border-rose-400 flex items-center justify-center text-2xl font-semibold text-rose-600">
          {value}
        </div>
      </div>
      <span className="mt-2 text-slate-500">BPM</span>
    </div>
  )
}

function Progress({
  value,
  unit,
  color
}: {
  value: number
  unit: string
  color: "emerald" | "blue" | "rose"
}) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xl font-semibold text-slate-700">{value}</span>
        <span className="text-sm text-slate-500">{unit}</span>
      </div>
      <div className="w-full h-3 bg-slate-100 rounded-full">
        <div
          className={`h-3 rounded-full bg-${color}-500 transition-all duration-700`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

function BreathWave({ value }: { value: number }) {
  return (
    <div className="flex flex-col items-center">
      <svg width="200" height="60">
        <path
          d="M0 30 Q 25 10 50 30 T 100 30 T 150 30 T 200 30"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3"
        >
          <animate
            attributeName="d"
            dur="1.5s"
            repeatCount="indefinite"
            values="
              M0 30 Q 25 10 50 30 T 100 30 T 150 30 T 200 30;
              M0 30 Q 25 50 50 30 T 100 30 T 150 30 T 200 30;
              M0 30 Q 25 10 50 30 T 100 30 T 150 30 T 200 30
            "
          />
        </path>
      </svg>
      <div className="text-xl font-semibold text-slate-700">{value}</div>
      <span className="text-sm text-slate-500">breaths/min</span>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="h-96 bg-white rounded-2xl shadow animate-pulse" />
  )
}
