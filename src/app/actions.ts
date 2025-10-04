"use server";

import { analyzeUserInputForDementiaSigns } from "@/ai/flows/analyze-user-input-for-dementia-signs";
import { z } from "zod";

const cognitiveAnalysisSchema = z.object({
  userInput: z.string().min(20, { message: "Please provide a more detailed description for a better analysis." }),
});

export type AnalysisResult = {
  riskScore: number;
  observations: string;
  recommendation: string;
  strengthsAndWeaknesses: {
    strengths: string[];
    weaknesses: string[];
  };
};

export type FormState = {
  success: boolean;
  message: string;
  data?: AnalysisResult;
};

export async function runCognitiveAnalysis(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = cognitiveAnalysisSchema.safeParse({
    userInput: formData.get("userInput"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.flatten().fieldErrors.userInput?.[0] || "Invalid input.",
    };
  }

  try {
    const result = await analyzeUserInputForDementiaSigns({
      user_input: validatedFields.data.userInput,
    });
    
    if (!result) {
        return { success: false, message: "Analysis failed. The AI model did not return a result. Please try again." };
    }

    return {
      success: true,
      message: "Analysis successful.",
      data: result,
    };
  } catch (error) {
    console.error("Cognitive Analysis Error:", error);
    return {
      success: false,
      message: "An unexpected error occurred during analysis. Please try again later.",
    };
  }
}
