
"use client";

import { useState, useRef, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { runMindyChat } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, Loader2, SendHorizontal, User, Sparkles } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { type MindyChatHistory } from "@/ai/schemas";

function ChatSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending} aria-label="Send message" className="rounded-full w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 text-white hover:from-blue-600 hover:to-cyan-500 transition-all duration-300 transform hover:scale-110 shadow-lg shadow-blue-500/30">
      {pending ? <Loader2 className="animate-spin" /> : <SendHorizontal />}
    </Button>
  );
}

interface MindyChatProps {
  onObservationGenerated?: (observation: string, result: any) => void;
}

export default function MindyChat({ onObservationGenerated }: MindyChatProps) {
  const [history, setHistory] = useState<MindyChatHistory>([]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [observation, setObservation] = useState<string | null>(null);
  const [avatarGlow, setAvatarGlow] = useState('blue');

  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTo({
        top: viewportRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [history]);

  const handleInitialGreeting = () => {
    setHistory([{ role: 'model', content: "Hi there! I'm Mindy. To get started, could you tell me a little bit about how your day has been so far?" }]);
    setObservation(null);
    setAvatarGlow('blue');
  };
  
  useEffect(() => {
    handleInitialGreeting();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const currentUserInput = userInput;
    const newHistory = [...history, { role: "user" as const, content: currentUserInput }];
    
    setHistory(newHistory);
    setUserInput("");
    setIsLoading(true);
    setAvatarGlow('purple');
    setObservation(null);

    const result = await runMindyChat(history, currentUserInput);

    setIsLoading(false);
    if (result.success && result.data) {
      const mindyResponse = `${result.data.feedback} ${result.data.question}`;
      setHistory(prev => [...prev, { role: "model" as const, content: mindyResponse }]);
      setObservation(result.data.observation);
      setAvatarGlow('pink');
      
      // Notify parent to save observation to history
      if (onObservationGenerated) {
        onObservationGenerated(result.data.observation, result.data);
      }
    } else {
      setHistory(prev => [...prev, { role: "model" as const, content: "I'm having a little trouble connecting right now. Please try again in a moment." }]);
      setAvatarGlow('blue');
    }
  };
  
  const getGlowColor = () => {
      switch(avatarGlow) {
          case 'purple': return 'shadow-[0_0_20px_theme(colors.purple.500)] animate-pulse';
          case 'pink': return 'shadow-[0_0_20px_theme(colors.pink.500)]';
          default: return 'shadow-[0_0_20px_theme(colors.blue.500)]';
      }
  }

  return (
    <div className="w-full max-w-2xl mx-auto h-full flex flex-col">
       <Card className="flex-1 flex flex-col p-0 bg-white/5 backdrop-blur-lg border border-white/10 shadow-xl rounded-2xl">
        <CardContent className="flex-1 flex flex-col p-4">
            <div className="flex items-center gap-4 p-4 border-b border-white/10">
                <div className={`w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center transition-all duration-500 ${getGlowColor()}`}>
                    <Sparkles className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Mindy Chat Assessment</h2>
                    {isLoading && <p className="text-xs text-primary/80 animate-pulse">Mindy is thinking...</p>}
                </div>
            </div>
          <ScrollArea viewportRef={viewportRef} className="flex-1 pr-4 my-4">
              {history.map((message, index) => (
                <div key={index} className={`flex items-start gap-3 my-4 animate-in fade-in-0 duration-500 ${message.role === "user" ? "justify-end" : ""}`}>
                  {message.role === "model" && (
                    <Avatar className="w-8 h-8 border-2 border-purple-500/50">
                      <AvatarFallback className="bg-purple-500/20"><Bot size={18}/></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`p-3 rounded-2xl max-w-sm shadow-md text-white ${message.role === "user" ? "bg-gradient-to-br from-blue-500 to-cyan-400 rounded-br-none" : "bg-gradient-to-br from-purple-600 to-fuchsia-500 rounded-bl-none"}`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                   {message.role === "user" && (
                    <Avatar className="w-8 h-8 border-2 border-blue-400/50">
                      <AvatarFallback className="bg-blue-400/20"><User size={18}/></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-start gap-3 my-4">
                  <Avatar className="w-8 h-8 border-2 border-purple-500/50">
                      <AvatarFallback className="bg-purple-500/20"><Bot size={18}/></AvatarFallback>
                  </Avatar>
                  <div className="p-3 rounded-lg bg-black/20 flex items-center space-x-1.5">
                    <span className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce"></span>
                  </div>
                </div>
              )}
            </ScrollArea>

            {observation && (
                <Card className="bg-blue-900/30 border-blue-500/30 animate-in fade-in-0 mt-auto">
                <CardContent className="p-3">
                    <h4 className="text-xs font-semibold text-blue-300 mb-1">Mindy's Observation</h4>
                    <p className="text-sm text-blue-200">{observation}</p>
                </CardContent>
                </Card>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2 mt-4 p-2 bg-black/20 border-t border-white/10 rounded-b-xl">
                <Textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Type your message to Mindy..."
                className="flex-1 min-h-0 h-10 resize-none bg-transparent text-white placeholder:text-gray-400 border-0 focus-visible:ring-0 ring-offset-0"
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e as any);
                    }
                }}
                disabled={isLoading}
                />
                <ChatSubmitButton />
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
