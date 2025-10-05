"use server";

/**
 * @fileOverview A flow for a "Word-Maze" cognitive challenge.
 *
 * - generateWordMaze - Generates a new word maze riddle.
 * - analyzeWordMaze - Analyzes the user's answer.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for generating a puzzle
const WordMazeChallengeSchema = z.object({
  chain: z.array(z.string()).describe("A chain of 3-4 logically connected words."),
  connectionHint: z.string().describe("A hint describing the logical connection between the words."),
  possibleAnswers: z.array(z.string()).describe("A list of several valid next words in the chain."),
});
export type WordMazeChallenge = z.infer<typeof WordMazeChallengeSchema>;

// Schema for analyzing an answer
const WordMazeAnalysisInputSchema = z.object({
  chain: z.array(z.string()),
  userAnswer: z.string(),
  possibleAnswers: z.array(z.string()),
});
export type WordMazeAnalysisInput = z.infer<typeof WordMazeAnalysisInputSchema>;

// This schema is compatible with the main AnalysisResult type
const AnalysisResultSchema = z.object({
  riskScore: z.number().describe('A risk score (0-100) based on the logical validity of the user\'s answer.'),
  observations: z.string().describe('Plain language observations about the user\'s associative thinking and reasoning abilities.'),
  recommendation: z.string().describe("A summary recommendation: 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
  strengthsAndWeaknesses: z.object({
    strengths: z.array(z.string()).describe('Positive cognitive markers observed (e.g., "Strong Associative Thinking").'),
    weaknesses: z.array(z.string()).describe('Potential cognitive weaknesses (e.g., "Difficulty with Abstract Connection").'),
  }).describe('A breakdown of cognitive strengths and weaknesses.'),
  nextSteps: z.array(z.string()).describe('Actionable next steps for the user.'),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;


// 1. Flow to generate a new word maze
const generateMazePrompt = ai.definePrompt({
    name: 'generateWordMazePrompt',
    output: { schema: WordMazeChallengeSchema },
    prompt: `You are an AI that creates "Word-Maze" challenges to test associative thinking.

Generate a chain of 3-4 logically connected words. The connection can be cause-and-effect, item-to-category, part-to-whole, or a sequence of actions.

Examples:
- ["Sun", "Heat", "Light"] (Connection: Things the sun produces)
- ["Seed", "Sprout", "Plant"] (Connection: Stages of growth)
- ["Dog", "Bark", "Sound"] (Connection: Action and its result)
- ["Wheel", "Tire", "Car"] (Connection: Parts of a whole)

For the generated chain, provide:
- \`chain\`: The array of words.
- \`connectionHint\`: A brief explanation of the logic.
- \`possibleAnswers\`: An array of at least 3 valid words that could logically come next.

Create a new, unique challenge.`,
});

const generateWordMazeFlow = ai.defineFlow(
  {
    name: 'generateWordMazeFlow',
    outputSchema: WordMazeChallengeSchema,
  },
  async () => {
    const { output } = await generateMazePrompt();
    return output!;
  }
);

export async function generateWordMaze(): Promise<WordMazeChallenge> {
    return generateWordMazeFlow();
}


// 2. Flow to analyze the user's answer
const analyzeMazePrompt = ai.definePrompt({
    name: 'analyzeWordMazePrompt',
    input: { schema: WordMazeAnalysisInputSchema },
    output: { schema: AnalysisResultSchema },
    prompt: `You are a neuropsychologist analyzing a "Word-Maze" test. This assesses the user's associative thinking.

Word Chain: {{{json chain}}}
User's Suggested Next Word: "{{{userAnswer}}}"
A few correct possibilities include: {{{json possibleAnswers}}}

Analyze the user's answer:
1.  **Check Validity**: Is the user's answer logically sound? It doesn't have to be in the list of possible answers, but it must fit the chain's logic.

2.  **Generate Analysis**:
    - **If Correct/Logically Sound:**
        - **riskScore:** 0-15 (Low Risk).
        - **observations:** The user successfully identified the logical connection and provided a valid continuation, demonstrating strong associative thinking.
        - **strengthsAndWeaknesses:** Strengths: ["Strong Associative Thinking", "Logical Reasoning"]. Weaknesses: [].
        - **recommendation:** 'Normal'.
        - **nextSteps:** ["Continue challenging yourself with puzzles and riddles.", "Try explaining complex topics to others to strengthen your reasoning skills."].
    - **If Incorrect/Logically Unsound:**
        - **riskScore:** 65-85 (High Risk).
        - **observations:** The user's response does not fit the logical pattern of the word chain, which may indicate difficulty with abstract reasoning or making connections.
        - **strengthsAndWeaknesses:** Strengths: []. Weaknesses: ["Difficulty with Abstract Connection", "Associative Thinking Impairment"].
        - **recommendation:** 'Needs Clinical Referral'.
        - **nextSteps:** ["It might be helpful to discuss these thought patterns with a healthcare provider.", "Practice finding connections between everyday objects to exercise associative thinking."].

Provide the full analysis in the specified JSON format.`,
});

const analyzeWordMazeFlow = ai.defineFlow(
  {
    name: 'analyzeWordMazeFlow',
    inputSchema: WordMazeAnalysisInputSchema,
    outputSchema: AnalysisResultSchema,
  },
  async (input) => {
    const { output } = await analyzeMazePrompt(input);
    return output!;
  }
);

export async function analyzeWordMaze(input: WordMazeAnalysisInput): Promise<AnalysisResult> {
    return analyzeWordMazeFlow(input);
}
