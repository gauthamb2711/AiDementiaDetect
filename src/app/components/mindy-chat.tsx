"use client";

import { useState, useRef, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { runMindyChat } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, Loader2, SendHorizontal, User } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { type MindyChatHistory } from "@/ai/schemas";

function ChatSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending} aria-label="Send message">
      {pending ? <Loader2 className="animate-spin" /> : <SendHorizontal />}
    </Button>
  );
}

export default function MindyChat() {
  const [history, setHistory] = useState<MindyChatHistory>([]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [observation, setObservation] = useState<string | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [history]);

  const handleInitialGreeting = () => {
    setHistory([{ role: 'model', content: "Hi there! I'm Mindy. To get started, could you tell me a little bit about how your day has been so far?" }]);
    setObservation(null);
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
    setObservation(null);

    const result = await runMindyChat(history, currentUserInput);

    if (result.success && result.data) {
      const mindyResponse = `${result.data.feedback} ${result.data.question}`;
      setHistory(prev => [...prev, { role: "model" as const, content: mindyResponse }]);
      setObservation(result.data.observation);
    } else {
      setHistory(prev => [...prev, { role: "model" as const, content: "I'm having a little trouble connecting right now. Please try again in a moment." }]);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-[60vh] space-y-4">
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 flex flex-col p-4">
          <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {history.map((message, index) => (
                <div key={index} className={`flex items-start gap-3 ${message.role === "user" ? "justify-end" : ""}`}>
                  {message.role === "model" && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback><Bot size={18}/></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`p-3 rounded-lg max-w-sm ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                   {message.role === "user" && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback><User size={18}/></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-start gap-3">
                  <Avatar className="w-8 h-8 border">
                      <AvatarFallback><Bot size={18}/></AvatarFallback>
                  </Avatar>
                  <div className="p-3 rounded-lg bg-secondary flex items-center">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      
      {observation && (
        <Card className="bg-blue-50 border-blue-200 animate-in fade-in-0">
          <CardContent className="p-3">
            <h4 className="text-xs font-semibold text-blue-800 mb-1">Mindy's Observation</h4>
            <p className="text-sm text-blue-700">{observation}</p>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Textarea
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Type your message to Mindy..."
          className="flex-1 min-h-0 h-12 resize-none"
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
       <div className="flex justify-center">
         <Button variant="ghost" size="sm" onClick={handleInitialGreeting}>Restart Conversation</Button>
      </div>
    </div>
  );
}
