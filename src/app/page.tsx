import CognitiveAssessment from "@/app/components/cognitive-assessment";
import { BrainCircuit } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow flex flex-col items-center justify-center p-4 sm:p-8 md:p-12">
        <header className="text-center my-10">
          <div className="inline-flex items-center gap-3">
              <BrainCircuit className="h-12 w-12 text-primary-foreground/80" />
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground font-headline">
                ClarityCog
              </h1>
          </div>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Your AI-powered assistant for an initial cognitive assessment.
          </p>
        </header>
        
        <CognitiveAssessment />
      </main>

      <footer className="w-full p-8 mt-auto text-center text-xs text-muted-foreground/80">
        <p className="max-w-3xl mx-auto">
          <strong>Disclaimer:</strong> ClarityCog provides an AI-generated assessment and is not a substitute for professional medical advice, diagnosis, or treatment. Please consult a qualified healthcare provider for any health concerns or before making any decisions related to your health.
        </p>
      </footer>
    </div>
  );
}
