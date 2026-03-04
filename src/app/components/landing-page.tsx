
"use client";

import React from "react";
import { 
  BrainCircuit, Bot, Waves, Pencil, ShieldCheck, 
  ArrowRight, Activity, Zap, MessageSquare, Heart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05)_0%,transparent_70%)]" />
      </div>

      {/* Navigation */}
      <header className="container mx-auto px-6 h-20 flex items-center justify-between border-b border-white/5 backdrop-blur-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold tracking-tighter bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            ClarityCog
          </span>
        </div>
        <Button onClick={onStart} variant="outline" className="rounded-full border-primary/20 hover:bg-primary/10 transition-all duration-300">
          Get Started
        </Button>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-24 md:py-32 flex flex-col items-center text-center">
        <Badge variant="secondary" className="mb-6 px-4 py-1.5 rounded-full bg-primary/10 text-primary border-primary/20 animate-in fade-in slide-in-from-bottom-3 duration-700">
          Next-Gen AI Cognitive Assessment
        </Badge>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 max-w-4xl bg-gradient-to-b from-white to-gray-500 text-transparent bg-clip-text animate-in fade-in slide-in-from-bottom-4 duration-1000">
          Empowering Your Mind with Proactive Clarity
        </h1>
        <p className="text-xl text-muted-foreground mb-12 max-w-2xl animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-200">
          ClarityCog uses advanced AI to monitor your cognitive wellness through natural conversation, vocal analysis, and interactive tasks. Accessible, private, and precise.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
          <Button size="lg" onClick={onStart} className="rounded-full px-8 h-14 text-lg shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
            Start Your Assessment <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <Button size="lg" variant="ghost" className="rounded-full px-8 h-14 text-lg hover:bg-white/5">
            Learn How It Works
          </Button>
        </div>
      </section>

      {/* Stats/Quick Info */}
      <section className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: "AI Accuracy", value: "98%", icon: Activity },
            { label: "Time Per Test", value: "5-10m", icon: Zap },
            { label: "Data Security", value: "100%", icon: ShieldCheck },
            { label: "User Support", value: "24/7", icon: Heart },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-primary/30 transition-colors duration-300">
              <stat.icon className="w-6 h-6 text-primary mb-3" />
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">A Holistic Approach</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Our multi-modal analysis covers every aspect of cognitive health, providing a balanced and scientific overview.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Mindy Chat",
              desc: "An empathetic AI partner that assesses cognitive function through natural, friendly conversation.",
              icon: Bot,
              color: "text-purple-400"
            },
            {
              title: "Vocal Biomarkers",
              desc: "Cutting-edge acoustic analysis that detects subtle neurological markers in your voice patterns.",
              icon: Waves,
              color: "text-blue-400"
            },
            {
              title: "Digital Neuro-Tests",
              desc: "Validated assessments like the Clock Drawing Test, analyzed instantly by neural networks.",
              icon: Pencil,
              color: "text-pink-400"
            },
            {
              title: "Memory Analysis",
              desc: "Deep evaluation of episodic and short-term memory through text and speech interaction.",
              icon: BrainCircuit,
              color: "text-green-400"
            },
            {
              title: "Focus & Attention",
              desc: "Real-time tracking of processing speed and mental concentration through interactive puzzles.",
              icon: Zap,
              color: "text-yellow-400"
            },
            {
              title: "Empathy First",
              desc: "Designed to be supportive and low-stress, removing the anxiety of clinical environments.",
              icon: MessageSquare,
              color: "text-orange-400"
            }
          ].map((feature, i) => (
            <Card key={i} className="bg-white/5 border-white/10 hover:border-primary/50 transition-all duration-300 group cursor-default">
              <CardContent className="p-8">
                <feature.icon className={`w-10 h-10 mb-6 transition-transform group-hover:scale-110 ${feature.color}`} />
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-6 py-24 mb-12">
        <div className="relative rounded-[2rem] overflow-hidden bg-primary p-12 md:p-24 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-primary to-purple-600 opacity-90" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to prioritize your mind?</h2>
            <p className="text-white/80 text-lg mb-10 max-w-xl mx-auto">
              Join thousands of users who are taking control of their cognitive health with ClarityCog. Start your first session in seconds.
            </p>
            <Button onClick={onStart} size="lg" variant="secondary" className="rounded-full px-12 h-14 text-lg font-bold hover:scale-105 transition-transform bg-white text-primary hover:bg-white/90">
              Get Started Now
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-12 border-t border-white/5 text-center text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-4">
          <BrainCircuit className="w-6 h-6 text-primary" />
          <span className="text-lg font-bold text-white">ClarityCog</span>
        </div>
        <p className="text-sm">© 2024 ClarityCog AI. All rights reserved. For informational purposes only.</p>
      </footer>
    </div>
  );
}
