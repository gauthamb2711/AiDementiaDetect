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
  recommendation: z.string().describe("A summary recommendation based on the risk score, which will be one of 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
  strengthsAndWeaknesses: z.object({
    strengths: z.array(z.string()).describe('A list of cognitive areas where the user showed strong performance.'),
    weaknesses: z.array(z.string()).describe('A list of cognitive areas where the user showed weak performance.'),
  }).describe('A breakdown of cognitive strengths and weaknesses.'),
  nextSteps: z.array(z.string()).describe('A list of actionable next steps or tips for the user.'),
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
- Risk Score: A risk score (0-100) indicating the likelihood of early-stage dementia.
- Observations: Plain language observations regarding memory, speech, and cognition.
- Strengths and Weaknesses: Identify specific strengths and weaknesses from the user's input, categorizing them into areas like 'Memory', 'Speech', 'Logic', 'Attention'.

Based on the risk score, generate a 'recommendation' and a list of 'nextSteps':
- If risk is low (0-33): Recommendation is 'Normal'. Next steps should include general brain health tips (e.g., 'Read for 20 minutes daily', 'Try a new puzzle').
- If risk is medium (34-66): Recommendation is 'Monitor'. Next steps should suggest specific cognitive exercises related to weaknesses and lifestyle adjustments (e.g., 'Try memory games to improve recall', 'Ensure 7-8 hours of sleep').
- If risk is high (67-100): Recommendation is 'Needs Clinical Referral'. Next steps should strongly advise consulting a healthcare professional and preparing for the visit (e.g., 'Schedule an appointment with your doctor', 'Share these results with your healthcare provider').`,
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
