'use server';

/**
 * @fileOverview A flow for generating plain language observations regarding memory, speech, and cognition.
 *
 * - generateCognitiveObservations - A function that generates cognitive observations.
 * - GenerateCognitiveObservationsInput - The input type for the generateCognitiveObservations function.
 * - GenerateCognitiveObservationsOutput - The return type for the generateCognitiveObservations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCognitiveObservationsInputSchema = z.object({
  userInput: z.string().describe('The user input to analyze for cognitive observations.'),
});
export type GenerateCognitiveObservationsInput = z.infer<typeof GenerateCognitiveObservationsInputSchema>;

const GenerateCognitiveObservationsOutputSchema = z.object({
  memoryObservations: z.string().describe('Plain language observations regarding memory issues.'),
  speechObservations: z.string().describe('Plain language observations regarding speech patterns.'),
  cognitionObservations: z.string().describe('Plain language observations regarding cognitive task performance.'),
});
export type GenerateCognitiveObservationsOutput = z.infer<typeof GenerateCognitiveObservationsOutputSchema>;

export async function generateCognitiveObservations(
  input: GenerateCognitiveObservationsInput
): Promise<GenerateCognitiveObservationsOutput> {
  return generateCognitiveObservationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCognitiveObservationsPrompt',
  input: {schema: GenerateCognitiveObservationsInputSchema},
  output: {schema: GenerateCognitiveObservationsOutputSchema},
  prompt: `Analyze the following user input for signs of cognitive decline, specifically memory issues, speech patterns, and cognitive task performance. Provide plain language observations for each area.

User Input: {{{userInput}}}

Format your response as follows:

Memory Observations: [Observations regarding memory issues]
Speech Observations: [Observations regarding speech patterns]
Cognition Observations: [Observations regarding cognitive task performance]`,
});

const generateCognitiveObservationsFlow = ai.defineFlow(
  {
    name: 'generateCognitiveObservationsFlow',
    inputSchema: GenerateCognitiveObservationsInputSchema,
    outputSchema: GenerateCognitiveObservationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
