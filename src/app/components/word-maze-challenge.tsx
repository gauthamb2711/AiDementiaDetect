"use client";

import { useState, useEffect, useRef } from "react";
import { getNewWordMaze, runWordMazeAnalysis, type WordMazeState, type WordMazeChallenge, type AnalysisResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, RefreshCw, Milestone, ChevronsRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

type GameState = "loading" | "ready" | "analyzing";

interface WordMazeChallengeProps {
    onComplete: (analysis: AnalysisResult) => void;
}

function ChallengeDisplay({ chain }: { chain: string[] }) {
    return (
        <div className="flex items-center justify-center gap-2 flex-wrap rounded-lg bg-secondary/30 p-4 border-2 border-dashed">
            {chain.map((word, index) => (
                <div key={index} className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-lg px-4 py-2">{word}</Badge>
                    {index < chain.length -1 && <ChevronsRight className="text-muted-foreground" />}
                </div>
            ))}
             <Badge variant="outline" className="text-lg px-4 py-2 font-bold">?</Badge>
        </div>
    )
}

export default function WordMazeChallenge({ onComplete }: WordMazeChallengeProps) {
  const [gameState, setGameState] = useState<GameState>("loading");
  const [challenge, setChallenge] = useState<WordMazeChallenge | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const { toast } = useToast();

  const handleNewChallenge = async () => {
    setGameState("loading");
    setUserAnswer("");
    const result = await getNewWordMaze();
    if (result.challenge) {
      setChallenge(result.challenge);
      setGameState("ready");
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Could not fetch a new maze.",
      });
      setGameState("ready");
    }
  };

  useEffect(() => {
    handleNewChallenge();
  }, []);
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!challenge || userAnswer.trim() === "") return;

    setGameState("analyzing");
    
    const result = await runWordMazeAnalysis({
        chain: challenge.chain,
        userAnswer: userAnswer,
        possibleAnswers: challenge.possibleAnswers,
    });

    if (result.analysis) {
        onComplete(result.analysis);
    } else {
        toast({
            variant: "destructive",
            title: "Analysis Error",
            description: result.error || "Could not analyze your answer.",
        });
        setGameState("ready");
    }
  };

  if (gameState === "loading") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h3 className="font-semibold text-lg">Generating Word Maze...</h3>
      </div>
    );
  }
  
   if (gameState === "analyzing") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h3 className="font-semibold text-lg">Analyzing your answer...</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="p-4 border rounded-lg bg-secondary/30 text-center space-y-2">
            <h4 className="font-semibold text-lg flex items-center justify-center gap-2"><Milestone /> Word-Maze Challenge</h4>
            <p className="text-muted-foreground">Continue the chain of words by finding the next logical connection.</p>
        </div>

        {challenge && (
          <div className="space-y-4 animate-in fade-in-0">
            <ChallengeDisplay chain={challenge.chain} />
             <Card className="bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-700/50">
              <CardContent className="p-3 text-center">
                <p className="text-sm text-blue-800 dark:text-blue-300"><strong className="font-semibold">Hint:</strong> {challenge.connectionHint}</p>
              </CardContent>
            </Card>
            <form onSubmit={handleSubmit} className="space-y-2">
                <Input
                    name="userAnswer"
                    placeholder="What comes next?"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    className="text-center text-lg h-12"
                    autoComplete="off"
                    disabled={gameState === "analyzing"}
                />
                <Button type="submit" className="w-full" size="lg" disabled={gameState === "analyzing" || userAnswer.trim() === ""}>
                    Submit Answer
                </Button>
            </form>
          </div>
        )}
        
        <Button onClick={handleNewChallenge} variant="outline" className="w-full" disabled={gameState === 'loading' || gameState === 'analyzing'}>
            <RefreshCw className="mr-2" /> New Maze
        </Button>
    </div>
  );
}
