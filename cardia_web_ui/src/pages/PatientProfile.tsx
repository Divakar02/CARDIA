import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  User,
  Heart,
  Activity,
  Stethoscope,
  ChevronRight,
  ChevronLeft,
  Check,
  AlertTriangle,
  Scale,
  Ruler,
  Calendar,
  Pill,
  Apple,
  Dumbbell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const steps = [
  { id: 1, title: "Basic Info", icon: User, description: "Personal details" },
  { id: 2, title: "Physical Stats", icon: Scale, description: "Height & weight" },
  { id: 3, title: "Medical History", icon: Stethoscope, description: "Health conditions" },
  { id: 4, title: "Lifestyle", icon: Apple, description: "Diet & activity" },
  { id: 5, title: "Review", icon: Check, description: "Confirm profile" },
];

const conditions = [
  { id: "hypertension", label: "Hypertension (High Blood Pressure)" },
  { id: "diabetes_type1", label: "Type 1 Diabetes" },
  { id: "diabetes_type2", label: "Type 2 Diabetes" },
  { id: "prediabetes", label: "Pre-diabetes" },
  { id: "heart_disease", label: "Heart Disease" },
  { id: "high_cholesterol", label: "High Cholesterol" },
  { id: "obesity", label: "Obesity" },
  { id: "kidney_disease", label: "Kidney Disease" },
  { id: "none", label: "None of the above" },
];

const medications = [
  { id: "bp_meds", label: "Blood Pressure Medications" },
  { id: "diabetes_meds", label: "Diabetes Medications (Oral)" },
  { id: "insulin", label: "Insulin" },
  { id: "cholesterol_meds", label: "Cholesterol Medications (Statins)" },
  { id: "blood_thinners", label: "Blood Thinners (Aspirin, etc.)" },
  { id: "diuretics", label: "Diuretics (Water Pills)" },
  { id: "none", label: "No current medications" },
];

