"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Eraser } from 'lucide-react';

interface ClockDrawingTestProps {
  onComplete: (imageDataUrl: string) => void;
  isAnalyzing: boolean;
}

const ClockDrawingTest: React.FC<ClockDrawingTestProps> = ({ onComplete, isAnalyzing }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [lastPos, setLastPos] = useState<{x: number, y:number} | null>(null);

  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext('2d');
  };

  const clearCanvas = () => {
    const ctx = getCanvasContext();
    if (ctx && canvasRef.current) {
      ctx.fillStyle = 'hsl(var(--card))';
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      setHasDrawn(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const resizeCanvas = () => {
        const { width } = canvas.getBoundingClientRect();
        canvas.width = width;
        canvas.height = width; // Make it a square
        clearCanvas();
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  useEffect(clearCanvas, []);

  const getPosition = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const pos = getPosition(e);
    if(pos) {
        setIsDrawing(true);
        setLastPos(pos);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault(); // Prevent scrolling on touch devices
    
    const ctx = getCanvasContext();
    const currentPos = getPosition(e);

    if (ctx && currentPos && lastPos) {
      ctx.beginPath();
      ctx.strokeStyle = 'hsl(var(--foreground))';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(currentPos.x, currentPos.y);
      ctx.stroke();
      setLastPos(currentPos);
      setHasDrawn(true);
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPos(null);
  };
  
  const handleSubmit = () => {
    if (canvasRef.current) {
      const imageDataUrl = canvasRef.current.toDataURL('image/png');
      onComplete(imageDataUrl);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 border rounded-lg bg-secondary/30 text-center">
        <h4 className="font-semibold text-lg">Clock Drawing Task</h4>
        <p className="text-muted-foreground">Please draw a clock showing the time **10 past 11**. Include all the numbers.</p>
      </div>

      <div className="relative w-full aspect-square touch-none bg-card border-2 border-dashed rounded-lg overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-full"
        />
        {isAnalyzing && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-md backdrop-blur-sm z-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="mt-2 text-sm font-medium text-primary">Analyzing your drawing...</p>
            </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button 
            onClick={handleSubmit} 
            disabled={!hasDrawn || isAnalyzing}
            className="w-full"
            size="lg"
        >
            {isAnalyzing ? "Analyzing..." : "Submit Drawing for Analysis"}
        </Button>
        <Button 
            onClick={clearCanvas}
            variant="outline" 
            size="lg"
            aria-label="Clear canvas"
            disabled={isAnalyzing}
        >
            <Eraser className="h-5 w-5"/>
        </Button>
      </div>
    </div>
  );
};

export default ClockDrawingTest;
