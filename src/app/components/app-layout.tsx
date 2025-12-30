
"use client";

import React, { useState, useEffect } from "react";
import { 
  BrainCircuit, Bot, MessageSquareText, Pencil, Waves, BookOpen, Zap, 
  Repeat, Ear, Sparkles, Layers, Milestone, PanelLeft, PanelRight
} from "lucide-react";
import CognitiveAssessment from "./cognitive-assessment";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AssessmentView = "chat" | "text" | "drawing" | "voice" | "story" | "focus" | "recall" | "sound" | "spark" | "reality" | "maze";

const assessments: { id: AssessmentView; name: string; icon: React.ElementType }[] = [
  { id: "chat", name: "Mindy Chat", icon: Bot },
  { id: "text", name: "Text & Speech", icon: MessageSquareText },
  { id: "drawing", name: "Clock Drawing", icon: Pencil },
  { id: "voice", name: "Vocal Analysis", icon: Waves },
  { id: "story", name: "Story Builder", icon: BookOpen },
  { id: "focus", name: "Focus Pulse", icon: Zap },
  { id: "recall", name: "Reverse Recall", icon: Repeat },
  { id: "sound", name: "Sound Recall", icon: Ear },
  { id: "spark", name: "Creative Spark", icon: Sparkles },
  { id: "reality", name: "Reality Swap", icon: Layers },
  { id: "maze", name: "Word Maze", icon: Milestone },
];

function LeftSidebar({ activeView, setActiveView, isOpen }: { activeView: AssessmentView, setActiveView: (view: AssessmentView) => void, isOpen: boolean }) {
  return (
    <TooltipProvider delayDuration={0}>
      <aside className={cn("fixed top-0 left-0 z-40 h-screen bg-background/60 backdrop-blur-lg border-r border-white/5 overflow-y-auto overflow-x-hidden transition-all duration-300", isOpen ? "w-64" : "w-20")}>
        <div className={cn("flex items-center h-16 px-4 justify-between")}>
            <div className={cn("flex items-center gap-2 transition-all")}>
                <BrainCircuit className="w-8 h-8 text-primary flex-shrink-0" />
                <h1 className={cn("text-xl font-bold tracking-tighter bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text transition-opacity duration-200", !isOpen && "opacity-0 w-0")}>
                  Dementia Detect AI
                </h1>
            </div>
        </div>
        
        <nav className="flex flex-col gap-2 px-2 py-4">
          {assessments.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full h-12 rounded-lg transition-all duration-300 flex items-center justify-start gap-3",
                    activeView === item.id ? 'bg-primary/20 text-primary border-primary/50 border' : 'text-muted-foreground',
                    !isOpen && "justify-center"
                  )}
                  onClick={() => setActiveView(item.id)}
                >
                  <item.icon className="w-6 h-6 flex-shrink-0" />
                  <span className={cn("transition-opacity", !isOpen && "opacity-0 w-0")}>{item.name}</span>
                </Button>
              </TooltipTrigger>
              {!isOpen && <TooltipContent side="right">
                <p>{item.name}</p>
              </TooltipContent>}
            </Tooltip>
          ))}
        </nav>
      </aside>
    </TooltipProvider>
  );
}

function AgeGate({ open, onAgeSubmit }: { open: boolean, onAgeSubmit: (age: number) => void }) {
    const [ageInput, setAgeInput] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const ageNum = parseInt(ageInput, 10);
        if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
            setError("Please enter a valid age between 18 and 100.");
            return;
        }
        setError("");
        onAgeSubmit(ageNum);
    };

    return (
        <Dialog open={open}>
            <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle>Welcome to ClarityCog</DialogTitle>
                    <DialogDescription>
                        Please enter your age to continue. This helps in providing a personalized assessment experience.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="age" className="text-right">
                            Age
                        </Label>
                        <Input
                            id="age"
                            type="number"
                            value={ageInput}
                            onChange={(e) => setAgeInput(e.target.value)}
                            className="col-span-3"
                            placeholder="e.g., 55"
                            required
                        />
                    </div>
                    {error && <p className="text-destructive text-sm text-center col-span-4">{error}</p>}
                    <Button type="submit">Continue</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function AppLayout() {
  const [activeView, setActiveView] = useState<AssessmentView>("chat");
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [age, setAge] = useState<number | null>(null);
  const [isAgeSet, setIsAgeSet] = useState(false);

  useEffect(() => {
    // Check local storage for a saved age to persist session
    const savedAge = localStorage.getItem("userAge");
    if (savedAge) {
      setAge(parseInt(savedAge, 10));
      setIsAgeSet(true);
    }
  }, []);

  const handleAgeSubmit = (submittedAge: number) => {
    setAge(submittedAge);
    setIsAgeSet(true);
    localStorage.setItem("userAge", submittedAge.toString());
  };
  
  const handleNewAnalysis = () => {
    // This function can be used to reset state if needed
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
        <AgeGate open={!isAgeSet} onAgeSubmit={handleAgeSubmit} />
        
        <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-indigo-950 via-gray-900 to-purple-950" />
        
        <div className={cn("flex h-screen", !isAgeSet && "blur-sm pointer-events-none")}>
            <LeftSidebar activeView={activeView} setActiveView={setActiveView} isOpen={isLeftSidebarOpen} />
            
            <div className={cn("flex-1 flex flex-col transition-all duration-300", 
                isLeftSidebarOpen ? "pl-64" : "pl-20"
            )}>
                 <header className="flex h-16 items-center justify-end px-6 border-b border-white/10">
                    {age && (
                        <div className="flex items-center gap-4">
                            <span className="font-semibold text-primary">Age: {age}</span>
                            <Button variant="ghost" size="sm" onClick={() => setIsAgeSet(false)}>
                                Change Age
                            </Button>
                        </div>
                    )}
                </header>
                <main className="flex-1 overflow-auto">
                    <div className="mx-auto max-w-4xl p-4">
                        <CognitiveAssessment view={activeView} onNewAnalysis={handleNewAnalysis} />
                    </div>
                </main>
            </div>

            <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
                className={cn(
                    "fixed top-1/2 -translate-y-1/2 z-50 bg-background/50 hover:bg-background/80 backdrop-blur-sm rounded-full border border-white/10 transition-all duration-300",
                    isLeftSidebarOpen ? "left-[15rem]" : "left-[4rem]"
                )}
            >
                {isLeftSidebarOpen ? <PanelLeft /> : <PanelRight />}
            </Button>
        </div>
    </div>
  );
}
