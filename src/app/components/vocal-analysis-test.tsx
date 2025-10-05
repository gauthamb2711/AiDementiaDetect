"use client";

import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mic, MicOff, Waves, FileAudio, Play, StopCircle, Send } from 'lucide-react';

interface VocalAnalysisTestProps {
  onComplete: (audioDataUrl: string) => void;
  isAnalyzing: boolean;
}

const VocalAnalysisTest: React.FC<VocalAnalysisTestProps> = ({ onComplete, isAnalyzing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        audioChunksRef.current = [];
        
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
            const base64Audio = reader.result as string;
            setRecordedAudio(base64Audio);
        };
        
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordedAudio(null);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please enable microphone permissions in your browser settings.",
      });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleAnalyze = () => {
    if (recordedAudio) {
      onComplete(recordedAudio);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 border rounded-lg bg-secondary/30 text-center">
        <h4 className="font-semibold text-lg">Vocal Biomarker Analysis</h4>
        <p className="text-muted-foreground">Please record yourself speaking for 15-30 seconds. You can describe your day, read a short paragraph, or talk about a hobby.</p>
      </div>

      <div className="relative w-full h-48 flex flex-col items-center justify-center bg-card border-2 border-dashed rounded-lg overflow-hidden">
        {isRecording ? (
            <>
                <Waves className="h-16 w-16 text-destructive animate-pulse" />
                <p className="mt-2 font-medium text-destructive">Recording in progress...</p>
            </>
        ) : isAnalyzing ? (
             <>
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
                <p className="mt-2 font-medium text-primary">Analyzing your voice...</p>
            </>
        ) : recordedAudio ? (
            <>
                <FileAudio className="h-16 w-16 text-chart-2" />
                <p className="mt-2 font-medium text-chart-2">Recording complete. Ready to analyze.</p>
            </>
        ) : (
             <>
                <Mic className="h-16 w-16 text-muted-foreground" />
                <p className="mt-2 font-medium text-muted-foreground">Ready to Record</p>
            </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button 
            onClick={handleStartRecording}
            disabled={isRecording || isAnalyzing}
            size="lg"
        >
            <Play className="mr-2" /> Start
        </Button>
        <Button 
            onClick={handleStopRecording}
            disabled={!isRecording || isAnalyzing}
            variant="destructive"
            size="lg"
        >
            <StopCircle className="mr-2" /> Stop
        </Button>
      </div>
      {recordedAudio && (
        <Button
          onClick={handleAnalyze}
          disabled={isAnalyzing || isRecording}
          className="w-full"
          size="lg"
        >
          {isAnalyzing ? (
            <>
                <Loader2 className="mr-2 animate-spin" /> Analyzing...
            </>
          ) : (
            <>
              <Send className="mr-2" /> Submit for Analysis
            </>
          )}
        </Button>
      )}
       <p className="text-xs text-muted-foreground text-center">Your recording will be sent for a one-time analysis and will not be stored.</p>
    </div>
  );
};

export default VocalAnalysisTest;
