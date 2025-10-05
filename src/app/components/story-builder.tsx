"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useEffect, useState } from "react";
import { runStoryAnalysis, type StoryAnalysisState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, RefreshCw, Sparkles, BookCopy, Zap, MemoryStick } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";

const storyStarters = [
    "The old lighthouse keeper found a mysterious, sealed bottle washed up on the shore after a storm...",
    "Deep in the antique shop, a dusty old map fell out of a book titled 'Forgotten Worlds'...",
    "Yesterday, Priya decided to bake a cake for the first time. She gathered the flour, sugar, and eggs, but then she saw something unusual in the garden...",
    "The detective stared at the single, muddy footprint in the otherwise pristine room. It didn't make any sense...",
    "On a walk through the city, Amir followed the sound of a strange melody to a hidden alleyway he'd never seen before...",
];

const initialState: StoryAnalysisState = {
  success: false,
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing Story
        </>
      ) : (
        "Analyze My Story"
      )}
    </Button>
  );
}

function StoryAnalysisResults({ data, onNewStory }: { data: NonNullable<StoryAnalysisState['data']>, onNewStory: () => void }) {
    return (
        <div className="space-y-6 animate-in fade-in-0">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Sparkles className="text-chart-4" />AI Feedback on Your Story</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2"><BookCopy className="text-primary"/>Logic and Coherence</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-secondary rounded-md border">{data.logicAndCoherence}</p>
                    </div>
                     <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2"><Zap className="text-primary"/>Creativity and Imagination</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-secondary rounded-md border">{data.creativityAndImagination}</p>
                    </div>
                     <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2"><MemoryStick className="text-primary"/>Memory and Recall</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-secondary rounded-md border">{data.memoryAndRecall}</p>
                    </div>
                </CardContent>
            </Card>
             <Card className="bg-primary/10 border-primary/20">
                <CardHeader>
                    <CardTitle className="text-lg">Overall Feedback</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-primary-foreground/90">{data.overallFeedback}</p>
                </CardContent>
            </Card>
            <Button onClick={onNewStory} variant="outline" className="w-full">
                <RefreshCw className="mr-2 h-4 w-4" /> Try Another Story
            </Button>
        </div>
    )
}


export default function StoryBuilder() {
  const [state, formAction] = useFormState(runStoryAnalysis, initialState);
  const [storyStarter, setStoryStarter] = useState("");

  const { toast } = useToast();

  const handleNewStory = () => {
    const newStarter = storyStarters[Math.floor(Math.random() * storyStarters.length)];
    setStoryStarter(newStarter);
    // Reset form state
    state.success = false;
    state.message = "";
    state.data = undefined;
    // We can reset the form using the native reset method
    const form = document.getElementById('story-form') as HTMLFormElement;
    form?.reset();
  };

  useEffect(() => {
    handleNewStory();
  }, []);
  
  useEffect(() => {
    if (!state.success && state.message) {
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: state.message,
      });
    }
  }, [state, toast]);

  if (state.success && state.data) {
    return <StoryAnalysisResults data={state.data} onNewStory={handleNewStory} />;
  }

  return (
    <div className="space-y-4">
        <div className="p-4 border rounded-lg bg-secondary/30 text-center space-y-2">
            <h4 className="font-semibold text-lg">Cognitive Story Builder</h4>
            <p className="text-muted-foreground">Continue the story below. The AI will analyze your writing for creativity, logic, and memory.</p>
        </div>
        <form id="story-form" action={formAction} className="space-y-4">
            <input type="hidden" name="storyStarter" value={storyStarter} />
            <Card>
                <CardContent className="p-6">
                    <p className="font-semibold text-foreground/90 italic">"{storyStarter}"</p>
                </CardContent>
            </Card>

            <Textarea
                name="userCompletion"
                placeholder="...continue the story here."
                className="min-h-[200px] text-base"
                required
            />
            <div className="flex justify-end gap-2">
                 <Button onClick={handleNewStory} variant="ghost" type="button">
                    <RefreshCw className="mr-2 h-4 w-4" /> Get a New Story
                </Button>
                <SubmitButton />
            </div>
        </form>
    </div>
  );
}
