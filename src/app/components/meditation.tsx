
"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Wind, Play, Pause, RotateCcw, Volume2, VolumeX, 
  Sparkles, Leaf, Sun, Moon, CloudRain, Trees, Waves as WavesIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";

type MeditationMode = "relax" | "focus" | "energy";
type Atmosphere = "none" | "rain" | "forest" | "waves";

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

const atmospheres: { id: Atmosphere; name: string; icon: React.ElementType; url: string }[] = [
    { id: "none", name: "Silent", icon: VolumeX, url: "" },
    { id: "rain", name: "Soft Rain", icon: CloudRain, url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3" }, // Placeholder for demo
    { id: "forest", name: "Forest", icon: Trees, url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" }, // Placeholder
    { id: "waves", name: "Waves", icon: WavesIcon, url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" }, // Placeholder
];

export default function Meditation() {
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<MeditationMode>("relax");
  const [atmosphere, setAtmosphere] = useState<Atmosphere>("none");
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [seconds, setSeconds] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [volume, setVolume] = useState(75);
  const [muted, setMuted] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentMode = modes[mode];

  // Timer logic for breathing and session duration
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

  // Phase transition logic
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

  // Audio handling
  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.volume = muted ? 0 : volume / 100;
    }
  }, [volume, muted]);

  useEffect(() => {
    if (isActive && atmosphere !== "none" && !muted) {
        audioRef.current?.play().catch(() => {
            console.log("Audio playback blocked by browser until user interaction.");
        });
    } else {
        audioRef.current?.pause();
    }
  }, [isActive, atmosphere, muted]);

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
    if (audioRef.current) {
        audioRef.current.currentTime = 0;
    }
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

  const selectedAtmosphere = atmospheres.find(a => a.id === atmosphere);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <Wind className="w-8 h-8 text-primary" /> Clarity Calm
          </CardTitle>
          <CardDescription>
            Harmonize your mind and body with guided breathing and ambient sounds.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center py-6">
          
          <div className="w-full max-w-md space-y-6">
            {/* Mode Selection */}
            <div className="grid grid-cols-3 gap-3">
                {(Object.keys(modes) as MeditationMode[]).map((m) => {
                const M = modes[m];
                return (
                    <Button
                    key={m}
                    variant="ghost"
                    className={cn(
                        "flex flex-col h-20 gap-1 rounded-xl border transition-all p-2",
                        mode === m 
                        ? "bg-primary/20 border-primary text-primary" 
                        : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                    )}
                    onClick={() => {
                        setMode(m);
                        if (isActive) resetMeditation();
                    }}
                    >
                    <M.icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">{M.name}</span>
                    </Button>
                );
                })}
            </div>

            {/* Atmosphere Selection */}
            <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest text-center">Select Atmosphere</p>
                <div className="grid grid-cols-4 gap-2">
                    {atmospheres.map((a) => (
                        <Button
                            key={a.id}
                            variant="ghost"
                            size="sm"
                            className={cn(
                                "flex flex-col h-16 gap-1 rounded-xl border transition-all",
                                atmosphere === a.id 
                                ? "bg-blue-500/20 border-blue-500 text-blue-400" 
                                : "bg-white/5 border-white/10 text-muted-foreground"
                            )}
                            onClick={() => setAtmosphere(a.id)}
                        >
                            <a.icon className="w-4 h-4" />
                            <span className="text-[9px] font-bold">{a.name}</span>
                        </Button>
                    ))}
                </div>
            </div>
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center my-8">
            {/* Background Glow */}
            <div className={cn(
              "absolute inset-0 rounded-full blur-[60px] opacity-20 transition-all duration-[4000ms]",
              isActive ? (phase === "inhale" ? "bg-primary scale-150" : "bg-blue-500 scale-125") : "bg-primary/20"
            )} />
            
            {/* Breathing Circle */}
            <div className={cn(
              "w-44 h-44 rounded-full border-4 border-primary/30 flex flex-col items-center justify-center transition-all ease-in-out",
              getCircleScale(),
              phase === "inhale" ? "duration-[4000ms]" : phase === "exhale" ? "duration-[8000ms]" : "duration-500"
            )}>
                <div className="bg-primary/20 rounded-full w-full h-full absolute animate-pulse" />
                <div className="relative z-10 text-center">
                    <p className="text-lg font-bold tracking-tight">{getPhaseText()}</p>
                    {isActive && <p className="text-3xl font-extrabold mt-1">{currentMode[phase] - seconds}</p>}
                </div>
            </div>
          </div>

          <div className="text-center space-y-4 w-full max-w-sm">
            <div className="flex items-center justify-between px-4">
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Session Progress</div>
                <div className="text-lg font-bold font-mono text-primary">{formatTime(totalTime)}</div>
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
                    className="w-14 h-14 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10"
                    onClick={resetMeditation}
                >
                    <RotateCcw className="h-5 w-5" />
                </Button>
            </div>

            {/* Ambient Sound Controls */}
            <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between px-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Ambient Volume</p>
                    <p className="text-[10px] font-bold text-primary">{muted ? 'Muted' : `${volume}%`}</p>
                </div>
                <div className="flex items-center gap-4">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground"
                        onClick={() => setMuted(!muted)}
                    >
                        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </Button>
                    <Slider 
                        value={[volume]} 
                        onValueChange={(val) => setVolume(val[0])}
                        max={100} 
                        step={1} 
                        className="flex-1" 
                    />
                </div>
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
          <CardContent className="text-[11px] text-muted-foreground leading-relaxed">
            Sit comfortably with your back straight and eyes gently closed to anchor your awareness.
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Wind className="w-4 h-4 text-blue-400" /> Natural Flow
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground leading-relaxed">
            Allow the breath to move naturally. Use the visual guide to pace your lungs without force.
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" /> Cognitive Focus
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground leading-relaxed">
            Gently bring your mind back to the breathing circle whenever it wanders to external thoughts.
          </CardContent>
        </Card>
      </div>

      {/* Hidden Audio Element */}
      {selectedAtmosphere && selectedAtmosphere.url && (
        <audio 
            ref={audioRef}
            src={selectedAtmosphere.url}
            loop
        />
      )}
    </div>
  );
}
