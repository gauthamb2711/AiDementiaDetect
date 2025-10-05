"use client";

import { useState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { getNewCreativePrompt, runCreativeResponseAnalysis, type CreativeSparkState, type AnalysisResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, RefreshCw, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GameState = "loading" | "ready" | "analyzing";

interface CreativeThinkingSparkProps {
    onComplete: (analysis: AnalysisResult) => void;
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing Response
          </>
        ) : (
          "Analyze My Response"
        )}
      </Button>
    );
}

export default function CreativeThinkingSpark({ onComplete }: CreativeThinkingSparkProps) {
  const [gameState, setGameState] = useState<GameState>("loading");
  const [prompt, setPrompt] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const { toast } = useToast();

  const handleNewPrompt = async () => {
    setGameState("loading");
    if(formRef.current) formRef.current.reset();
    const result = await getNewCreativePrompt();
    if (result.prompt) {
      setPrompt(result.prompt.prompt);
      setGameState("ready");
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Could not fetch a new prompt.",
      });
    }
  };

  useEffect(() => {
    handleNewPrompt();
  }, []);

  const handleSubmit = async (formData: FormData) => {
    const userResponse = formData.get("userResponse") as string;
    if (!prompt || !userResponse.trim()) return;

    setGameState("analyzing");

    const result = await runCreativeResponseAnalysis({
        prompt: prompt,
        userResponse: userResponse,
    });

    if (result.analysis) {
        onComplete(result.analysis);
        handleNewPrompt();
    } else {
        toast({
            variant: "destructive",
            title: "Analysis Error",
            description: result.error || "Could not analyze your answer.",
        });
        setGameState("ready");
    }
  };

  return (
    <div className="space-y-4">
        <div className="p-4 border rounded-lg bg-secondary/30 text-center space-y-2">
            <h4 className="font-semibold text-lg flex items-center justify-center gap-2"><Sparkles /> Creative Thinking Spark</h4>
            <p className="text-muted-foreground">Read the imaginative question below and write down your response.</p>
        </div>

        {gameState === 'loading' && (
            <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <h3 className="font-semibold text-lg">Generating a creative prompt...</h3>
            </div>
        )}
        
        {gameState === 'analyzing' && (
             <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <h3 className="font-semibold text-lg">Analyzing your creativity...</h3>
            </div>
        )}

        {gameState === 'ready' && prompt && (
            <form ref={formRef} action={handleSubmit} className="space-y-4 animate-in fade-in-0">
                <input type="hidden" name="prompt" value={prompt} />
                <Card>
                    <CardContent className="p-6">
                        <p className="font-semibold text-foreground/90 italic text-center text-lg">"{prompt}"</p>
                    </CardContent>
                </Card>

                <Textarea
                    name="userResponse"
                    placeholder="Write your creative response here..."
                    className="min-h-[200px] text-base"
                    required
                />
                <div className="grid grid-cols-2 gap-2">
                    <Button onClick={handleNewPrompt} variant="outline" type="button">
                        <RefreshCw className="mr-2 h-4 w-4" /> New Prompt
                    </Button>
                    <SubmitButton />
                </div>
            </form>
        )}
    </div>
  );
}
