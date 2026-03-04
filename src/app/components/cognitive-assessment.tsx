
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useEffect, useRef, useState, useCallback } from "react";
import { runCognitiveAnalysis, FormState, AnalysisResult, runSpeechToText, runClockAnalysis, runVoiceBiometricsAnalysis, VoiceBiometricsResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ResultsDisplay from "./results-display";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mic, MicOff, Waves } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ClockDrawingTest from "./clock-drawing-test";
import VocalAnalysisTest from "./vocal-analysis-test";
import MindyChat from "./mindy-chat";
import StoryBuilder from "./story-builder";
import FocusPulse from "./focus-pulse";
import ReverseRecallChallenge from "./reverse-recall-challenge";
import ImaginarySoundRecall from "./imaginary-sound-recall";
import CreativeThinkingSpark from "./creative-thinking-spark";
import RealitySwapCheck from "./reality-swap-check";
import WordMazeChallenge from "./word-maze-challenge";
import DashboardOverview from "./dashboard-overview";
import Meditation from "./meditation";

type AssessmentView = "dashboard" | "chat" | "text" | "drawing" | "voice" | "story" | "focus" | "recall" | "sound" | "spark" | "reality" | "maze" | "meditation" | "results";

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

const wordLists = [
    ["Forest", "Camera", "Yellow", "Violin", "Moon", "Bottle", "Bridge", "Ticket", "Sunshine", "Velvet", "Key", "River"],
    ["Ocean", "Bicycle", "Purple", "Guitar", "Star", "Blanket", "Mountain", "Diamond", "Echo", "Whisper", "Cloud", "Pillow"],
    ["Desert", "Telescope", "Orange", "Flute", "Cloud", "Pillow", "Valley", "River", "Magic", "Candle", "Island", "Castle"],
    ["Jungle", "Microphone", "Indigo", "Drums", "Rain", "Candle", "Island", "Castle", "Whisper", "Breeze", "Shadow", "Secret"]
];

function MemoryGame({ onComplete }: { onComplete: (result: string) => void }) {
  const [gameState, setGameState] = useState<"idle" | "memorizing" | "recalling" | "finished">("idle");
  const [countdown, setCountdown] = useState(15);
  const [currentWords, setCurrentWords] = useState<string[]>([]);
  const timerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (gameState === "memorizing" && countdown > 0) {
      timerRef.current = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else if (gameState === "memorizing" && countdown === 0) {
      setGameState("recalling");
    }
    return () => clearTimeout(timerRef.current);
  }, [gameState, countdown]);

  const startMemorizing = () => {
    const randomIndex = Math.floor(Math.random() * wordLists.length);
    const selectedWords = wordLists[randomIndex];
    setCurrentWords(selectedWords);
    setGameState("memorizing");
    setCountdown(15);
  };
  
  const handleRecall = () => {
    setGameState("finished");
    onComplete(`The user was asked to remember the words: ${currentWords.join(', ')}. `);
  };


  if (gameState === "idle") {
    return (
        <Button variant="outline" onClick={startMemorizing} className="w-full">
            Start 15-Second Memory Task
        </Button>
    );
  }

  if (gameState === "memorizing") {
    return (
      <div className="p-4 border rounded-lg bg-secondary/50 text-center space-y-3 animate-in fade-in-0">
        <h4 className="font-semibold">Memorize these words:</h4>
        <div className="flex justify-center gap-2 flex-wrap">
          {currentWords.map((word) => (
            <Badge key={word} variant="secondary" className="text-base px-3 py-1">{word}</Badge>
          ))}
        </div>
        <p className="text-sm text-primary font-semibold">Time left: {countdown}s</p>
      </div>
    );
  }

  if (gameState === "recalling") {
    handleRecall();
    return (
      <div className="p-4 border rounded-lg bg-green-100/50 text-green-800 text-center space-y-2 animate-in fade-in-0 dark:bg-green-900/30 dark:text-green-300">
        <h4 className="font-semibold">Time's up!</h4>
        <p className="text-sm">Please type the words you remember into the box below.</p>
      </div>
    )
  }

  return null;
}

