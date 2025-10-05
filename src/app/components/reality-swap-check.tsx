"use client";

import { useState, useEffect } from "react";
import { getNewRealitySwap, runRealitySwapAnalysis, type RealitySwapState, type RealitySwapChallenge, type AnalysisResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, RefreshCw, Layers, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type GameState = "loading" | "ready" | "answered" | "analyzing";

interface RealitySwapCheckProps {
    onComplete: (analysis: AnalysisResult) => void;
}

export default function RealitySwapCheck({ onComplete }: RealitySwapCheckProps) {
  const [gameState, setGameState] = useState<GameState>("loading");
  const [challenge, setChallenge] = useState<RealitySwapChallenge | null>(null);
  const [userChoice, setUserChoice] = useState<'A' | 'B' | null>(null);
  const { toast } = useToast();

  const handleNewChallenge = async () => {
    setGameState("loading");
    setChallenge(null);
    setUserChoice(null);
    const result = await getNewRealitySwap();
    if (result.challenge) {
      setChallenge(result.challenge);
      setGameState("ready");
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Could not fetch a new challenge.",
      });
      setGameState("ready");
    }
  };

  useEffect(() => {
    handleNewChallenge();
  }, []);

  const handleSelectChoice = async (choice: 'A' | 'B') => {
    if (!challenge) return;
    
    setUserChoice(choice);
    setGameState("analyzing");

    const result = await runRealitySwapAnalysis({
        userChoice: choice,
        correctChoice: challenge.realScenario,
    });

    if (result.analysis) {
        setTimeout(() => {
            onComplete(result.analysis);
        }, 1500);
    } else {
        toast({
            variant: "destructive",
            title: "Analysis Error",
            description: result.error || "Could not analyze your answer.",
        });
        setGameState("ready");
    }
  };

  const getCardStyle = (scenario: 'A' | 'B') => {
      if (gameState !== 'analyzing') return "hover:border-primary hover:bg-primary/5 cursor-pointer";
      if (!challenge) return "";

      const isCorrect = challenge.realScenario === scenario;
      if (userChoice === scenario) {
          return isCorrect ? "border-green-500 bg-green-500/10" : "border-destructive bg-destructive/10";
      }
      return "";
  }
  
  if (gameState === "loading") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h3 className="font-semibold text-lg">Generating Scenarios...</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="p-4 border rounded-lg bg-secondary/30 text-center space-y-2">
            <h4 className="font-semibold text-lg flex items-center justify-center gap-2"><Layers /> Reality Swap Check</h4>
            <p className="text-muted-foreground">Read the two scenarios below and choose the one that actually happened in the real world.</p>
        </div>

        {challenge ? (
            <div className="space-y-4">
                <Card 
                    className={cn("transition-all", getCardStyle('A'))}
                    onClick={() => gameState === 'ready' && handleSelectChoice('A')}
                >
                    <CardContent className="p-6 relative">
                        <p>{challenge.scenarioA}</p>
                        {gameState === 'analyzing' && userChoice === 'A' && (
                            challenge.realScenario === 'A' 
                            ? <CheckCircle className="absolute top-2 right-2 text-green-500" /> 
                            : <XCircle className="absolute top-2 right-2 text-destructive" />
                        )}
                    </CardContent>
                </Card>
                <div className="flex items-center gap-4">
                    <div className="flex-1 border-t"></div>
                    <p className="text-sm font-semibold text-muted-foreground">OR</p>
                    <div className="flex-1 border-t"></div>
                </div>
                <Card 
                    className={cn("transition-all", getCardStyle('B'))}
                    onClick={() => gameState === 'ready' && handleSelectChoice('B')}
                >
                    <CardContent className="p-6 relative">
                        <p>{challenge.scenarioB}</p>
                        {gameState === 'analyzing' && userChoice === 'B' && (
                            challenge.realScenario === 'B' 
                            ? <CheckCircle className="absolute top-2 right-2 text-green-500" /> 
                            : <XCircle className="absolute top-2 right-2 text-destructive" />
                        )}
                    </CardContent>
                </Card>
            </div>
        ) : (
             <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <p>Could not load challenge.</p>
            </div>
        )}
        
        <Button onClick={handleNewChallenge} variant="outline" className="w-full" disabled={gameState === 'loading' || gameState === 'analyzing'}>
            <RefreshCw className="mr-2" /> Get New Scenarios
        </Button>
    </div>
  );
}
