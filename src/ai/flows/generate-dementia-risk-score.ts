'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a dementia risk score based on user input.
 *
 * It includes:
 * - generateDementiaRiskScore: An async function to generate the risk score.
 * - GenerateDementiaRiskScoreInput: The input type for the function.
 * - GenerateDementiaRiskScoreOutput: The output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDementiaRiskScoreInputSchema = z.object({
  userInput: z.string().describe('The user input text to analyze for dementia signs.'),
});
export type GenerateDementiaRiskScoreInput = z.infer<typeof GenerateDementiaRiskScoreInputSchema>;

const GenerateDementiaRiskScoreOutputSchema = z.object({
  riskScore: z.number().describe('A risk score (0-100) indicating the likelihood of early-stage dementia.'),
  observations: z.string().describe('Plain language observations regarding memory, speech, and cognition.'),
  recommendation: z.string().describe("A recommendation based on the risk score and observations, suggesting either 'Needs clinical referral' or 'Normal'."),
});
export type GenerateDementiaRiskScoreOutput = z.infer<typeof GenerateDementiaRiskScoreOutputSchema>;

export async function generateDementiaRiskScore(input: GenerateDementiaRiskScoreInput): Promise<GenerateDementiaRiskScoreOutput> {
  return generateDementiaRiskScoreFlow(input);
}

const generateDementiaRiskScorePrompt = ai.definePrompt({
  name: 'generateDementiaRiskScorePrompt',
  input: {schema: GenerateDementiaRiskScoreInputSchema},
  output: {schema: GenerateDementiaRiskScoreOutputSchema},
  prompt: `You are an expert cognitive assessment assistant for early-stage dementia detection.

Analyze the following input for early signs of dementia:
- Memory issues (forgetting, repetition)
- Speech patterns (slow, pauses, incorrect words)
- Cognitive task performance (attention, logic)

Input: {{{userInput}}}

Based on your analysis, provide:
- Risk Score: A risk score (0-100) indicating likelihood of early-stage dementia.
- Observations: Plain language observations regarding memory, speech, and cognition.
- Recommendation: Suggest either 'Needs clinical referral' or 'Normal'.

Output Format:
Risk Score: <risk score>%
Observations: <observations>
Recommendation: <recommendation>`,
});

const generateDementiaRiskScoreFlow = ai.defineFlow(
  {
    name: 'generateDementiaRiskScoreFlow',
    inputSchema: GenerateDementiaRiskScoreInputSchema,
    outputSchema: GenerateDementiaRiskScoreOutputSchema,
  },
  async input => {
    const {output} = await generateDementiaRiskScorePrompt(input);
    return output!;
  }
);
