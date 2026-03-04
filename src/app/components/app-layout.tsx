
"use client";

import React, { useState, useEffect } from "react";
import { 
  BrainCircuit, Bot, MessageSquareText, Pencil, Waves, BookOpen, Zap, 
  Repeat, Ear, Sparkles, Layers, Milestone, PanelLeft, PanelRight,
  LayoutDashboard, LogOut, User as UserIcon, Wind
} from "lucide-react";
import CognitiveAssessment from "./cognitive-assessment";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

type AssessmentView = "dashboard" | "chat" | "text" | "drawing" | "voice" | "story" | "focus" | "recall" | "sound" | "spark" | "reality" | "maze" | "meditation";

const assessments: { id: AssessmentView; name: string; icon: React.ElementType }[] = [
  { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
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
  { id: "meditation", name: "Meditation", icon: Wind },
];

function LeftSidebar({ activeView, setActiveView, isOpen, onLogout }: { 
  activeView: AssessmentView, 
  setActiveView: (view: AssessmentView) => void, 
  isOpen: boolean,
  onLogout: () => void
}) {
  return (
    <TooltipProvider delayDuration={0}>
      <aside className={cn("fixed top-0 left-0 z-40 h-screen bg-background/60 backdrop-blur-lg border-r border-white/5 overflow-y-auto overflow-x-hidden transition-all duration-300 flex flex-col", isOpen ? "w-64" : "w-20")}>
        <div className={cn("flex items-center h-16 px-4 justify-between shrink-0")}>
            <div className={cn("flex items-center gap-2 transition-all")}>
                <BrainCircuit className="w-8 h-8 text-primary flex-shrink-0" />
                <h1 className={cn("text-xl font-bold tracking-tighter bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text transition-opacity duration-200", !isOpen && "opacity-0 w-0")}>
                  ClarityCog
                </h1>
            </div>
        </div>
        
        <nav className="flex-1 flex flex-col gap-2 px-2 py-4 overflow-y-auto overflow-x-hidden">
          {assessments.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full h-11 rounded-lg transition-all duration-300 flex items-center justify-start gap-3",
                    activeView === item.id ? 'bg-primary/20 text-primary border-primary/50 border' : 'text-muted-foreground',
                    !isOpen && "justify-center"
                  )}
                  onClick={() => setActiveView(item.id)}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <span className={cn("transition-opacity text-sm font-medium", !isOpen && "opacity-0 w-0")}>{item.name}</span>
                </Button>
              </TooltipTrigger>
              {!isOpen && <TooltipContent side="right">
                <p>{item.name}</p>
              </TooltipContent>}
            </Tooltip>
          ))}
        </nav>

        <div className="p-2 border-t border-white/5 mt-auto shrink-0">
          <Button
            variant="ghost"
            className={cn(
              "w-full h-11 rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10 transition-all duration-300 flex items-center justify-start gap-3",
              !isOpen && "justify-center"
            )}
            onClick={onLogout}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className={cn("transition-opacity text-sm font-medium", !isOpen && "opacity-0 w-0")}>Logout</span>
          </Button>
        </div>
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
            <DialogContent className="sm:max-w-[425px] border-white/10 bg-background/95 backdrop-blur-xl shadow-2xl" onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                      <BrainCircuit className="w-6 h-6 text-primary" />
                    </div>
                    <DialogTitle className="text-2xl text-center">Set Your Profile</DialogTitle>
                    <DialogDescription className="text-center text-muted-foreground pt-2">
                        Enter your age to personalize benchmarks and cognitive health baseline.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-6 py-6">
                    <div className="space-y-2">
                        <Label htmlFor="age" className="text-sm font-medium">
                            Your Age
                        </Label>
                        <Input
                            id="age"
                            type="number"
                            value={ageInput}
                            onChange={(e) => setAgeInput(e.target.value)}
                            className="h-12 bg-white/5 border-white/10 text-lg"
                            placeholder="e.g., 55"
                            required
                        />
                    </div>
                    {error && <p className="text-destructive text-sm text-center font-medium animate-in fade-in slide-in-from-top-1">{error}</p>}
                    <Button type="submit" size="lg" className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20 transition-transform active:scale-95">
                      Save Profile
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function AppLayout({ onLogout }: { onLogout: () => void }) {
  const [activeView, setActiveView] = useState<AssessmentView>("dashboard");
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [age, setAge] = useState<number | null>(null);
  const [isAgeSet, setIsAgeSet] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Fetch user from local storage
    const user = JSON.parse(localStorage.getItem("currentUser") || "null");
    setCurrentUser(user);

    if (user) {
      const savedAge = localStorage.getItem(`userAge_${user.email}`);
      if (savedAge) {
        setAge(parseInt(savedAge, 10));
        setIsAgeSet(true);
      }
    }
  }, []);

  const handleAgeSubmit = (submittedAge: number) => {
    setAge(submittedAge);
    setIsAgeSet(true);
    if (currentUser?.email) {
      localStorage.setItem(`userAge_${currentUser.email}`, submittedAge.toString());
    }
  };
  
  const handleNewAnalysis = () => {
    // Optional logic for resetting analysis state
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
        <AgeGate open={!isAgeSet && !!currentUser} onAgeSubmit={handleAgeSubmit} />
        
        {/* Background Gradients */}
        <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-indigo-950 via-gray-900 to-purple-950" />
        
        <div className={cn("flex h-screen transition-all duration-700", (!isAgeSet && !!currentUser) && "blur-xl scale-105 pointer-events-none")}>
            <LeftSidebar 
              activeView={activeView} 
              setActiveView={(view) => {
                setActiveView(view);
              }} 
              isOpen={isLeftSidebarOpen} 
              onLogout={onLogout}
            />
            
            <div className={cn("flex-1 flex flex-col transition-all duration-300", 
                isLeftSidebarOpen ? "pl-64" : "pl-20"
            )}>
                 <header className="flex h-16 items-center justify-between px-6 border-b border-white/10 bg-background/40 backdrop-blur-md sticky top-0 z-30">
                    <div className="flex items-center gap-2">
                       <h2 className="text-lg font-semibold capitalize tracking-tight">{activeView.replace('-', ' ')}</h2>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        {age !== null && (
                            <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary animate-in fade-in slide-in-from-right-2">
                              Age {age}
                            </div>
                        )}
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-full bg-white/5 border border-white/10 h-9 w-9 hover:bg-white/10 transition-colors">
                              <UserIcon className="w-4 h-4 text-muted-foreground" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 bg-indigo-950/95 backdrop-blur-xl border-white/10">
                            <DropdownMenuLabel>
                              <p className="text-sm font-medium">{currentUser?.name || "Guest"}</p>
                              <p className="text-xs text-muted-foreground truncate">{currentUser?.email || ""}</p>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-white/10" />
                            <DropdownMenuItem onClick={() => setIsAgeSet(false)} className="cursor-pointer focus:bg-white/10">
                               Update Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={onLogout} className="text-destructive cursor-pointer focus:bg-destructive/10">
                               Logout
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>
                <main className="flex-1 overflow-auto">
                    <div className="mx-auto max-w-5xl p-4 md:p-8">
                        <CognitiveAssessment 
                          view={activeView} 
                          onNewAnalysis={handleNewAnalysis} 
                          onNavigate={(view) => setActiveView(view)} 
                        />
                    </div>
                </main>
            </div>

            {/* Toggle Sidebar Button */}
            <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
                className={cn(
                    "fixed top-1/2 -translate-y-1/2 z-50 bg-background/50 hover:bg-background/80 backdrop-blur-sm rounded-full border border-white/10 transition-all duration-300",
                    isLeftSidebarOpen ? "left-[15.2rem]" : "left-[4.2rem]"
                )}
            >
                {isLeftSidebarOpen ? <PanelLeft className="w-5 h-5" /> : <PanelRight className="w-5 h-5" />}
            </Button>
        </div>
    </div>
  );
}
