
"use client";

import { useState } from "react";
import { BrainCircuit, MessageSquareText, Pencil, Waves, BookOpen, Zap, Bot, Github, Sun, Moon } from "lucide-react";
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

type AssessmentView = "chat" | "text" | "drawing" | "voice" | "story" | "focus";

const assessments: { id: AssessmentView; name: string; icon: React.ElementType }[] = [
  { id: "chat", name: "Mindy Chat", icon: Bot },
  { id: "text", name: "Text & Speech", icon: MessageSquareText },
  { id: "drawing", name: "Clock Drawing", icon: Pencil },
  { id: "voice", name: "Vocal Analysis", icon: Waves },
  { id: "story", name: "Story Builder", icon: BookOpen },
  { id: "focus", name: "Focus Pulse", icon: Zap },
];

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
            <p className="text-xs text-muted-foreground p-2">
                <strong>Disclaimer:</strong> This is not a medical tool. Consult a healthcare professional for diagnosis.
            </p>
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
