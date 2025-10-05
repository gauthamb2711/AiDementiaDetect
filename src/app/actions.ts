"use server";

import { analyzeUserInputForDementiaSigns } from "@/ai/flows/analyze-user-input-for-dementia-signs";
import { analyzeClockDrawing } from "@/ai/flows/analyze-clock-drawing";
import { speechToText } from "@/ai/flows/speech-to-text";
import { analyzeVoiceBiometrics } from "@/ai/flows/analyze-voice-biometrics";
import { mindyChatFlow } from "@/ai/flows/mindy-chat-flow";
import { analyzeStoryCompletion } from "@/ai/flows/analyze-story-completion";
import { MindyChatInputSchema, MindyChatOutputSchema, MindyChatHistorySchema, type MindyChatOutput, type MindyChatHistory } from "@/ai/schemas";
import { generateFocusPuzzle, analyzeFocusPuzzle, type Puzzle, type FocusAnalysisInput, type FocusAnalysisOutput } from "@/ai/flows/focus-pulse";
import { generateChallengeSentence, analyzeReverseRecall, type Sentence, type ReverseRecallInput } from "@/ai/flows/reverse-recall-challenge";
import { generateSoundPrompt, analyzeSoundRecall, type SoundPrompt, type SoundRecallInput } from "@/ai/flows/imaginary-sound-recall";
import { generateCreativePrompt, analyzeCreativeResponse, type CreativePrompt, type CreativeResponseInput } from "@/ai/flows/creative-thinking-spark";
import { generateRealitySwapChallenge, analyzeRealitySwapResponse, type RealitySwapChallenge, type RealitySwapResponseInput } from "@/ai/flows/reality-swap-check";
import { generateWordMaze, analyzeWordMaze, type WordMazeChallenge, type WordMazeAnalysisInput } from "@/ai/flows/word-maze-challenge";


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
  nextSteps: string[];
  performance?: {
    correct: number;
    total: number;
    percentage: number;
  };
};

export type FormState = {
  success: boolean;
  message: string;
  data?: AnalysisResult;
};

export type VoiceBiometricsResult = {
    pitchAnalysis: string;
    jitterAndShimmerAnalysis: string;
    speechRateAndPauses: string;
    vocalHealthSummary: string;
};

export type VoiceAnalysisFormState = {
    success: boolean;
    message: string;
    data?: VoiceBiometricsResult;
};

export type MindyChatFormState = {
  success: boolean;
  message: string;
  data?: MindyChatOutput;
};

export type StoryAnalysisState = {
  success: boolean;
  message: string;
  data?: AnalysisResult;
}

export type FocusPulseState = {
    puzzle?: Puzzle;
    analysis?: AnalysisResult;
    error?: string;
}

export type ReverseRecallState = {
    sentence?: Sentence;
    analysis?: AnalysisResult;
    error?: string;
}

export type SoundRecallState = {
    prompt?: SoundPrompt;
    analysis?: AnalysisResult;
    error?: string;
}

export type CreativeSparkState = {
    prompt?: CreativePrompt;
    analysis?: AnalysisResult;
    error?: string;
}

export type RealitySwapState = {
    challenge?: RealitySwapChallenge;
    analysis?: AnalysisResult;
    error?: string;
}

export type WordMazeState = {
    challenge?: WordMazeChallenge;
    analysis?: AnalysisResult;
    error?: string;
}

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

    const performance = {
      correct: 100 - result.riskScore,
      total: 100,
      percentage: 100 - result.riskScore
    };

    return {
      success: true,
      message: "Analysis successful.",
      data: { ...result, performance },
    };
  } catch (error) {
    console.error("Cognitive Analysis Error:", error);
    return {
      success: false,
      message: "An unexpected error occurred during analysis. Please try again later.",
    };
  }
}

const clockAnalysisSchema = z.object({
  drawing: z.string(),
  timeToDraw: z.string(),
});

