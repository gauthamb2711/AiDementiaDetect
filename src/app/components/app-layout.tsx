

"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { 
  BrainCircuit, MessageSquareText, Pencil, Waves, BookOpen, Zap, Bot, Sun, Moon, 
  Repeat, Ear, Sparkles, Layers, Milestone, Settings, Bell, User, PanelLeft, PanelRight
} from "lucide-react";
import CognitiveAssessment from "./cognitive-assessment";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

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

function ThemeToggle() {
    const { setTheme, theme } = useTheme()
   
    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}

function Header({isLeftSidebarOpen}: {isLeftSidebarOpen: boolean}) {
  return (
    <header className={cn("fixed top-0 right-0 z-50 h-16 bg-background/80 backdrop-blur-sm transition-[left] duration-300", isLeftSidebarOpen ? "left-64" : "left-20")}>
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-3">
          {/* This space can be used for breadcrumbs or page titles if needed */}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon"><Bell className="w-5 h-5" /></Button>
          <Button variant="ghost" size="icon"><Settings className="w-5 h-5" /></Button>
          <Button variant="ghost" size="icon"><User className="w-5 h-5" /></Button>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent animate-glow-line" />
    </header>
  );
}

function LeftSidebar({ activeView, setActiveView, isOpen, setIsOpen }: { activeView: AssessmentView, setActiveView: (view: AssessmentView) => void, isOpen: boolean, setIsOpen: (isOpen: boolean) => void }) {
  return (
    <TooltipProvider delayDuration={0}>
      <aside className={cn("fixed top-0 bottom-16 left-0 z-50 bg-background/60 backdrop-blur-lg border-r border-white/5 overflow-y-auto overflow-x-hidden transition-all duration-300", isOpen ? "w-64" : "w-20")}>
        <div className={cn("flex items-center h-16 px-2", isOpen ? "justify-between" : "justify-center")}>
            <div className={cn("flex items-center gap-2 transition-all")}>
                <BrainCircuit className="w-8 h-8 text-primary flex-shrink-0 ml-2" />
                <h1 className={cn("text-xl font-bold tracking-tighter bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text transition-opacity duration-200", !isOpen && "opacity-0 w-0")}>
                  Dementia Detect AI
                </h1>
            </div>
            <Button variant="ghost" size="lg" onClick={() => setIsOpen(!isOpen)} className={cn("p-2", isOpen ? "mr-2" : "absolute bottom-2 left-1/2 -translate-x-1/2")}>
                {isOpen ? <PanelLeft /> : <PanelRight />}
            </Button>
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
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-background/50 border-t border-white/5">
            {/* The button was here */}
        </div>
      </aside>
    </TooltipProvider>
  );
}

function RightSidebar() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <aside className={`fixed top-16 bottom-16 right-0 z-40 bg-background/60 backdrop-blur-lg border-l border-white/5 transition-all duration-300 ${isOpen ? 'w-64' : 'w-16'}`}>
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between p-2">
           {isOpen && <h3 className="font-semibold text-sm px-2">Info & Tools</h3>}
           <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <PanelRight /> : <PanelLeft />}
          </Button>
        </div>
        <div className={`p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
          {isOpen && (
            <div className="space-y-4">
              <Card className="bg-white/5 border-white/10">
                <CardHeader className="p-3">
                  <CardTitle className="text-sm">Quick Tips</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 text-xs text-muted-foreground">
                  Try to be as descriptive as possible for the best analysis.
                </CardContent>
              </Card>
               <Card className="bg-white/5 border-white/10">
                <CardHeader className="p-3">
                  <CardTitle className="text-sm">Theme</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <ThemeToggle />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function Footer({isLeftSidebarOpen}: {isLeftSidebarOpen: boolean}) {
    return (
        <footer className={cn("fixed bottom-0 right-0 z-50 h-16 bg-background/80 backdrop-blur-sm transition-[left] duration-300", isLeftSidebarOpen ? "left-64" : "left-20")}>
            <div className="flex items-center justify-center h-full text-xs text-muted-foreground gap-4">
                <span>Dementia Detect AI v1.0</span>
                <a href="#" className="hover:text-primary">Help</a>
                <a href="#" className="hover:text-primary">Contact</a>
                <a href="#" className="hover:text-primary">About</a>
            </div>
             <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent animate-glow-line" />
        </footer>
    );
}

export default function AppLayout() {
  const [activeView, setActiveView] = useState<AssessmentView>("chat");
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);

  const handleNewAnalysis = () => {
    // This function can be used to reset state if needed
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-indigo-950 via-gray-900 to-purple-950" />
      <Header isLeftSidebarOpen={isLeftSidebarOpen} />
      <LeftSidebar activeView={activeView} setActiveView={setActiveView} isOpen={isLeftSidebarOpen} setIsOpen={setIsLeftSidebarOpen} />
      <main className={cn("pt-16 pb-16 pr-16 md:pr-64 h-screen overflow-auto transition-all duration-300", isLeftSidebarOpen ? "pl-64" : "pl-20")}>
         <div className="p-4 h-full flex items-center justify-center">
            <CognitiveAssessment view={activeView} onNewAnalysis={handleNewAnalysis} />
        </div>
      </main>
      <RightSidebar />
      <Footer isLeftSidebarOpen={isLeftSidebarOpen} />
    </div>
  );
}
