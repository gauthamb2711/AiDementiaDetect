
"use client";

import React, { useState } from "react";
import { useTheme } from "next-themes";
import { 
  BrainCircuit, Bot, MessageSquareText, Pencil, Waves, BookOpen, Zap, 
  Repeat, Ear, Sparkles, Layers, Milestone, Settings, Bell, User, PanelLeft, 
  PanelRight, Lightbulb, ListChecks, Notebook, Timer, Smile, Palette, Sun, Moon
} from "lucide-react";
import CognitiveAssessment from "./cognitive-assessment";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";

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

function Header({isLeftSidebarOpen, isRightSidebarOpen}: {isLeftSidebarOpen: boolean, isRightSidebarOpen: boolean}) {
  return (
    <header 
        className={cn("fixed top-0 z-30 h-16 bg-background/80 backdrop-blur-sm transition-all duration-300")}
        style={{
            left: isLeftSidebarOpen ? '16rem' : '5rem',
            right: isRightSidebarOpen ? '16rem' : '4rem',
        }}
    >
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
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </header>
  );
}

function LeftSidebar({ activeView, setActiveView, isOpen, onToggle }: { activeView: AssessmentView, setActiveView: (view: AssessmentView) => void, isOpen: boolean, onToggle: () => void }) {
  return (
    <TooltipProvider delayDuration={0}>
      <aside className={cn("fixed top-0 left-0 z-40 h-screen bg-background/60 backdrop-blur-lg border-r border-white/5 overflow-y-auto overflow-x-hidden transition-all duration-300", isOpen ? "w-64" : "w-20")}>
        <div className={cn("flex items-center justify-between h-16 px-4")}>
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

function RightSidebar({isOpen, onToggle}: {isOpen: boolean, onToggle: () => void}) {
  const [progress, setProgress] = useState(33);

  React.useEffect(() => {
    const timer = setTimeout(() => setProgress(66), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <aside className={cn("fixed top-0 right-0 z-40 h-screen bg-background/60 backdrop-blur-lg border-l border-white/5 transition-all duration-300", isOpen ? 'w-64' : 'w-16')}>
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between h-16 p-2">
           {isOpen && <h3 className="font-semibold text-sm px-2">Info & Tools</h3>}
           <Button variant="ghost" size="icon" onClick={onToggle}>
            {isOpen ? <PanelRight /> : <PanelLeft />}
          </Button>
        </div>
        <ScrollArea className={cn("flex-1 transition-opacity duration-300", isOpen ? 'opacity-100' : 'opacity-0')}>
          {isOpen && (
            <div className="space-y-4 p-4">
              <Card className="bg-white/5 border-white/10">
                <CardHeader className="p-3">
                  <CardTitle className="text-sm flex items-center gap-2"><Timer className="w-4 h-4"/> Assessment Progress</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <Progress value={progress} className="h-2 w-full bg-primary/20" />
                   <p className="text-xs text-muted-foreground mt-1 text-center">{progress}% complete</p>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10">
                <CardHeader className="p-3">
                  <CardTitle className="text-sm flex items-center gap-2"><Lightbulb className="w-4 h-4"/> Quick Insights</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 text-xs text-muted-foreground">
                  "Staying hydrated can help improve focus. Have you had a glass of water recently?"
                </CardContent>
              </Card>

               <Card className="bg-white/5 border-white/10">
                <CardHeader className="p-3">
                  <CardTitle className="text-sm flex items-center gap-2"><ListChecks className="w-4 h-4" /> Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 text-xs space-y-2">
                    <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                        <BookOpen className="w-3 h-3" />
                        <span>Story Builder test</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                        <Pencil className="w-3 h-3" />
                        <span>Clock Drawing test</span>
                    </div>
                     <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                        <Bot className="w-3 h-3" />
                        <span>Chat with Mindy</span>
                    </div>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10">
                <CardHeader className="p-3">
                  <CardTitle className="text-sm flex items-center gap-2"><Notebook className="w-4 h-4" /> Quick Notes</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <Textarea placeholder="Jot down a thought..." className="text-xs h-20 bg-transparent border-white/20"/>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-white/5 border-white/10 text-center">
                  <CardHeader className="p-2 pb-0">
                    <CardTitle className="text-xs flex items-center justify-center gap-2"><Smile className="w-3 h-3"/> Mood</CardTitle>
                  </CardHeader>
                  <CardContent className="p-2">
                    <p className="text-xl">😊</p>
                  </CardContent>
                </Card>
                 <Card className="bg-white/5 border-white/10 text-center">
                  <CardHeader className="p-2 pb-0">
                    <CardTitle className="text-xs flex items-center justify-center gap-2"><Timer className="w-3 h-3"/> Focus</CardTitle>
                  </CardHeader>
                  <CardContent className="p-2">
                     <p className="text-lg font-bold">45m</p>
                  </CardContent>
                </Card>
              </div>

               <Card className="bg-white/5 border-white/10">
                <CardHeader className="p-3">
                  <CardTitle className="text-sm flex items-center gap-2"><Palette className="w-4 h-4"/> Theme</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 flex justify-center">
                  <ThemeToggle />
                </CardContent>
              </Card>
            </div>
          )}
        </ScrollArea>
      </div>
    </aside>
  );
}

function Footer({isLeftSidebarOpen, isRightSidebarOpen}: {isLeftSidebarOpen: boolean, isRightSidebarOpen: boolean}) {
    return (
        <footer 
            className={cn("fixed bottom-0 z-30 h-16 bg-background/80 backdrop-blur-sm transition-all duration-300")}
            style={{
                left: isLeftSidebarOpen ? '16rem' : '5rem',
                right: isRightSidebarOpen ? '16rem' : '4rem',
            }}
        >
            <div className="flex items-center justify-center h-full text-xs text-muted-foreground gap-4">
                <span>Dementia Detect AI v1.0</span>
                <a href="#" className="hover:text-primary">Help</a>
                <a href="#" className="hover:text-primary">Contact</a>
                <a href="#" className="hover:text-primary">About</a>
            </div>
             <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </footer>
    );
}

export default function AppLayout() {
  const [activeView, setActiveView] = useState<AssessmentView>("chat");
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);

  const handleNewAnalysis = () => {
    // This function can be used to reset state if needed
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-indigo-950 via-gray-900 to-purple-950" />
      
      <Header isLeftSidebarOpen={isLeftSidebarOpen} isRightSidebarOpen={isRightSidebarOpen} />
      
      <LeftSidebar activeView={activeView} setActiveView={setActiveView} isOpen={isLeftSidebarOpen} onToggle={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)} />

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

      <main 
        className={cn("h-screen overflow-auto transition-all duration-300")}
        style={{
            paddingTop: '4rem', // height of header
            paddingBottom: '4rem', // height of footer
            paddingLeft: isLeftSidebarOpen ? '16rem' : '5rem',
            paddingRight: isRightSidebarOpen ? '16rem' : '4rem',
        }}
      >
         <div className="p-4 h-full flex items-center justify-center">
            <CognitiveAssessment view={activeView} onNewAnalysis={handleNewAnalysis} />
        </div>
      </main>
      
      <RightSidebar isOpen={isRightSidebarOpen} onToggle={() => setIsRightSidebarOpen(!isRightSidebarOpen)} />
      
      <Footer isLeftSidebarOpen={isLeftSidebarOpen} isRightSidebarOpen={isRightSidebarOpen} />
    </div>
  );
}

    