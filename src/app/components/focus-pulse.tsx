"use client";

import { useState, useEffect, useRef } from "react";
import { getNewPuzzle, runFocusPulseAnalysis, type FocusPulseState, type Puzzle, type AnalysisResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, BrainCircuit, RefreshCw, CheckCircle2, XCircle, Zap, Timer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GameState = "loading" | "ready" | "answering" | "analyzing";

interface FocusPulseProps {
    onComplete: (analysis: AnalysisResult) => void;
}

function PuzzleDisplay({ puzzle }: { puzzle: Puzzle }) {
    return (
        <div className="p-6 border-2 border-dashed rounded-lg bg-secondary/30 text-center space-y-2">
            <h3 className="text-sm font-semibold tracking-wider uppercase text-muted-foreground">Your Puzzle</h3>
            <p className="text-2xl font-bold text-primary">{puzzle.question}</p>
        </div>
    )
}

export default function FocusPulse({ onComplete }: FocusPulseProps) {
  const [gameState, setGameState] = useState<GameState>("loading");
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  
  const startTimeRef = useRef<number | null>(null);
  const { toast } = useToast();

  const handleNewPuzzle = async () => {
    setGameState("loading");
    setUserAnswer("");
    const result = await getNewPuzzle();
    if (result.puzzle) {
      setPuzzle(result.puzzle);
      setGameState("ready");
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Could not fetch a new puzzle.",
      });
    }
  };

  useEffect(() => {
    handleNewPuzzle();
  }, []);

  const handleAnswerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (gameState === "ready") {
        setGameState("answering");
        startTimeRef.current = Date.now();
    }
    setUserAnswer(e.target.value);
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!puzzle || userAnswer.trim() === "") return;

    setGameState("analyzing");
    const endTime = Date.now();
    const timeTaken = startTimeRef.current ? (endTime - startTimeRef.current) / 1000 : 0;

    const result = await runFocusPulseAnalysis({
        question: puzzle.question,
        correctAnswer: puzzle.answer,
        userAnswer: userAnswer,
        timeTaken: parseFloat(timeTaken.toFixed(2)),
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
        <h3 className="font-semibold text-lg">Generating a puzzle...</h3>
        <p className="text-muted-foreground">Getting your focus challenge ready!</p>
      </div>
    );
  }

  if (gameState === "analyzing") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h3 className="font-semibold text-lg">Analyzing your performance...</h3>
      </div>
    );
  }


  return (
    <div className="space-y-4">
        <div className="p-4 border rounded-lg bg-secondary/30 text-center space-y-2">
            <h4 className="font-semibold text-lg flex items-center justify-center gap-2"><Timer /> Focus Pulse</h4>
            <p className="text-muted-foreground">Solve the puzzle as quickly and accurately as you can.</p>
        </div>
        {puzzle && <PuzzleDisplay puzzle={puzzle} />}

        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
                name="userAnswer"
                placeholder="Type your answer here..."
                value={userAnswer}
                onChange={handleAnswerChange}
                className="text-center text-lg h-12"
                autoComplete="off"
                disabled={gameState === "analyzing"}
            />
            <Button type="submit" className="w-full" size="lg" disabled={gameState === "analyzing" || userAnswer.trim() === ""}>
                Submit Answer
            </Button>
        </form>
         <Button onClick={handleNewPuzzle} variant="outline" className="w-full">
            <RefreshCw className="mr-2" /> Skip Puzzle
        </Button>
    </div>
  );
}
