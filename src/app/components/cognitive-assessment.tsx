"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { runCognitiveAnalysis, FormState, AnalysisResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ResultsDisplay from "./results-display";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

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
  const { toast } = useToast();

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
          Describe a recent experience, a memory, or complete a simple task in the text box below. Please be as detailed as possible for an accurate assessment.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-6">
          <Textarea
            name="userInput"
            placeholder="For example, you could describe what you did yesterday, retell a story you recently heard, or explain the steps to make a cup of tea..."
            className="min-h-[180px] text-base"
            required
          />
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
