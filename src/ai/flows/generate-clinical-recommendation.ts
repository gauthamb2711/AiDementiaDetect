'use server';

/**
 * @fileOverview Generates a clinical recommendation based on the risk score and observations.
 *
 * - generateClinicalRecommendation - A function that generates a clinical recommendation.
 * - GenerateClinicalRecommendationInput - The input type for the generateClinicalRecommendation function.
 * - GenerateClinicalRecommendationOutput - The return type for the generateClinicalRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateClinicalRecommendationInputSchema = z.object({
  riskScore: z.number().describe('The risk score (0-100) indicating the likelihood of early-stage dementia.'),
  observations: z.string().describe('Plain language observations regarding memory, speech, and cognition.'),
});
export type GenerateClinicalRecommendationInput = z.infer<typeof GenerateClinicalRecommendationInputSchema>;

const GenerateClinicalRecommendationOutputSchema = z.object({
  recommendation: z.string().describe("A recommendation based on the risk score and observations, suggesting either 'Needs clinical referral' or 'Normal'."),
});
export type GenerateClinicalRecommendationOutput = z.infer<typeof GenerateClinicalRecommendationOutputSchema>;

export async function generateClinicalRecommendation(input: GenerateClinicalRecommendationInput): Promise<GenerateClinicalRecommendationOutput> {
  return generateClinicalRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateClinicalRecommendationPrompt',
  input: {schema: GenerateClinicalRecommendationInputSchema},
  output: {schema: GenerateClinicalRecommendationOutputSchema},
  prompt: `Based on the following risk score and observations, provide a recommendation. The recommendation should be either 'Needs clinical referral' or 'Normal'.\n\nRisk Score: {{riskScore}}\nObservations: {{observations}}\n\nRecommendation: `,
});

const generateClinicalRecommendationFlow = ai.defineFlow(
  {
    name: 'generateClinicalRecommendationFlow',
    inputSchema: GenerateClinicalRecommendationInputSchema,
    outputSchema: GenerateClinicalRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
