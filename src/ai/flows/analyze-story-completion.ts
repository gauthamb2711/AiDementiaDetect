"use server";

/**
 * @fileOverview Analyzes a user's story completion for cognitive markers.
 *
 * - analyzeStoryCompletion - A function that analyzes the story completion.
 * - AnalyzeStoryCompletionInput - The input type for the analyzeStoryCompletion function.
 * - AnalyzeStoryCompletionOutput - The return type for the analyzeStoryCompletion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeStoryCompletionInputSchema = z.object({
  storyStarter: z.string().describe("The beginning of the story provided to the user."),
  userCompletion: z.string().describe("The part of the story written by the user."),
});
export type AnalyzeStoryCompletionInput = z.infer<typeof AnalyzeStoryCompletionInputSchema>;

const AnalyzeStoryCompletionOutputSchema = z.object({
  logicAndCoherence: z.string().describe("Feedback on the logical flow and coherence of the story."),
  creativityAndImagination: z.string().describe("Observations on the creativity and imagination shown in the user's writing."),
  memoryAndRecall: z.string().describe("Analysis of how well the user remembered and built upon the details from the story starter."),
  overallFeedback: z.string().describe("A summary of the cognitive strengths observed and gentle suggestions for areas of improvement."),
});
export type AnalyzeStoryCompletionOutput = z.infer<typeof AnalyzeStoryCompletionOutputSchema>;

export async function analyzeStoryCompletion(input: AnalyzeStoryCompletionInput): Promise<AnalyzeStoryCompletionOutput> {
  return analyzeStoryCompletionFlow(input);
}

const analyzeStoryPrompt = ai.definePrompt({
  name: 'analyzeStoryPrompt',
  input: { schema: AnalyzeStoryCompletionInputSchema },
  output: { schema: AnalyzeStoryCompletionOutputSchema },
  prompt: `You are a cognitive behavioral therapist specializing in narrative analysis. The user was given the beginning of a story and asked to complete it.

Story Starter: "{{{storyStarter}}}"
User's Completion: "{{{userCompletion}}}"

Your task is to analyze the user's completion for cognitive markers. Provide supportive and encouraging feedback.

- **logicAndCoherence:** Assess if the user's story follows a logical sequence. Does it connect smoothly with the starter? Are there any abrupt or confusing jumps in the narrative?
- **creativityAndImagination:** Comment on the originality of the story. Did the user introduce new characters, settings, or plot points in a creative way?
- **memoryAndRecall:** Evaluate if the user correctly recalled and incorporated the key elements from the story starter (e.g., characters, setting, situation).
- **overallFeedback:** Provide a summary of the cognitive strengths demonstrated (e.g., "You did a wonderful job of creating a vivid scene...") and offer a gentle, positive suggestion for a cognitive exercise if applicable (e.g., "As a fun exercise, you could try describing your favorite memory in a few sentences to practice recalling details.").`,
});

const analyzeStoryCompletionFlow = ai.defineFlow(
  {
    name: 'analyzeStoryCompletionFlow',
    inputSchema: AnalyzeStoryCompletionInputSchema,
    outputSchema: AnalyzeStoryCompletionOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeStoryPrompt(input);
    return output!;
  }
);
