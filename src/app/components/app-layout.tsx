
"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { BrainCircuit, MessageSquareText, Pencil, Waves, BookOpen, Zap, Bot, Sun, Moon, Repeat, Ear, Sparkles, Layers, Milestone } from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import CognitiveAssessment from "./cognitive-assessment";
import { Button } from "@/components/ui/button";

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
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[12rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}

export default function AppLayout() {
  const [activeView, setActiveView] = useState<AssessmentView>("chat");

  const handleNewAnalysis = () => {
    // This function can be used to reset state if needed when starting a new analysis
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <BrainCircuit className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-semibold">ClarityCog</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {assessments.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => setActiveView(item.id)}
                  isActive={activeView === item.id}
                  tooltip={item.name}
                >
                  <item.icon />
                  <span>{item.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <div className="flex items-center justify-between p-2">
                <p className="text-xs text-muted-foreground">
                    <strong>Disclaimer:</strong> Not a medical tool.
                </p>
                <ThemeToggle />
            </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-2 border-b">
            <SidebarTrigger />
            <h2 className="text-lg font-semibold">{assessments.find(a => a.id === activeView)?.name} Assessment</h2>
            <div>{/* Placeholder for other header items */}</div>
        </header>
        <main className="flex-1 overflow-auto p-4">
            <CognitiveAssessment view={activeView} onNewAnalysis={handleNewAnalysis} />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
