import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Wifi,
  Shield,
  BookOpen,
  ArrowRight,
  Activity,
  Brain,
  Stethoscope,
  Smartphone,
  Zap,
  Users,
  CheckCircle,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Wifi,
    title: "Offline-Capable",
    description: "Works without internet in remote areas",
    color: "from-blue-500 to-cyan-400",
  },
  {
    icon: Shield,
    title: "Privacy-First",
    description: "Uses only synthetic data, no personal info stored",
    color: "from-emerald-500 to-green-400",
  },
  {
    icon: BookOpen,
    title: "Guideline-Backed",
    description: "Follows ADA & AHA clinical guidelines",
    color: "from-violet-500 to-purple-400",
  },
  {
    icon: Smartphone,
    title: "Mobile-Optimized",
    description: "Designed for healthcare professionals on-the-go",
    color: "from-rose-500 to-pink-400",
  },
];

const steps = [
  {
    icon: Activity,
    title: "Log Health Data",
    description: "Input device logs, food intake, and activity levels",
    details: ["CGM Integration", "Food Diary", "Activity Tracking"],
  },
  {
    icon: Brain,
    title: "AI Analysis",
    description: "Agentic AI detects patterns and references guidelines",
    details: ["Pattern Recognition", "Guideline Adherence", "Risk Assessment"],
  },
  {
    icon: Stethoscope,
    title: "Personalized Plan",
    description: "Receive actionable, explainable recommendations",
    details: ["Action Steps", "Medication Tips", "Lifestyle Changes"],
  },
];

const testimonials = [
  {
    quote: "CARDIA revolutionized how we monitor patients in remote clinics.",
    author: "Dr. Sarah Chen",
    role: "Rural Health Physician",
  },
  {
    quote: "The offline capability is a game-changer for field work.",
    author: "Nurse James Okafor",
    role: "Community Health Worker",
  },
];

