"use client";

import { Activity, BrainCircuit, MessageCircle, RefreshCw, ThumbsDown, ThumbsUp, AlertCircle, CheckCircle2, ShieldAlert, Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type AnalysisResult } from "@/app/actions";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

interface ResultsDisplayProps {
  result: AnalysisResult;
  onNewAnalysis: () => void;
}

const getRiskInfo = (score: number) => {
  if (score > 66) return { 
    color: "hsl(var(--destructive))",
    icon: <AlertCircle className="h-8 w-8 text-destructive" />,
    bgColor: "bg-destructive/10"
  };
  if (score > 33) return { 
    color: "hsl(var(--chart-4))",
    icon: <ShieldAlert className="h-8 w-8 text-chart-4" />,
    bgColor: "bg-chart-4/10"
  };
  return { 
    color: "hsl(var(--chart-2))",
    icon: <CheckCircle2 className="h-8 w-8 text-chart-2" />,
    bgColor: "bg-chart-2/10"
  };
};

export default function ResultsDisplay({ result, onNewAnalysis }: ResultsDisplayProps) {
  const riskInfo = getRiskInfo(result.riskScore);
  const recommendationColorClass = result.recommendation.toLowerCase().includes('normal')
    ? 'text-chart-2'
    : result.recommendation.toLowerCase().includes('monitor')
    ? 'text-chart-4'
    : 'text-destructive';

  return (
    <Card className="w-full max-w-2xl shadow-xl rounded-xl animate-in fade-in-0 zoom-in-95">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Analysis Results</CardTitle>
        <CardDescription>
            Here is the summary of the cognitive assessment based on your input.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="text-center space-y-4">
            <p className="text-sm font-medium text-muted-foreground tracking-wider">DEMENTIA RISK SCORE</p>
            <div className="relative w-48 h-48 mx-auto">
                 <svg className="w-full h-full" viewBox="0 0 36 36" transform="rotate(-90)">
                    <path
                        className="text-secondary"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                    />
                    <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke={riskInfo.color}
                        strokeWidth="3.5"
                        strokeDasharray={`${result.riskScore}, 100`}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dasharray 1s ease-out' }}
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex items-baseline">
                        <span className="text-5xl font-bold" style={{ color: riskInfo.color }}>{result.riskScore}</span>
                        <span className="text-3xl font-bold text-muted-foreground">%</span>
                    </div>
                </div>
            </div>
             <div className={`flex items-center justify-center gap-3 p-3 rounded-lg ${riskInfo.bgColor}`}>
              {riskInfo.icon}
              <p className={`font-bold text-2xl ${recommendationColorClass}`}>
                  {result.recommendation}
              </p>
            </div>
        </div>

        <Separator />
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">
              AI Observations
            </h3>
            <div className="flex items-center gap-3 text-muted-foreground" title="Assessment Areas">
              <BrainCircuit className="h-5 w-5"  aria-label="Memory"/>
              <MessageCircle className="h-5 w-5" aria-label="Speech"/>
              <Activity className="h-5 w-5" aria-label="Cognition"/>
            </div>
          </div>
          <p className="text-foreground/80 p-4 bg-secondary rounded-lg border">
            {result.observations}
          </p>
        </div>
        
        <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground text-center">
              Strengths & Weaknesses
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ThumbsUp className="h-5 w-5 text-chart-2" />
                  <h4 className="font-semibold text-foreground">Strengths</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.strengthsAndWeaknesses?.strengths.length > 0 ? (
                    result.strengthsAndWeaknesses.strengths.map((strength, index) => (
                      <Badge key={index} variant="secondary" className="bg-chart-2/10 text-chart-2 border-chart-2/20">{strength}</Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No specific strengths identified.</p>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ThumbsDown className="h-5 w-5 text-destructive" />
                  <h4 className="font-semibold text-foreground">Areas for Attention</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.strengthsAndWeaknesses?.weaknesses.length > 0 ? (
                    result.strengthsAndWeaknesses.weaknesses.map((weakness, index) => (
                      <Badge key={index} variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">{weakness}</Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No specific areas for attention identified.</p>
                  )}
                </div>
              </div>
            </div>
        </div>

        <Separator />

         <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Lightbulb className="h-6 w-6 text-chart-4" />
              <h3 className="text-lg font-semibold text-foreground">
                AI Recommendations & Next Steps
              </h3>
            </div>
            <ul className="space-y-2 list-disc list-inside text-foreground/80 p-4 bg-secondary rounded-lg border">
              {result.nextSteps?.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
        </div>
        
        <Button onClick={onNewAnalysis} className="w-full" variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Start New Analysis
        </Button>
      </CardContent>
    </Card>
  );
}
