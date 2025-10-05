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

const FocusAnalysisOutputSchema = z.object({
  isCorrect: z.boolean().describe("Whether the user's answer was correct."),
  feedback: z.string().describe("Encouraging feedback for the user based on their performance."),
  speedRemark: z.string().describe("A comment on the user's response time (e.g., 'Quick thinking!', 'Good pace.')."),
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
    prompt: `You are an AI concentration checker. The user was given a puzzle and responded.

Puzzle: "{{{question}}}"
Correct Answer: "{{{correctAnswer}}}"
User's Answer: "{{{userAnswer}}}"
Time Taken: {{{timeTaken}}} seconds.

Analyze the user's answer:
1.  **isCorrect**: Is the user's answer exactly correct? (Case-insensitive for word puzzles).
2.  **feedback**: Provide gentle, encouraging feedback. If correct, praise them. If incorrect, gently state the correct answer without being discouraging.
3.  **speedRemark**: Based on the time taken, provide a brief, positive comment.
    - < 3 seconds: "Impressive speed!"
    - 3-7 seconds: "Quick thinking!"
    - 7-12 seconds: "A steady pace, well done!"
    - > 12 seconds: "Good focus and effort!"`,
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
