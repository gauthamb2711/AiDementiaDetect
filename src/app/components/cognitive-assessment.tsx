"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useEffect, useRef, useState, useCallback } from "react";
import { runCognitiveAnalysis, FormState, AnalysisResult, runSpeechToText } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ResultsDisplay from "./results-display";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mic, MicOff, Waves } from "lucide-react";

const initialState: FormState = {
  success: false,
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="w-full text-lg" size="lg">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Analyzing...
        </>
      ) : (
        "Analyze Input"
      )}
    </Button>
  );
}

export default function CognitiveAssessment() {
  const [state, formAction] = useFormState(runCognitiveAnalysis, initialState);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        audioChunksRef.current = [];
        handleTranscription(audioBlob);
        stream.getTracks().forEach(track => track.stop()); // Stop the microphone stream
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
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
  
  const handleTranscription = useCallback(async (audioBlob: Blob) => {
    setIsTranscribing(true);
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      const formData = new FormData();
      formData.append('audio', base64Audio);
      
      const result = await runSpeechToText(formData);

      if (result.transcription) {
        if (textareaRef.current) {
          textareaRef.current.value = result.transcription;
        }
      } else {
        toast({
          variant: "destructive",
          title: "Transcription Failed",
          description: result.error || "Could not transcribe audio. Please try again.",
        });
      }
      setIsTranscribing(false);
    };
  }, [toast]);


  useEffect(() => {
    if (state.success && state.data) {
      setResult(state.data);
      formRef.current?.reset();
    } else if (!state.success && state.message) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: state.message,
      });
    }
  }, [state, toast]);
  
  const handleNewAnalysis = () => {
    setResult(null);
  };

  if (result) {
    return <ResultsDisplay result={result} onNewAnalysis={handleNewAnalysis} />;
  }

  return (
    <Card className="w-full max-w-2xl shadow-xl rounded-xl">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Cognitive Assessment</CardTitle>
        <CardDescription>
          Describe a recent experience, a memory, or complete a simple task in the text box below. You can type your response or use the microphone to record your voice. Please be as detailed as possible.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-6">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              name="userInput"
              placeholder="For example, you could describe what you did yesterday, retell a story you recently heard, or explain the steps to make a cup of tea..."
              className="min-h-[180px] text-base pr-20"
              required
              disabled={isRecording || isTranscribing}
            />
            <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
              <Button 
                type="button" 
                size="icon"
                variant={isRecording ? "destructive" : "outline"}
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                disabled={isTranscribing}
                aria-label={isRecording ? "Stop recording" : "Start recording"}
              >
                {isRecording ? <MicOff /> : <Mic />}
              </Button>
            </div>
            {(isRecording || isTranscribing) && (
              <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-md backdrop-blur-sm">
                {isRecording ? (
                    <>
                        <Waves className="h-10 w-10 text-destructive animate-pulse" />
                        <p className="mt-2 text-sm font-medium text-destructive">Recording...</p>
                    </>
                ) : (
                    <>
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="mt-2 text-sm font-medium text-primary">Transcribing audio...</p>
                    </>
                )}
              </div>
            )}
          </div>
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