export default function PatientProfile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  useEffect(() => { try { const saved = localStorage.getItem("cardia-demo-profile"); if (saved) setProfile(JSON.parse(saved)); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem("cardia-demo-profile", JSON.stringify(profile)); } catch {} }, [profile]);

  // Form state
  const [profile, setProfile] = useState({
    // Step 1: Basic Info
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    // Step 2: Physical Stats
    height: "",
    heightUnit: "cm",
    weight: "",
    weightUnit: "kg",
    // Step 3: Medical History
    conditions: [] as string[],
    currentMedications: [] as string[],
    allergies: "",
    familyHistory: "",
    // Step 4: Lifestyle
    activityLevel: "moderate",
    smokingStatus: "never",
    alcoholConsumption: "occasional",
    dietType: "mixed",
    sleepHours: [7],
    stressLevel: [5],
  });

  const progress = (currentStep / steps.length) * 100;

  const updateProfile = (field: string, value: any) => {
    setProfile({ ...profile, [field]: value });
  };

  const toggleCondition = (conditionId: string) => {
    if (conditionId === "none") {
      setProfile({ ...profile, conditions: ["none"] });
    } else {
      const newConditions = profile.conditions.filter((c) => c !== "none");
      if (profile.conditions.includes(conditionId)) {
        setProfile({ ...profile, conditions: newConditions.filter((c) => c !== conditionId) });
      } else {
        setProfile({ ...profile, conditions: [...newConditions, conditionId] });
      }
    }
  };

  const toggleMedication = (medId: string) => {
    if (medId === "none") {
      setProfile({ ...profile, currentMedications: ["none"] });
    } else {
      const newMeds = profile.currentMedications.filter((m) => m !== "none");
      if (profile.currentMedications.includes(medId)) {
        setProfile({ ...profile, currentMedications: newMeds.filter((m) => m !== medId) });
      } else {
        setProfile({ ...profile, currentMedications: [...newMeds, medId] });
      }
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeSetup = () => {
    toast({
      title: "Profile Created Successfully!",
      description: "Your sample profile has been saved locally in this browser. No clinical system is connected.",
    });
    navigate("/dashboard");
  };

  const calculateBMI = () => {
    if (!profile.height || !profile.weight) return null;
    const heightM = profile.heightUnit === "cm" ? Number(profile.height) / 100 : Number(profile.height) * 0.0254;
    const weightKg = profile.weightUnit === "kg" ? Number(profile.weight) : Number(profile.weight) * 0.453592;
    if (heightM > 0 && weightKg > 0) {
      return (weightKg / (heightM * heightM)).toFixed(1);
    }
    return null;
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: "Underweight", color: "text-warning" };
    if (bmi < 25) return { label: "Normal", color: "text-success" };
    if (bmi < 30) return { label: "Overweight", color: "text-warning" };
    return { label: "Obese", color: "text-destructive" };
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  placeholder="John"
                  value={profile.firstName}
                  onChange={(e) => updateProfile("firstName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  placeholder="Doe"
                  value={profile.lastName}
                  onChange={(e) => updateProfile("lastName", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Input
                id="dob"
                type="date"
                value={profile.dateOfBirth}
                onChange={(e) => updateProfile("dateOfBirth", e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <Label>Gender</Label>
              <RadioGroup
                value={profile.gender}
                onValueChange={(value) => updateProfile("gender", value)}
                className="flex flex-wrap gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="male" />
                  <Label htmlFor="male" className="cursor-pointer">Male</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="female" />
                  <Label htmlFor="female" className="cursor-pointer">Female</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="other" id="other" />
                  <Label htmlFor="other" className="cursor-pointer">Other</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="prefer-not" id="prefer-not" />
                  <Label htmlFor="prefer-not" className="cursor-pointer">Prefer not to say</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 2:
        const bmi = calculateBMI();
        const bmiCategory = bmi ? getBMICategory(Number(bmi)) : null;

        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Height</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={profile.heightUnit === "cm" ? "170" : "67"}
                    value={profile.height}
                    onChange={(e) => updateProfile("height", e.target.value)}
                    className="flex-1"
                  />
                  <Select
                    value={profile.heightUnit}
                    onValueChange={(value) => updateProfile("heightUnit", value)}
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cm">cm</SelectItem>
                      <SelectItem value="in">in</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Weight</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={profile.weightUnit === "kg" ? "70" : "154"}
                    value={profile.weight}
                    onChange={(e) => updateProfile("weight", e.target.value)}
                    className="flex-1"
                  />
                  <Select
                    value={profile.weightUnit}
                    onValueChange={(value) => updateProfile("weightUnit", value)}
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="lbs">lbs</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {bmi && (
              <Card className="bg-secondary/30">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Calculated BMI</p>
                      <p className="text-3xl font-bold">{bmi}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Category</p>
                      <p className={cn("text-lg font-semibold", bmiCategory?.color)}>
                        {bmiCategory?.label}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-3">
              <Label>Do you have any of these conditions?</Label>
              <div className="grid md:grid-cols-2 gap-3">
                {conditions.map((condition) => (
                  <div
                    key={condition.id}
                    className={cn(
                      "flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all",
                      profile.conditions.includes(condition.id)
                        ? "bg-primary/10 border-primary"
                        : "bg-card hover:bg-secondary/50"
                    )}
                    onClick={() => toggleCondition(condition.id)}
                  >
                    <Checkbox checked={profile.conditions.includes(condition.id)} />
                    <Label className="cursor-pointer flex-1">{condition.label}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Current Medications</Label>
              <div className="grid md:grid-cols-2 gap-3">
                {medications.map((med) => (
                  <div
                    key={med.id}
                    className={cn(
                      "flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all",
                      profile.currentMedications.includes(med.id)
                        ? "bg-primary/10 border-primary"
                        : "bg-card hover:bg-secondary/50"
                    )}
                    onClick={() => toggleMedication(med.id)}
                  >
                    <Checkbox checked={profile.currentMedications.includes(med.id)} />
                    <Label className="cursor-pointer flex-1">{med.label}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Known Allergies</Label>
              <Textarea
                placeholder="List any medication or food allergies..."
                value={profile.allergies}
                onChange={(e) => updateProfile("allergies", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Family History</Label>
              <Textarea
                placeholder="Any history of heart disease, diabetes, or hypertension in your family?"
                value={profile.familyHistory}
                onChange={(e) => updateProfile("familyHistory", e.target.value)}
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-3">
              <Label>Activity Level</Label>
              <RadioGroup
                value={profile.activityLevel}
                onValueChange={(value) => updateProfile("activityLevel", value)}
                className="grid md:grid-cols-2 gap-3"
              >
                {[
                  { value: "sedentary", label: "Sedentary", desc: "Little or no exercise" },
                  { value: "light", label: "Lightly Active", desc: "Light exercise 1-3 days/week" },
                  { value: "moderate", label: "Moderately Active", desc: "Exercise 3-5 days/week" },
                  { value: "active", label: "Very Active", desc: "Hard exercise 6-7 days/week" },
                ].map((level) => (
                  <div
                    key={level.value}
                    className={cn(
                      "flex items-start space-x-3 p-4 rounded-lg border cursor-pointer transition-all",
                      profile.activityLevel === level.value
                        ? "bg-primary/10 border-primary"
                        : "bg-card hover:bg-secondary/50"
                    )}
                    onClick={() => updateProfile("activityLevel", level.value)}
                  >
                    <RadioGroupItem value={level.value} />
                    <div>
                      <Label className="cursor-pointer font-medium">{level.label}</Label>
                      <p className="text-sm text-muted-foreground">{level.desc}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label>Smoking Status</Label>
                <Select
                  value={profile.smokingStatus}
                  onValueChange={(value) => updateProfile("smokingStatus", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never smoked</SelectItem>
                    <SelectItem value="former">Former smoker</SelectItem>
                    <SelectItem value="current">Current smoker</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Alcohol Consumption</Label>
                <Select
                  value={profile.alcoholConsumption}
                  onValueChange={(value) => updateProfile("alcoholConsumption", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="occasional">Occasional</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="heavy">Heavy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <Label>Average Sleep (hours/night)</Label>
                  <span className="text-sm font-medium">{profile.sleepHours[0]} hrs</span>
                </div>
                <Slider
                  value={profile.sleepHours}
                  onValueChange={(value) => updateProfile("sleepHours", value)}
                  min={3}
                  max={12}
                  step={0.5}
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <Label>Stress Level</Label>
                  <span className="text-sm font-medium">{profile.stressLevel[0]}/10</span>
                </div>
                <Slider
                  value={profile.stressLevel}
                  onValueChange={(value) => updateProfile("stressLevel", value)}
                  min={1}
                  max={10}
                  step={1}
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-xl font-semibold">Profile Summary</h3>
              <p className="text-muted-foreground">Review your information before saving</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-secondary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Basic Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-1">
                  <p><span className="text-muted-foreground">Name:</span> {profile.firstName} {profile.lastName || "Not provided"}</p>
                  <p><span className="text-muted-foreground">DOB:</span> {profile.dateOfBirth || "Not provided"}</p>
                  <p><span className="text-muted-foreground">Gender:</span> {profile.gender || "Not provided"}</p>
                </CardContent>
              </Card>

              <Card className="bg-secondary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Scale className="w-4 h-4" />
                    Physical Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-1">
                  <p><span className="text-muted-foreground">Height:</span> {profile.height} {profile.heightUnit}</p>
                  <p><span className="text-muted-foreground">Weight:</span> {profile.weight} {profile.weightUnit}</p>
                  <p><span className="text-muted-foreground">BMI:</span> {calculateBMI() || "N/A"}</p>
                </CardContent>
              </Card>

              <Card className="bg-secondary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Stethoscope className="w-4 h-4" />
                    Medical
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-1">
                  <p><span className="text-muted-foreground">Conditions:</span> {profile.conditions.length > 0 ? profile.conditions.length : "None"}</p>
                  <p><span className="text-muted-foreground">Medications:</span> {profile.currentMedications.length > 0 ? profile.currentMedications.length : "None"}</p>
                </CardContent>
              </Card>

              <Card className="bg-secondary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Lifestyle
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-1">
                  <p><span className="text-muted-foreground">Activity:</span> {profile.activityLevel}</p>
                  <p><span className="text-muted-foreground">Sleep:</span> {profile.sleepHours[0]} hrs/night</p>
                  <p><span className="text-muted-foreground">Stress:</span> {profile.stressLevel[0]}/10</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0"/><div><p className="text-sm font-bold">Fictional profile workspace</p><p className="mt-1 text-xs leading-5 text-amber-900/75 dark:text-amber-100/75">Do not enter real patient identifiers or sensitive medical information. Data is saved to this browser for demonstration and is not encrypted or sent to a clinical service.</p></div></div>
      <div className="max-w-3xl mx-auto animate-fade-in">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Patient Profile Setup</h1>
            <span className="text-sm text-muted-foreground">
              Step {currentStep} of {steps.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />

          {/* Step Indicators */}
          <div className="flex justify-between mt-4">
            {steps.map((step) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all",
                  currentStep >= step.id ? "text-primary" : "text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all",
                    currentStep > step.id
                      ? "bg-primary border-primary text-primary-foreground"
                      : currentStep === step.id
                      ? "border-primary bg-primary/10"
                      : "border-muted bg-muted/20"
                  )}
                >
                  {currentStep > step.id ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span className="text-xs font-medium hidden md:block">{step.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <Card className="border-slate-200/70 shadow-sm dark:border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {(() => {
                const StepIcon = steps[currentStep - 1].icon;
                return <StepIcon className="w-5 h-5 text-primary" />;
              })()}
              {steps[currentStep - 1].title}
            </CardTitle>
            <CardDescription>{steps[currentStep - 1].description}</CardDescription>
          </CardHeader>
          <CardContent>{renderStep()}</CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {currentStep === steps.length ? (
            <Button onClick={completeSetup} className="gap-2 gradient-primary text-primary-foreground">
              Complete Setup
              <Check className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={nextStep} className="gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Privacy Notice */}
        <Card className="mt-6 bg-primary/5 border-primary/20">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Demo Mode:</span> This profile uses 
                synthetic data only. In production, all health data would be encrypted and stored 
                locally on your device with optional secure cloud backup.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
