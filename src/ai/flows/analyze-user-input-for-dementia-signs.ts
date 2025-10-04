'use server';

/**
 * @fileOverview Analyzes user input for signs of dementia and provides a risk score, observations, and recommendation.
 *
 * - analyzeUserInputForDementiaSigns - A function that analyzes user input for dementia signs.
 * - AnalyzeUserInputForDementiaSignsInput - The input type for the analyzeUserInputForDementiaSigns function.
 * - AnalyzeUserInputForDementiaSignsOutput - The return type for the analyzeUserInputForDementiaSigns function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserInputForDementiaSignsInputSchema = z.object({
  user_input: z.string().describe('The user input text to analyze for dementia signs.'),
});
export type AnalyzeUserInputForDementiaSignsInput = z.infer<typeof AnalyzeUserInputForDementiaSignsInputSchema>;

const AnalyzeUserInputForDementiaSignsOutputSchema = z.object({
  riskScore: z.number().describe('A risk score (0-100) indicating the likelihood of early-stage dementia.'),
  observations: z.string().describe('Plain language observations regarding memory, speech, and cognition.'),
  recommendation: z.string().describe("A recommendation based on the risk score and observations, suggesting either 'Needs clinical referral' or 'Normal'."),
  strengthsAndWeaknesses: z.object({
    strengths: z.array(z.string()).describe('A list of cognitive areas where the user showed strong performance.'),
    weaknesses: z.array(z.string()).describe('A list of cognitive areas where the user showed weak performance.'),
  }).describe('A breakdown of cognitive strengths and weaknesses.'),
});
export type AnalyzeUserInputForDementiaSignsOutput = z.infer<typeof AnalyzeUserInputForDementiaSignsOutputSchema>;

export async function analyzeUserInputForDementiaSigns(input: AnalyzeUserInputForDementiaSignsInput): Promise<AnalyzeUserInputForDementiaSignsOutput> {
  return analyzeUserInputForDementiaSignsFlow(input);
}

const analyzeUserInputForDementiaSignsPrompt = ai.definePrompt({
  name: 'analyzeUserInputForDementiaSignsPrompt',
  input: {schema: AnalyzeUserInputForDementiaSignsInputSchema},
  output: {schema: AnalyzeUserInputForDementiaSignsOutputSchema},
  prompt: `You are an expert cognitive assessment assistant for early-stage dementia detection.

First, detect the language of the user input. It will be one of English, Tamil, Hindi, or a mix.

Then, analyze the following input in its detected language for early signs of dementia:
- Memory issues (forgetting, repetition)
- Speech patterns (slow, pauses, incorrect words)
- Cognitive task performance (attention, logic)

Input: {{{user_input}}}

Provide your analysis in the detected language.
- Risk Score: A risk score (0-100) indicating likelihood of early-stage dementia.
- Observations: Plain language observations regarding memory, speech, and cognition.
- Recommendation: Suggest either 'Needs clinical referral' or 'Normal'.
- Strengths and Weaknesses: Identify specific strengths and weaknesses from the user's input, categorizing them into areas like 'Memory', 'Speech', 'Logic', 'Attention'.`,
});

const analyzeUserInputForDementiaSignsFlow = ai.defineFlow(
  {
    name: 'analyzeUserInputForDementiaSignsFlow',
    inputSchema: AnalyzeUserInputForDementiaSignsInputSchema,
    outputSchema: AnalyzeUserInputForDementiaSignsOutputSchema,
  },
  async input => {
    const {output} = await analyzeUserInputForDementiaSignsPrompt(input);
    return output!;
  }
);
