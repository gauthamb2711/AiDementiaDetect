
"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Wind, Play, Pause, RotateCcw, Volume2, VolumeX, 
  Sparkles, Leaf, Sun, Moon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";

type MeditationMode = "relax" | "focus" | "energy";

const modes: Record<MeditationMode, { 
  name: string, 
  inhale: number, 
  hold: number, 
  exhale: number, 
  color: string,
  icon: React.ElementType 
}> = {
  relax: { name: "Deep Relaxation", inhale: 4, hold: 7, exhale: 8, color: "text-blue-400", icon: Moon },
  focus: { name: "Sharp Focus", inhale: 4, hold: 4, exhale: 4, color: "text-purple-400", icon: Sparkles },
  energy: { name: "Mental Energy", inhale: 6, hold: 2, exhale: 4, color: "text-orange-400", icon: Sun },
};

export default function Meditation() {
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<MeditationMode>("relax");
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [seconds, setSeconds] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [muted, setMuted] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentMode = modes[mode];

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
        setTotalTime((t) => t + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  useEffect(() => {
    const { inhale, hold, exhale } = currentMode;
    if (phase === "inhale" && seconds >= inhale) {
      setPhase("hold");
      setSeconds(0);
    } else if (phase === "hold" && seconds >= hold) {
      setPhase("exhale");
      setSeconds(0);
    } else if (phase === "exhale" && seconds >= exhale) {
      setPhase("inhale");
      setSeconds(0);
    }
  }, [seconds, phase, currentMode]);

  const toggleMeditation = () => {
    setIsActive(!isActive);
    if (!isActive) {
      setPhase("inhale");
      setSeconds(0);
    }
  };

  const resetMeditation = () => {
    setIsActive(false);
    setPhase("inhale");
    setSeconds(0);
    setTotalTime(0);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getPhaseText = () => {
    if (!isActive) return "Ready to start?";
    if (phase === "inhale") return "Breathe In";
    if (phase === "hold") return "Hold Position";
    return "Breathe Out";
  };

  const getCircleScale = () => {
    if (!isActive) return "scale-100";
    if (phase === "inhale") return "scale-150";
    if (phase === "hold") return "scale-150";
    return "scale-100";
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <Wind className="w-8 h-8 text-primary" /> Clarity Calm
          </CardTitle>
          <CardDescription>
            Harmonize your mind and body with guided breathing patterns.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center py-10">
          
          <div className="grid grid-cols-3 gap-4 mb-12 w-full max-w-md">
            {(Object.keys(modes) as MeditationMode[]).map((m) => {
              const M = modes[m];
              return (
                <Button
                  key={m}
                  variant="ghost"
                  className={cn(
                    "flex flex-col h-24 gap-2 rounded-2xl border transition-all",
                    mode === m 
                      ? "bg-primary/20 border-primary text-primary" 
                      : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                  )}
                  onClick={() => {
                    setMode(m);
                    if (isActive) resetMeditation();
                  }}
                >
                  <M.icon className="w-6 h-6" />
                  <span className="text-xs font-bold">{M.name}</span>
                </Button>
              );
            })}
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center mb-12">
            {/* Background Glow */}
            <div className={cn(
              "absolute inset-0 rounded-full blur-[60px] opacity-20 transition-all duration-[4000ms]",
              isActive ? (phase === "inhale" ? "bg-primary scale-150" : "bg-blue-500 scale-125") : "bg-primary/20"
            )} />
            
            {/* Breathing Circle */}
            <div className={cn(
              "w-48 h-48 rounded-full border-4 border-primary/30 flex flex-col items-center justify-center transition-all ease-in-out",
              getCircleScale(),
              phase === "inhale" ? "duration-[4000ms]" : phase === "exhale" ? "duration-[8000ms]" : "duration-500"
            )}>
                <div className="bg-primary/20 rounded-full w-full h-full absolute animate-pulse" />
                <div className="relative z-10 text-center">
                    <p className="text-xl font-bold tracking-tight">{getPhaseText()}</p>
                    {isActive && <p className="text-4xl font-extrabold mt-1">{currentMode[phase] - seconds}</p>}
                </div>
            </div>
          </div>

          <div className="text-center space-y-4 w-full max-w-sm">
            <div className="flex items-center justify-between px-4">
                <div className="text-sm font-medium text-muted-foreground">Session Duration</div>
                <div className="text-lg font-bold font-mono">{formatTime(totalTime)}</div>
            </div>
            
            <div className="flex gap-4">
                <Button 
                    size="lg" 
                    className="flex-1 h-14 rounded-2xl text-lg font-bold shadow-xl transition-all active:scale-95"
                    onClick={toggleMeditation}
                >
                    {isActive ? (
                        <><Pause className="mr-2 h-5 w-5" /> Pause Session</>
                    ) : (
                        <><Play className="mr-2 h-5 w-5" /> Start Meditation</>
                    )}
                </Button>
                <Button 
                    variant="outline" 
                    size="lg" 
                    className="w-14 h-14 rounded-2xl border-white/10 bg-white/5"
                    onClick={resetMeditation}
                >
                    <RotateCcw className="h-5 w-5" />
                </Button>
            </div>

            <div className="flex items-center gap-4 pt-4">
                <Button variant="ghost" size="icon" onClick={() => setMuted(!muted)}>
                    {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </Button>
                <Slider defaultValue={[75]} max={100} step={1} className="flex-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Leaf className="w-4 h-4 text-green-400" /> Grounding
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Sit comfortably with your back straight and eyes gently closed.
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Wind className="w-4 h-4 text-blue-400" /> Flow
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Allow your breath to move naturally. Don't force the rhythm.
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" /> Focus
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Gently bring your mind back to the circle whenever it wanders.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