export default function Landing() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white overflow-hidden">
      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-gradient-to-r from-blue-100/20 to-cyan-100/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-gradient-to-l from-emerald-100/20 to-green-100/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-primary/5 via-transparent to-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-16 md:pt-0">
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-32">
          <div className="flex flex-col items-center text-center max-w-6xl mx-auto">
            {/* Animated Logo */}
            <div 
              className={cn(
                "transform transition-all duration-1000",
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              )}
            >
              <div className="relative inline-flex items-center justify-center mb-6 md:mb-8">
                <div className="absolute inset-0 w-24 h-24 md:w-32 md:h-32 bg-gradient-to-r from-blue-500 to-emerald-400 rounded-3xl blur-xl opacity-60 animate-pulse" />
                <div className="relative w-20 h-20 md:w-28 md:h-28 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-emerald-500 shadow-2xl flex items-center justify-center group hover:scale-105 transition-transform duration-300">
                  <Heart className="w-10 h-10 md:w-14 md:h-14 text-white animate-pulse group-hover:animate-none" />
                  <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-yellow-400 animate-spin-slow" />
                </div>
              </div>
            </div>

            {/* Title */}
            <div 
              className={cn(
                "transform transition-all duration-1000 delay-200",
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              )}
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-4 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 bg-clip-text text-transparent">
                CARDIA
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-slate-600 font-medium mb-6 md:mb-8 max-w-2xl">
                Offline Agentic AI for Chronic Disease Care
              </p>
            </div>

            {/* Feature Badges - Responsive Grid */}
            <div 
              className={cn(
                "transform transition-all duration-1000 delay-300 w-full mb-8 md:mb-12",
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              )}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className="group relative bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl p-4 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                      style={{
                        background: `linear-gradient(135deg, ${feature.color.split(' ')[1]}, ${feature.color.split(' ')[3]})`,
                      }}
                    />
                    <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-r from-slate-100 to-white flex items-center justify-center group-hover:bg-white/20 transition-colors">
                        <feature.icon className="w-5 h-5 text-slate-700 group-hover:text-white transition-colors" />
                      </div>
                      <div className="text-center sm:text-left">
                        <h3 className="font-semibold text-slate-900 group-hover:text-white transition-colors text-sm sm:text-base">
                          {feature.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 group-hover:text-white/90 mt-1 transition-colors">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Buttons */}
            <div 
              className={cn(
                "transform transition-all duration-1000 delay-400 flex flex-col sm:flex-row gap-4",
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              )}
            >
              <Button asChild size="lg" className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-8 py-6 text-base sm:text-lg rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300">
                <Link to="/dashboard" className="flex items-center justify-center">
                  <span className="relative z-10">Go to Dashboard</span>
                  <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Link>
              </Button>
              
              <Button asChild variant="outline" size="lg" className="px-8 py-6 text-base sm:text-lg rounded-xl border-2 border-slate-300 hover:border-blue-500 hover:bg-blue-50 transition-all duration-300">
                <Link to="/demo" className="flex items-center justify-center">
                  <span>Watch Demo</span>
                  <Zap className="ml-3 w-5 h-5" />
                </Link>
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="mt-12 md:mt-16 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>Internet Independent</span>
              </div>
              <div className="hidden sm:block w-px h-4 bg-slate-300" />
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
                <span>ADA/AHA Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-20 lg:py-32 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-20">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-emerald-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Zap className="w-4 h-4" />
              How It Works
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
              Simple Three-Step Process
            </h2>
            <p className="text-lg text-slate-600">
              Get personalized chronic disease care recommendations in minutes
            </p>
          </div>

          {/* Steps */}
          <div className="relative">
            {/* Mobile: Vertical Connector */}
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gradient-to-b from-blue-200 to-emerald-200 md:hidden" />

            {/* Desktop: Horizontal Connector */}
            <div className="hidden md:block absolute top-24 left-1/2 transform -translate-x-1/2 w-3/4 h-0.5 bg-gradient-to-r from-blue-200 via-transparent to-emerald-200" />

            <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="relative group"
                >
                  {/* Step Indicator */}
                  <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 flex items-center justify-center text-white font-bold text-sm z-10">
                    {index + 1}
                  </div>

                  <div className="relative h-full bg-white/90 backdrop-blur-sm border border-slate-200 rounded-2xl p-6 lg:p-8 hover:border-blue-300 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                    {/* Step Icon */}
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-blue-50 to-white text-blue-600 mb-6 group-hover:scale-110 transition-transform duration-300 shadow-inner">
                      <step.icon className="w-8 h-8" />
                    </div>

                    <h3 className="text-xl lg:text-2xl font-bold text-slate-900 mb-3">
                      {step.title}
                    </h3>
                    <p className="text-slate-600 mb-6">
                      {step.description}
                    </p>

                    {/* Details List */}
                    <ul className="space-y-3">
                      {step.details.map((detail) => (
                        <li key={detail} className="flex items-center gap-3 text-sm text-slate-700">
                          <div className="w-2 h-2 rounded-full bg-blue-400" />
                          {detail}
                        </li>
                      ))}
                    </ul>

                    {/* Learn More Link */}
                    <div className="mt-6 pt-6 border-t border-slate-100">
                      <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm group">
                        Learn More
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 lg:py-32 bg-gradient-to-b from-white to-slate-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                Trusted by Healthcare Professionals
              </h2>
              <p className="text-lg text-slate-600">
                See what our users have to say
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
              {testimonials.map((testimonial, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl p-6 lg:p-8 shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="text-4xl text-slate-200 mb-4">"</div>
                  <p className="text-lg text-slate-700 mb-6">
                    {testimonial.quote}
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center justify-center text-white font-bold">
                      {testimonial.author.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{testimonial.author}</h4>
                      <p className="text-sm text-slate-600">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-emerald-500/5" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
              Ready to Transform Patient Care?
            </h2>
            <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
              Join thousands of healthcare professionals using CARDIA for offline, privacy-first chronic disease management.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-8 py-6 text-lg rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300">
                <Link to="/signup" className="flex items-center justify-center">
                  Start Free Trial
                  <ArrowRight className="ml-3 w-5 h-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-2 border-slate-300 px-8 py-6 text-lg rounded-xl hover:border-blue-500 hover:bg-blue-50">
                <Link to="/contact">
                  Schedule a Demo
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-emerald-400 flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-slate-900">CARDIA</span>
            </div>
            
            <div className="text-center md:text-right">
              <p className="text-sm text-slate-600">
                ⚕️ CARDIA is a prototype for demonstration purposes. It is not a medical device and should not be used for clinical decisions.
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Uses synthetic data only • Privacy-first design • HIPAA compliant architecture
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}