export async function runClockAnalysis(formData: FormData): Promise<FormState> {
  const validatedFields = clockAnalysisSchema.safeParse({
    drawing: formData.get("drawing"),
    timeToDraw: formData.get("timeToDraw"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Invalid drawing data provided.",
    };
  }
  
  try {
    const result = await analyzeClockDrawing({
      clockDrawing: validatedFields.data.drawing,
      timeToDraw: validatedFields.data.timeToDraw,
    });
    
    if (!result) {
        return { success: false, message: "Analysis failed. The AI model did not return a result. Please try again." };
    }
    
    const performance = {
        correct: 100 - result.riskScore,
        total: 100,
        percentage: 100 - result.riskScore,
    };

    return {
      success: true,
      message: "Analysis successful.",
      data: {...result, performance },
    };
  } catch (error) {
    console.error("Clock Analysis Error:", error);
    return {
      success: false,
      message: "An unexpected error occurred during clock analysis. Please try again later.",
    };
  }
}


const speechToTextSchema = z.object({
  audio: z.string(),
});

export async function runSpeechToText(formData: FormData): Promise<{transcription?: string; error?: string}> {
  const validatedFields = speechToTextSchema.safeParse({
    audio: formData.get("audio"),
  });
  
  if (!validatedFields.success) {
    return { error: 'Invalid audio data' };
  }

  try {
    const result = await speechToText({ audioDataUri: validatedFields.data.audio });
    if (result.transcription) {
      return { transcription: result.transcription };
    }
    return { error: 'Transcription failed.' };
  } catch(e) {
    console.error(e);
    return { error: 'An error occurred during transcription.' };
  }
}

const voiceBiometricsSchema = z.object({
  audio: z.string(),
});

export async function runVoiceBiometricsAnalysis(formData: FormData): Promise<VoiceAnalysisFormState> {
  const validatedFields = voiceBiometricsSchema.safeParse({
    audio: formData.get("audio"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Invalid audio data provided.",
    };
  }
  
  try {
    const result = await analyzeVoiceBiometrics({
      audioRecording: validatedFields.data.audio,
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
    console.error("Voice Biometrics Analysis Error:", error);
    return {
      success: false,
      message: "An unexpected error occurred during voice analysis. Please try again later.",
    };
  }
}

export async function runMindyChat(
  history: MindyChatHistory,
  userInput: string
): Promise<MindyChatFormState> {
  const validatedInput = MindyChatInputSchema.safeParse({
    history: history,
    userInput: userInput,
  });

  if (!validatedInput.success) {
    return {
      success: false,
      message: "Invalid input.",
    };
  }

  try {
    const result = await mindyChatFlow(validatedInput.data);
    
    if (!result) {
        return { success: false, message: "Mindy did not return a response. Please try again." };
    }

    return {
      success: true,
      message: "Response successful.",
      data: result,
    };

  } catch (error) {
    console.error("Mindy Chat Error:", error);
    return {
      success: false,
      message: "An unexpected error occurred with Mindy. Please try again later.",
    };
  }
}

const storyAnalysisSchema = z.object({
  storyStarter: z.string(),
  userCompletion: z.string().min(10, { message: "Please write a little more to complete the story." }),
});

export async function runStoryAnalysis(prevState: StoryAnalysisState, formData: FormData): Promise<StoryAnalysisState> {
    const validatedFields = storyAnalysisSchema.safeParse({
        storyStarter: formData.get('storyStarter'),
        userCompletion: formData.get('userCompletion'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: validatedFields.error.flatten().fieldErrors.userCompletion?.[0] || 'Invalid input.',
        };
    }

    try {
        const result = await analyzeStoryCompletion(validatedFields.data);
        if (!result) {
            return { success: false, message: "Analysis failed. The AI could not process the story." };
        }
        const performance = {
            correct: 100 - result.riskScore,
            total: 100,
            percentage: 100 - result.riskScore,
        };

        return {
            success: true,
            message: "Story analysis successful.",
            data: { ...result, performance },
        };
    } catch (error) {
        console.error("Story Analysis Error:", error);
        return {
            success: false,
            message: "An unexpected error occurred during story analysis.",
        };
    }
}


export async function getNewPuzzle(): Promise<FocusPulseState> {
    try {
        const puzzle = await generateFocusPuzzle();
        return { puzzle };
    } catch (error) {
        console.error("Error generating puzzle:", error);
        return { error: "Could not generate a new puzzle. Please try again." };
    }
}

export async function runFocusPulseAnalysis(input: FocusAnalysisInput): Promise<FocusPulseState> {
    try {
        const analysis = await analyzeFocusPuzzle(input);
        
        const isCorrect = input.userAnswer.toLowerCase() === input.correctAnswer.toLowerCase();
        const performanceData = {
            correct: isCorrect ? 1 : 0,
            total: 1,
            percentage: isCorrect ? 100 : 0
        };

        return { analysis: { ...analysis, performance: performanceData } };

    } catch (error) {
        console.error("Error analyzing puzzle:", error);
        return { error: "Could not analyze your answer. Please try again." };
    }
}

export async function getNewRecallSentence(): Promise<ReverseRecallState> {
    try {
        const sentence = await generateChallengeSentence();
        return { sentence };
    } catch (error) {
        console.error("Error generating sentence:", error);
        return { error: "Could not generate a new sentence. Please try again." };
    }
}

export async function runReverseRecallAnalysis(input: ReverseRecallInput): Promise<ReverseRecallState> {
    try {
        const analysis = await analyzeReverseRecall(input);
        const reversed = input.originalSentence.split(' ').reverse().join(' ');
        const isCorrect = input.userAnswer.trim().toLowerCase() === reversed.toLowerCase();
         const performanceData = {
            correct: isCorrect ? 1 : 0,
            total: 1,
            percentage: isCorrect ? 100 : 0
        };

        return { analysis: { ...analysis, performance: performanceData } };
    } catch (error) {
        console.error("Error analyzing recall:", error);
        return { error: "Could not analyze your answer. Please try again." };
    }
}

export async function getNewSoundPrompt(): Promise<SoundRecallState> {
    try {
        const prompt = await generateSoundPrompt();
        return { prompt };
    } catch (error) {
        console.error("Error generating sound prompt:", error);
        return { error: "Could not generate a new prompt. Please try again." };
    }
}

export async function runSoundRecallAnalysis(input: SoundRecallInput): Promise<SoundRecallState> {
    try {
        const analysis = await analyzeSoundRecall(input);
        const performance = {
            correct: 100 - analysis.riskScore,
            total: 100,
            percentage: 100 - analysis.riskScore,
        };
        return { analysis: {...analysis, performance} };
    } catch (error) {
        console.error("Error analyzing sound recall:", error);
        return { error: "Could not analyze your answer. Please try again." };
    }
}

export async function getNewCreativePrompt(): Promise<CreativeSparkState> {
    try {
        const prompt = await generateCreativePrompt();
        return { prompt };
    } catch (error) {
        console.error("Error generating creative prompt:", error);
        return { error: "Could not generate a new prompt. Please try again." };
    }
}

export async function runCreativeResponseAnalysis(input: CreativeResponseInput): Promise<CreativeSparkState> {
    try {
        const analysis = await analyzeCreativeResponse(input);
        const performance = {
            correct: 100 - analysis.riskScore,
            total: 100,
            percentage: 100 - analysis.riskScore,
        };
        return { analysis: {...analysis, performance} };
    } catch (error) {
        console.error("Error analyzing creative response:", error);
        return { error: "Could not analyze your answer. Please try again." };
    }
}

export async function getNewRealitySwap(): Promise<RealitySwapState> {
    try {
        const challenge = await generateRealitySwapChallenge();
        return { challenge };
    } catch (error) {
        console.error("Error generating reality swap challenge:", error);
        return { error: "Could not generate a new challenge. Please try again." };
    }
}

export async function runRealitySwapAnalysis(input: RealitySwapResponseInput): Promise<RealitySwapState> {
    try {
        const analysis = await analyzeRealitySwapResponse(input);
         const isCorrect = input.userChoice === input.correctChoice;
         const performanceData = {
            correct: isCorrect ? 1 : 0,
            total: 1,
            percentage: isCorrect ? 100 : 0
        };
        return { analysis: { ...analysis, performance: performanceData } };
    } catch (error) {
        console.error("Error analyzing reality swap response:", error);
        return { error: "Could not analyze your answer. Please try again." };
    }
}

export async function getNewWordMaze(): Promise<WordMazeState> {
    try {
        const challenge = await generateWordMaze();
        return { challenge };
    } catch (error) {
        console.error("Error generating word maze:", error);
        return { error: "Could not generate a new maze. Please try again." };
    }
}

export async function runWordMazeAnalysis(input: WordMazeAnalysisInput): Promise<WordMazeState> {
    try {
        const analysis = await analyzeWordMaze(input);
        // This is a simplified check. A more robust solution might involve the AI
        // confirming if the user's creative answer is logically valid.
         const isCorrect = input.possibleAnswers.map(a => a.toLowerCase()).includes(input.userAnswer.toLowerCase().trim());
         const performanceData = {
            correct: isCorrect ? 1 : 0,
            total: 1,
            percentage: isCorrect ? 100 : 0
        };
        return { analysis: { ...analysis, performance: performanceData } };
    } catch (error) {
        console.error("Error analyzing word maze:", error);
        return { error: "Could not analyze your answer. Please try again." };
    }
}

    