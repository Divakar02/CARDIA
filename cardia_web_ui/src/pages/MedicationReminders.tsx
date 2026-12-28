import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Pill,
  Plus,
  Bell,
  BellRing,
  Clock,
  Trash2,
  Check,
  X,
  Calendar,
  AlertTriangle,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  enabled: boolean;
  color: string;
}

interface Notification {
  id: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  time: string;
  status: "pending" | "taken" | "missed" | "snoozed";
}

const defaultMedications: Medication[] = [
  {
    id: "1",
    name: "Lisinopril",
    dosage: "10mg",
    frequency: "daily",
    times: ["08:00", "20:00"],
    enabled: true,
    color: "bg-blue-500",
  },
  {
    id: "2",
    name: "Metformin",
    dosage: "500mg",
    frequency: "daily",
    times: ["07:00", "13:00", "19:00"],
    enabled: true,
    color: "bg-green-500",
  },
  {
    id: "3",
    name: "Aspirin",
    dosage: "81mg",
    frequency: "daily",
    times: ["09:00"],
    enabled: true,
    color: "bg-orange-500",
  },
];

const medicationColors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-orange-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-teal-500",
];

export default function MedicationReminders() {
  const { toast } = useToast();
  const [medications, setMedications] = useState<Medication[]>(() => { try { const saved = localStorage.getItem("cardia-demo-medications"); return saved ? JSON.parse(saved) as Medication[] : defaultMedications; } catch { return defaultMedications; } });
  const [notifications, setNotifications] = useState<Notification[]>(() => { try { const saved = localStorage.getItem("cardia-demo-notifications"); return saved ? JSON.parse(saved) as Notification[] : []; } catch { return []; } });
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [activeNotification, setActiveNotification] = useState<Notification | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // New medication form state
  const [newMed, setNewMed] = useState({
    name: "",
    dosage: "",
    frequency: "daily",
    times: ["08:00"],
    color: "bg-blue-500",
  });

  useEffect(() => {
    try { localStorage.setItem("cardia-demo-medications", JSON.stringify(medications)); } catch {}
  }, [medications]);

  useEffect(() => {
    try { localStorage.setItem("cardia-demo-notifications", JSON.stringify(notifications)); } catch {}
  }, [notifications]);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const addMedication = () => {
    if (!newMed.name || !newMed.dosage) {
      toast({
        title: "Missing Information",
        description: "Please fill in medication name and dosage.",
        variant: "destructive",
      });
      return;
    }

    const medication: Medication = {
      id: Date.now().toString(),
      name: newMed.name,
      dosage: newMed.dosage,
      frequency: newMed.frequency,
      times: newMed.times,
      enabled: true,
      color: newMed.color,
    };

    setMedications([...medications, medication]);
    setNewMed({
      name: "",
      dosage: "",
      frequency: "daily",
      times: ["08:00"],
      color: "bg-blue-500",
    });
    setShowAddDialog(false);

    toast({
      title: "Medication Added",
      description: `${medication.name} has been added to your schedule.`,
    });
  };

  const deleteMedication = (id: string) => {
    setMedications(medications.filter((m) => m.id !== id));
    toast({
      title: "Medication Removed",
      description: "The medication has been removed from your schedule.",
    });
  };

  const toggleMedication = (id: string) => {
    setMedications(
      medications.map((m) =>
        m.id === id ? { ...m, enabled: !m.enabled } : m
      )
    );
  };

  const simulateNotification = (med: Medication, time: string) => {
    const notification: Notification = {
      id: Date.now().toString(),
      medicationId: med.id,
      medicationName: med.name,
      dosage: med.dosage,
      time: time,
      status: "pending",
    };
    setActiveNotification(notification);
    setNotifications([notification, ...notifications]);
  };

  const handleNotificationAction = (action: "taken" | "missed" | "snoozed") => {
    if (activeNotification) {
      setNotifications(
        notifications.map((n) =>
          n.id === activeNotification.id ? { ...n, status: action } : n
        )
      );
      setActiveNotification(null);

      const messages = {
        taken: "Great job! Medication marked as taken.",
        missed: "Medication marked as missed. Remember next time!",
        snoozed: "Reminder snoozed for 10 minutes.",
      };

      toast({
        title: action === "taken" ? "✓ Medication Taken" : action === "snoozed" ? "⏰ Snoozed" : "⚠ Missed",
        description: messages[action],
      });
    }
  };

  const getStatusBadge = (status: Notification["status"]) => {
    switch (status) {
      case "taken":
        return <Badge className="bg-success/10 text-success border-success/20">Taken</Badge>;
      case "missed":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Missed</Badge>;
      case "snoozed":
        return <Badge className="bg-warning/10 text-warning border-warning/20">Snoozed</Badge>;
      default:
        return <Badge className="bg-primary/10 text-primary border-primary/20">Pending</Badge>;
    }
  };

  const addTimeSlot = () => {
    setNewMed({ ...newMed, times: [...newMed.times, "12:00"] });
  };

  const updateTimeSlot = (index: number, value: string) => {
    const newTimes = [...newMed.times];
    newTimes[index] = value;
    setNewMed({ ...newMed, times: newTimes });
  };

  const removeTimeSlot = (index: number) => {
    if (newMed.times.length > 1) {
      setNewMed({ ...newMed, times: newMed.times.filter((_, i) => i !== index) });
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl space-y-6 animate-fade-in">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div><p className="text-sm font-bold">Demo schedule — not a medication instruction</p><p className="mt-1 text-xs leading-5 text-amber-900/75 dark:text-amber-100/75">The prefilled medicines and doses are fictional examples. Do not follow this schedule or change prescribed medication based on this prototype. Reminder actions are recorded only in this browser; no push notification is sent.</p></div>
        </div>

        {/* Active Notification Popup */}
        {activeNotification && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm animate-fade-in">
            <Card className="w-full max-w-md shadow-xl border-2 border-primary animate-scale-in">
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto animate-pulse-soft">
                    <BellRing className="w-10 h-10 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">Time for your medication!</h3>
                    <p className="text-muted-foreground mt-1">
                      {activeNotification.time}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/50">
                    <p className="text-lg font-semibold">{activeNotification.medicationName}</p>
                    <p className="text-muted-foreground">{activeNotification.dosage}</p>
                  </div>
                  <div className="flex gap-3 justify-center pt-4">
                    <Button
                      variant="outline"
                      onClick={() => handleNotificationAction("missed")}
                      className="gap-2"
                    >
                      <X className="w-4 h-4" />
                      Skip
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleNotificationAction("snoozed")}
                      className="gap-2"
                    >
                      <Clock className="w-4 h-4" />
                      Snooze
                    </Button>
                    <Button
                      onClick={() => handleNotificationAction("taken")}
                      className="gap-2 gradient-primary text-primary-foreground"
                    >
                      <Check className="w-4 h-4" />
                      Taken
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Pill className="w-8 h-8 text-primary" />
              Medication Reminders
            </h1>
            <p className="text-muted-foreground">
              Manage a fictional medication schedule and test reminder interactions locally.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Current Time</p>
              <p className="text-lg font-semibold">
                {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>

            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Medication
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Medication</DialogTitle>
                  <DialogDescription>
                    Set up a reminder schedule for your medication
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Medication Name</Label>
                    <Input
                      placeholder="e.g., Lisinopril"
                      value={newMed.name}
                      onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Dosage</Label>
                    <Input
                      placeholder="e.g., 10mg"
                      value={newMed.dosage}
                      onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Frequency</Label>
                    <Select
                      value={newMed.frequency}
                      onValueChange={(value) => setNewMed({ ...newMed, frequency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="as-needed">As Needed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Reminder Times</Label>
                    {newMed.times.map((time, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          type="time"
                          value={time}
                          onChange={(e) => updateTimeSlot(index, e.target.value)}
                          className="flex-1"
                        />
                        {newMed.times.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeTimeSlot(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={addTimeSlot} className="gap-1">
                      <Plus className="w-3 h-3" />
                      Add Time
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex gap-2">
                      {medicationColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => setNewMed({ ...newMed, color })}
                          className={cn(
                            "w-8 h-8 rounded-full transition-all",
                            color,
                            newMed.color === color && "ring-2 ring-offset-2 ring-primary"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={addMedication}>Add Medication</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Medications Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {medications.map((med) => (
            <Card
              key={med.id}
              className={cn(
                "shadow-card transition-all duration-300",
                !med.enabled && "opacity-60"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-4 h-4 rounded-full", med.color)} />
                    <div>
                      <CardTitle className="text-lg">{med.name}</CardTitle>
                      <CardDescription>{med.dosage}</CardDescription>
                    </div>
                  </div>
                  <Switch checked={med.enabled} onCheckedChange={() => toggleMedication(med.id)} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span className="capitalize">{med.frequency}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {med.times.map((time, i) => (
                    <Badge key={i} variant="secondary" className="gap-1">
                      <Clock className="w-3 h-3" />
                      {time}
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-1"
                    onClick={() => simulateNotification(med, med.times[0])}
                  >
                    <Bell className="w-3 h-3" />
                    Test Alert
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMedication(med.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Notification History */}
        {notifications.length > 0 && (
          <Card className="border-slate-200/70 shadow-sm dark:border-white/10">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-primary" />
                Recent Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {notifications.slice(0, 5).map((notif) => (
                  <div
                    key={notif.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/30"
                  >
                    <div className="flex items-center gap-3">
                      <Pill className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{notif.medicationName}</p>
                        <p className="text-sm text-muted-foreground">
                          {notif.dosage} • {notif.time}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(notif.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Disclaimer */}
        <Card className="bg-warning/5 border-warning/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-warning flex-shrink-0" />
              <div>
                <p className="font-medium">Medication Reminder Disclaimer</p>
                <p className="text-sm text-muted-foreground mt-1">
                  This is a simulation for demonstration purposes. In production, reminders would
                  integrate with device notifications and work offline. Always follow your
                  healthcare provider's instructions for medication timing.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
