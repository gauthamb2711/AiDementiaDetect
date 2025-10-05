"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useEffect, useState, useRef } from "react";
import { runStoryAnalysis, type StoryAnalysisState, type AnalysisResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

interface StoryBuilderProps {
  onComplete: (analysis: AnalysisResult) => void;
}

export default function StoryBuilder({ onComplete }: StoryBuilderProps) {
  const [state, formAction] = useActionState(runStoryAnalysis, initialState);
  const [storyStarter, setStoryStarter] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const { toast } = useToast();

  const handleNewStory = () => {
    const newStarter = storyStarters[Math.floor(Math.random() * storyStarters.length)];
    setStoryStarter(newStarter);
    formRef.current?.reset();
    // Also reset the action state
    state.success = false;
    state.message = "";
    state.data = undefined;
  };

  useEffect(() => {
    handleNewStory();
  }, []);
  
  useEffect(() => {
    if (state.success && state.data) {
        onComplete(state.data);
        handleNewStory();
    } else if (!state.success && state.message) {
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: state.message,
      });
    }
  }, [state, toast, onComplete]);


  return (
    <div className="space-y-4">
        <div className="p-4 border rounded-lg bg-secondary/30 text-center space-y-2">
            <h4 className="font-semibold text-lg">Cognitive Story Builder</h4>
            <p className="text-muted-foreground">Continue the story below. The AI will analyze your writing for creativity, logic, and memory.</p>
        </div>
        <form ref={formRef} action={formAction} className="space-y-4">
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
