"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AnalysisResult } from "@/app/actions";

interface PerformanceSummaryProps {
  performance: Required<AnalysisResult>['performance'];
}

const getPerformanceColor = (score: number) => {
  if (score < 50) return "hsl(var(--destructive))";
  if (score < 80) return "hsl(var(--chart-4))";
  return "hsl(var(--chart-2))";
};

export default function PerformanceSummary({ performance }: PerformanceSummaryProps) {
  const { percentage, correct, total } = performance;
  const [animatedPercentage, setAnimatedPercentage] = useState(0);

  useEffect(() => {
    const animation = requestAnimationFrame(() => {
        setAnimatedPercentage(percentage);
    });
    return () => cancelAnimationFrame(animation);
  }, [percentage]);

  const color = getPerformanceColor(percentage);

  return (
    <div className="space-y-4 animate-in fade-in-0 duration-500">
      <Card className="bg-background/60 backdrop-blur-sm border-primary/20">
        <CardHeader className='pb-2'>
          <CardTitle className="text-lg font-semibold text-foreground">Performance Summary</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div className="relative h-28 w-28">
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
                    stroke={color}
                    strokeWidth="3.5"
                    strokeDasharray={`${animatedPercentage}, 100`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease-out' }}
                />
            </svg>
             <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-3xl font-bold" style={{ color: color }}>
                    {Math.round(animatedPercentage)}%
                </span>
             </div>
          </div>
          <div className="flex-1 text-right">
             <div 
                className="text-4xl font-bold"
                style={{ color: color, textShadow: `0 0 15px ${color}` }}
            >
                {percentage}% Correct
            </div>
            <p className="text-sm text-muted-foreground">
                {total > 10 ? 
                    `Based on a performance score of ${correct} out of ${total}` :
                    `Based on ${correct} correct answer${correct === 1 ? '' : 's'} out of ${total} total question${total === 1 ? '' : 's'}.`
                }
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

    