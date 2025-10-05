"use server";

/**
 * @fileOverview A flow for generating and analyzing mental concentration puzzles.
 *
 * - generateFocusPuzzle - Generates a new puzzle.
 * - analyzeFocusPuzzle - Analyzes the user's answer to a puzzle.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for generating a puzzle
const PuzzleSchema = z.object({
  type: z.enum(['mental_math', 'word_jumble', 'sequence']).describe("The type of puzzle generated."),
  question: z.string().describe("The puzzle question to be presented to the user."),
  answer: z.string().describe("The correct answer to the puzzle."),
});
export type Puzzle = z.infer<typeof PuzzleSchema>;

// Schema for analyzing an answer
const FocusAnalysisInputSchema = z.object({
  question: z.string(),
  correctAnswer: z.string(),
  userAnswer: z.string(),
  timeTaken: z.number().describe("Time in seconds the user took to answer."),
});
export type FocusAnalysisInput = z.infer<typeof FocusAnalysisInputSchema>;

// This schema is compatible with the main AnalysisResult type
const FocusAnalysisOutputSchema = z.object({
  riskScore: z.number().describe('A risk score (0-100) indicating the likelihood of cognitive impairment based on the puzzle performance.'),
  observations: z.string().describe('Plain language observations about the accuracy and speed of the answer, and what that might indicate about attention and processing speed.'),
  recommendation: z.string().describe("A summary recommendation based on the risk score, which will be one of 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
  strengthsAndWeaknesses: z.object({
    strengths: z.array(z.string()).describe('A list of cognitive areas where the user showed strong performance (e.g., "Quick Processing Speed", "High Accuracy").'),
    weaknesses: z.array(z.string()).describe('A list of cognitive areas where the user showed potential issues (e.g., "Slower Response Time", "Minor Inaccuracy").'),
  }).describe('A breakdown of cognitive strengths and weaknesses.'),
  nextSteps: z.array(z.string()).describe('A list of actionable next steps or tips for the user based on the analysis.'),
});
export type FocusAnalysisOutput = z.infer<typeof FocusAnalysisOutputSchema>;


// Flow to generate a new puzzle
const generatePuzzlePrompt = ai.definePrompt({
    name: 'generateFocusPuzzlePrompt',
    output: { schema: PuzzleSchema },
    prompt: `You are an AI that creates simple cognitive puzzles to test focus and concentration.

Generate one of the following puzzle types:
1.  **mental_math:** A simple arithmetic problem (e.g., "15 + 28 - 7").
2.  **word_jumble:** A common 5 or 6-letter word with its letters scrambled (e.g., "R-B-A-I-N").
3.  **sequence:** A simple number or letter sequence with a missing element (e.g., "2, 4, 6, ?, 10").

Your output must be a valid JSON object matching the Puzzle schema. Do not include any other text.`,
});

const generateFocusPuzzleFlow = ai.defineFlow(
  {
    name: 'generateFocusPuzzleFlow',
    outputSchema: PuzzleSchema,
  },
  async () => {
    const { output } = await generatePuzzlePrompt();
    return output!;
  }
);

export async function generateFocusPuzzle(): Promise<Puzzle> {
    return generateFocusPuzzleFlow();
}


// Flow to analyze the user's answer
const analyzePuzzlePrompt = ai.definePrompt({
    name: 'analyzeFocusPuzzlePrompt',
    input: { schema: FocusAnalysisInputSchema },
    output: { schema: FocusAnalysisOutputSchema },
    prompt: `You are a neuropsychologist analyzing a "Focus Pulse" test. The user was given a puzzle to solve.

Puzzle: "{{{question}}}"
Correct Answer: "{{{correctAnswer}}}"
User's Answer: "{{{userAnswer}}}"
Time Taken: {{{timeTaken}}} seconds.

Analyze the user's performance and generate a full cognitive analysis.

1.  **Determine Correctness**: First, check if the user's answer is correct (case-insensitive for word puzzles).

2.  **Generate Risk Score**: Based on correctness and speed, calculate a risk score from 0-100.
    - **Correct & Quick (< 7 seconds):** Low Risk (0-20). Indicates sharp processing speed and good attention.
    - **Correct & Steady (7-15 seconds):** Low-Medium Risk (21-40). Indicates good accuracy but slower processing speed.
    - **Correct & Slow (> 15 seconds):** Medium Risk (41-60). Suggests significant difficulty with processing speed or attention, even if the answer is eventually correct.
    - **Incorrect (any speed):** High Risk (61-100). An incorrect answer is a strong indicator of a lapse in concentration or reasoning. The faster the incorrect answer, the higher the score (suggesting impulsivity over inaccuracy).

3.  **Provide Observations**: Write a plain-language summary. Mention accuracy and comment on the speed (e.g., "The answer was correct and provided very quickly, suggesting excellent focus," or "The answer was incorrect, indicating a possible lapse in attention.").

4.  **Identify Strengths & Weaknesses**:
    - **Strengths**: Note things like "High Accuracy", "Fast Processing Speed", "Good Problem-Solving".
    - **Weaknesses**: Note things like "Inaccuracy", "Slower Response Time", "Attention Lapse".

5.  **Give Recommendation & Next Steps**:
    - **Normal (Low Risk):** Recommend brain-training games or puzzles.
    - **Monitor (Medium Risk):** Suggest mindfulness exercises to improve focus and attention.
    - **Needs Clinical Referral (High Risk):** Strongly advise discussing attention and concentration issues with a healthcare provider.`,
});

const analyzeFocusPuzzleFlow = ai.defineFlow(
  {
    name: 'analyzeFocusPuzzleFlow',
    inputSchema: FocusAnalysisInputSchema,
    outputSchema: FocusAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await analyzePuzzlePrompt(input);
    return output!;
  }
);

export async function analyzeFocusPuzzle(input: FocusAnalysisInput): Promise<FocusAnalysisOutput> {
    return analyzeFocusPuzzleFlow(input);
}
