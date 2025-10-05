"use client";

import { useState, useEffect, useRef } from "react";
import { getNewRecallSentence, runReverseRecallAnalysis, type ReverseRecallState, type Sentence, type AnalysisResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Repeat, Brain, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GameState = "loading" | "memorizing" | "recalling" | "analyzing";

interface ReverseRecallChallengeProps {
    onComplete: (analysis: AnalysisResult) => void;
}

export default function ReverseRecallChallenge({ onComplete }: ReverseRecallChallengeProps) {
  const [gameState, setGameState] = useState<GameState>("loading");
  const [sentence, setSentence] = useState<Sentence | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const { toast } = useToast();
  const [countdown, setCountdown] = useState(10);
  const timerRef = useRef<NodeJS.Timeout>();

  const handleNewSentence = async () => {
    setGameState("loading");
    setUserAnswer("");
    const result = await getNewRecallSentence();
    if (result.sentence) {
      setSentence(result.sentence);
      setGameState("memorizing");
      setCountdown(10);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Could not fetch a new challenge.",
      });
    }
  };

  useEffect(() => {
    handleNewSentence();
  }, []);

  useEffect(() => {
    if (gameState === "memorizing" && countdown > 0) {
      timerRef.current = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else if (gameState === "memorizing" && countdown === 0) {
      setGameState("recalling");
    }
    return () => clearTimeout(timerRef.current);
  }, [gameState, countdown]);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!sentence || userAnswer.trim() === "") return;

    setGameState("analyzing");
    
    const result = await runReverseRecallAnalysis({
        originalSentence: sentence.sentence,
        userAnswer: userAnswer,
    });

    if (result.analysis) {
        onComplete(result.analysis);
        handleNewSentence();
    } else {
        toast({
            variant: "destructive",
            title: "Analysis Error",
            description: result.error || "Could not analyze your answer.",
        });
        setGameState("recalling");
    }
  };
  
  if (gameState === "loading") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h3 className="font-semibold text-lg">Preparing Your Challenge...</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Repeat /> Reverse Recall Challenge</CardTitle>
                <CardDescription>Read the sentence, then type it backwards word-for-word.</CardDescription>
            </CardHeader>
            <CardContent>
                {gameState === 'memorizing' && (
                    <div className="p-6 border-2 border-dashed rounded-lg bg-secondary/30 text-center space-y-4 animate-in fade-in-0">
                        <h3 className="text-sm font-semibold tracking-wider uppercase text-muted-foreground">Memorize this sentence</h3>
                        <p className="text-2xl font-bold text-primary">"{sentence?.sentence}"</p>
                        <p className="text-sm text-primary font-semibold">Time remaining: {countdown}s</p>
                    </div>
                )}

                 {gameState === 'recalling' && (
                    <div className="p-6 border-2 border-dashed rounded-lg bg-green-100/50 text-green-800 text-center space-y-2 animate-in fade-in-0 dark:bg-green-900/30 dark:text-green-300">
                        <h4 className="font-semibold text-xl">Time's up!</h4>
                        <p>Now, type the sentence backwards in the box below.</p>
                    </div>
                )}

                {gameState === 'analyzing' && (
                    <div className="p-6 border-2 border-dashed rounded-lg bg-secondary/30 text-center space-y-4">
                        <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary" />
                        <h3 className="font-semibold text-lg">Analyzing your recall...</h3>
                    </div>
                )}
            </CardContent>
        </Card>

        {gameState === 'recalling' && (
            <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in-0">
                <Input
                    name="userAnswer"
                    placeholder="Type the sentence backwards..."
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    className="text-center text-lg h-12"
                    autoComplete="off"
                    disabled={gameState !== 'recalling'}
                />
                <Button type="submit" className="w-full" size="lg" disabled={gameState !== 'recalling' || userAnswer.trim() === ""}>
                    Submit Answer
                </Button>
            </form>
        )}
        
        <Button onClick={handleNewSentence} variant="outline" className="w-full">
            <Repeat className="mr-2" /> Start New Challenge
        </Button>
    </div>
  );
}

    