export default function CognitiveAssessment({ view, onNewAnalysis, onNavigate }: { 
  view: AssessmentView, 
  onNewAnalysis: () => void,
  onNavigate?: (view: any) => void 
}) {
  const [state, formAction] = useActionState(runCognitiveAnalysis, initialState);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [voiceResult, setVoiceResult] = useState<VoiceBiometricsResult | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const memoryTaskResultRef = useRef<string>("");
  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isAnalyzingClock, setIsAnalyzingClock] = useState(false);
  const [isAnalyzingVoice, setIsAnalyzingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Reset results when view changes to allow navigation between modules
  useEffect(() => {
    setResult(null);
    setVoiceResult(null);
  }, [view]);

  const saveToHistory = useCallback((type: string, data: any) => {
    const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
    if (!user.email) return;

    const historyKey = `assessments_${user.email}`;
    const history = JSON.parse(localStorage.getItem(historyKey) || "[]");
    
    const newEntry = {
      id: Date.now(),
      type: type,
      timestamp: new Date().toISOString(),
      result: data
    };

    localStorage.setItem(historyKey, JSON.stringify([newEntry, ...history]));
  }, []);
  
  const handleMemoryTaskComplete = (result: string) => {
    memoryTaskResultRef.current = result;
  };
  
  const customFormAction = (formData: FormData) => {
      const userInput = formData.get('userInput') as string;
      const combinedInput = memoryTaskResultRef.current + userInput;
      formData.set('userInput', combinedInput);
      formAction(formData);
  }

  const handleClockAnalysis = async (imageDataUrl: string, timeToDraw: string) => {
    setIsAnalyzingClock(true);
    setResult(null);
    setVoiceResult(null);
    const formData = new FormData();
    formData.append('drawing', imageDataUrl);
    formData.append('timeToDraw', timeToDraw);
    const clockResult = await runClockAnalysis(formData);
    
    if (clockResult.success && clockResult.data) {
       setResult(clockResult.data);
       saveToHistory("Clock Drawing", clockResult.data);
    } else {
       toast({
        variant: "destructive",
        title: "Clock Analysis Failed",
        description: clockResult.message,
      });
    }
    setIsAnalyzingClock(false);
  };
  
  const handleVoiceAnalysis = async (audioDataUrl: string) => {
      setIsAnalyzingVoice(true);
      setResult(null);
      setVoiceResult(null);
      const formData = new FormData();
      formData.append('audio', audioDataUrl);
      const voiceAnalysisResult = await runVoiceBiometricsAnalysis(formData);
      
      if (voiceAnalysisResult.success && voiceAnalysisResult.data) {
          setVoiceResult(voiceAnalysisResult.data);
          saveToHistory("Vocal Analysis", voiceAnalysisResult.data);
      } else {
          toast({
              variant: "destructive",
              title: "Voice Analysis Failed",
              description: voiceAnalysisResult.message,
          });
      }
      setIsAnalyzingVoice(false);
  };


  const handleStartRecording = async () => {
    setResult(null);
    setVoiceResult(null);
    if (isRecording) return;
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
        stream.getTracks().forEach(track => track.stop());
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
    if (mediaRecorderRef.current && isRecording) {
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
          textareaRef.current.value = (textareaRef.current.value ? textareaRef.current.value + ' ' : '') + result.transcription;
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
      setVoiceResult(null);
      saveToHistory("Text & Speech", state.data);
      formRef.current?.reset();
      memoryTaskResultRef.current = "";
    } else if (!state.success && state.message) {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: state.message,
      });
    }
  }, [state, toast, saveToHistory]);
  
  const handleNew = () => {
    setResult(null);
    setVoiceResult(null);
    onNewAnalysis();
  }

  const handleAnalysisComplete = (analysisResult: AnalysisResult, type: string) => {
    setResult(analysisResult);
    setVoiceResult(null);
    saveToHistory(type, analysisResult);
  };

  if (result) {
    return <ResultsDisplay result={result} onNewAnalysis={handleNew} />;
  }
  
  if (voiceResult) {
      return (
          <Card className="w-full h-full rounded-none border-0 sm:border sm:rounded-lg">
              <CardHeader>
                  <CardTitle className="text-2xl">Vocal Biomarker Report</CardTitle>
                  <CardDescription>
                      This report shows an analysis of vocal characteristics which can be indicators of cognitive health.
                  </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                  <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Pitch Analysis</h3>
                      <p className="text-foreground/80 p-4 bg-secondary rounded-lg border">{voiceResult.pitchAnalysis}</p>
                  </div>
                  <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Jitter and Shimmer Analysis</h3>
                      <p className="text-foreground/80 p-4 bg-secondary rounded-lg border">{voiceResult.jitterAndShimmerAnalysis}</p>
                  </div>
                  <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Speech Rate and Pauses</h3>
                      <p className="text-foreground/80 p-4 bg-secondary rounded-lg border">{voiceResult.speechRateAndPauses}</p>
                  </div>
                  <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Vocal Health Summary</h3>
                      <p className="text-foreground/80 p-4 bg-primary/10 rounded-lg border border-primary/20">{voiceResult.vocalHealthSummary}</p>
                  </div>
                  <Button onClick={handleNew} className="w-full" variant="outline">
                      Start New Analysis
                  </Button>
              </CardContent>
          </Card>
      );
  }

  return (
    <div className="w-full py-2">
        <div className="max-w-4xl w-full mx-auto">
            {view === "dashboard" && <DashboardOverview onStartModule={onNavigate || (() => {})} />}
            {view === "chat" && <MindyChat onObservationGenerated={(obs, modelResult) => saveToHistory("Mindy Chat", { observations: obs, ...modelResult })} />}
            {view === "text" && (
                <Card className="w-full rounded-none border-0 sm:border sm:rounded-lg max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-2xl">Speech & Text Analysis</CardTitle>
                        <CardDescription>Describe your day, use your voice, or take a memory test.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 mb-6">
                            <MemoryGame onComplete={handleMemoryTaskComplete} />
                        </div>
                        <form ref={formRef} action={customFormAction} className="space-y-6">
                        <div className="relative">
                            <Textarea
                            ref={textareaRef}
                            name="userInput"
                            placeholder="Describe your day or recall the words from the memory task..."
                            className="min-h-[180px] text-base"
                            required
                            disabled={isRecording || isTranscribing}
                            />
                            {(isTranscribing) && (
                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-md backdrop-blur-sm z-20">
                                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                <p className="mt-2 text-sm font-medium text-primary">Transcribing audio...</p>
                            </div>
                            )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <Button 
                                type="button" 
                                onClick={handleStartRecording}
                                disabled={isRecording || isTranscribing}
                                size="lg"
                            >
                                <Mic className="mr-2" /> Start Recording
                            </Button>
                            <Button 
                                type="button" 
                                variant="destructive"
                                onClick={handleStopRecording}
                                disabled={!isRecording || isTranscribing}
                                size="lg"
                            >
                                <MicOff className="mr-2" /> Stop Recording
                            </Button>
                        </div>
                        { isRecording && (
                            <div className="flex items-center justify-center gap-2 text-destructive font-medium animate-pulse">
                                <Waves className="h-5 w-5" />
                                <p>Recording in progress...</p>
                            </div>
                        )}
                        <SubmitButton />
                        </form>
                    </CardContent>
                </Card>
            )}
            {view === "drawing" && <div className="max-w-2xl mx-auto"><ClockDrawingTest onComplete={handleClockAnalysis} isAnalyzing={isAnalyzingClock} /></div>}
            {view === "voice" && <div className="max-w-2xl mx-auto"><VocalAnalysisTest onComplete={handleVoiceAnalysis} isAnalyzing={isAnalyzingVoice} /></div>}
            {view === "story" && <div className="max-w-2xl mx-auto"><StoryBuilder onComplete={(res) => handleAnalysisComplete(res, "Story Builder")} /></div>}
            {view === "focus" && <div className="max-w-2xl mx-auto"><FocusPulse onComplete={(res) => handleAnalysisComplete(res, "Focus Pulse")} /></div>}
            {view === "recall" && <div className="max-w-2xl mx-auto"><ReverseRecallChallenge onComplete={(res) => handleAnalysisComplete(res, "Reverse Recall")} /></div>}
            {view === "sound" && <div className="max-w-2xl mx-auto"><ImaginarySoundRecall onComplete={(res) => handleAnalysisComplete(res, "Sound Recall")} /></div>}
            {view === "spark" && <div className="max-w-2xl mx-auto"><CreativeThinkingSpark onComplete={(res) => handleAnalysisComplete(res, "Creative Spark")} /></div>}
            {view === "reality" && <div className="max-w-2xl mx-auto"><RealitySwapCheck onComplete={(res) => handleAnalysisComplete(res, "Reality Swap")} /></div>}
            {view === "maze" && <div className="max-w-2xl mx-auto"><WordMazeChallenge onComplete={(res) => handleAnalysisComplete(res, "Word Maze")} /></div>}
            {view === "meditation" && <div className="max-w-2xl mx-auto"><Meditation /></div>}
        </div>
    </div>
  );
}
