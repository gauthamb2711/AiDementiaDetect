"use client";

import { useState, useEffect, useRef } from "react";
import { getNewPuzzle, runFocusPulseAnalysis, type FocusPulseState, type Puzzle, type FocusAnalysisOutput } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, BrainCircuit, RefreshCw, CheckCircle2, XCircle, Zap, Timer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GameState = "loading" | "ready" | "answering" | "finished";

function PuzzleDisplay({ puzzle }: { puzzle: Puzzle }) {
    return (
        <div className="p-6 border-2 border-dashed rounded-lg bg-secondary/30 text-center space-y-2">
            <h3 className="text-sm font-semibold tracking-wider uppercase text-muted-foreground">Your Puzzle</h3>
            <p className="text-2xl font-bold text-primary">{puzzle.question}</p>
        </div>
    )
}

function AnalysisDisplay({ analysis, onNext }: { analysis: FocusAnalysisOutput, onNext: () => void }) {
    const { isCorrect, feedback, speedRemark } = analysis;

    return (
        <Card className="animate-in fade-in-0">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    {isCorrect ? <CheckCircle2 className="text-chart-2" /> : <XCircle className="text-destructive" />}
                    Feedback
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <p className="p-3 bg-secondary rounded-md border">{feedback}</p>
                <div className="flex items-center gap-2 text-sm font-medium p-3 bg-primary/10 rounded-md border-primary/20 text-primary-foreground/90">
                    <Zap className="h-4 w-4" />
                    <span>{speedRemark}</span>
                </div>
                <Button onClick={onNext} className="w-full">
                    <RefreshCw className="mr-2" /> Next Puzzle
                </Button>
            </CardContent>
        </Card>
    );
}

export default function FocusPulse() {
  const [gameState, setGameState] = useState<GameState>("loading");
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [analysis, setAnalysis] = useState<FocusAnalysisOutput | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const startTimeRef = useRef<number | null>(null);
  const { toast } = useToast();

  const handleNewPuzzle = async () => {
    setGameState("loading");
    setAnalysis(null);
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

    setIsAnalyzing(true);
    const endTime = Date.now();
    const timeTaken = startTimeRef.current ? (endTime - startTimeRef.current) / 1000 : 0;

    const result = await runFocusPulseAnalysis({
        question: puzzle.question,
        correctAnswer: puzzle.answer,
        userAnswer: userAnswer,
        timeTaken: parseFloat(timeTaken.toFixed(2)),
    });

    if (result.analysis) {
        setAnalysis(result.analysis);
        setGameState("finished");
    } else {
        toast({
            variant: "destructive",
            title: "Analysis Error",
            description: result.error || "Could not analyze your answer.",
        });
    }
    setIsAnalyzing(false);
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

  if (gameState === "finished" && analysis) {
      return <AnalysisDisplay analysis={analysis} onNext={handleNewPuzzle} />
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
                disabled={isAnalyzing}
            />
            <Button type="submit" className="w-full" size="lg" disabled={isAnalyzing || userAnswer.trim() === ""}>
                {isAnalyzing ? (
                    <>
                        <Loader2 className="mr-2 animate-spin" /> Analyzing...
                    </>
                ) : "Submit Answer"}
            </Button>
        </form>
    </div>
  );
}
