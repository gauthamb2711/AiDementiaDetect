"use server";

/**
 * @fileOverview Analyzes a user's story completion for cognitive markers.
 *
 * - analyzeStoryCompletion - A function that analyzes the story completion.
 * - AnalyzeStoryCompletionInput - The input type for the analyzeStoryCompletion function.
 * - AnalysisResult - The return type for the analyzeStoryCompletion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeStoryCompletionInputSchema = z.object({
  storyStarter: z.string().describe("The beginning of the story provided to the user."),
  userCompletion: z.string().describe("The part of the story written by the user."),
});
export type AnalyzeStoryCompletionInput = z.infer<typeof AnalyzeStoryCompletionInputSchema>;

// This schema is compatible with the main AnalysisResult type
const AnalysisResultSchema = z.object({
  riskScore: z.number().describe('A risk score (0-100) indicating the likelihood of cognitive impairment based on the narrative quality.'),
  observations: z.string().describe('Plain language observations about the story, focusing on coherence, creativity, and memory recall.'),
  recommendation: z.string().describe("A summary recommendation based on the risk score, which will be one of 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
  strengthsAndWeaknesses: z.object({
    strengths: z.array(z.string()).describe('A list of cognitive areas where the story showed strong performance (e.g., "Logical Coherence", "Creative Detail").'),
    weaknesses: z.array(z.string()).describe('A list of cognitive areas where the story showed potential issues (e.g., "Poor Recall of Details", "Inconsistent Narrative").'),
  }).describe('A breakdown of cognitive strengths and weaknesses observed in the story.'),
  nextSteps: z.array(z.string()).describe('A list of actionable next steps or tips for the user based on the story analysis.'),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;


export async function analyzeStoryCompletion(input: AnalyzeStoryCompletionInput): Promise<AnalysisResult> {
  return analyzeStoryCompletionFlow(input);
}

const analyzeStoryPrompt = ai.definePrompt({
  name: 'analyzeStoryPrompt',
  input: { schema: AnalyzeStoryCompletionInputSchema },
  output: { schema: AnalysisResultSchema },
  prompt: `You are a cognitive behavioral therapist specializing in narrative analysis. The user was given the beginning of a story and asked to complete it.

Story Starter: "{{{storyStarter}}}"
User's Completion: "{{{userCompletion}}}"

Your task is to analyze the user's completion for cognitive markers and provide a full analysis report.

1.  **Analyze Cognitive Markers**:
    - **Logic & Coherence:** Assess if the story follows a logical sequence and connects smoothly with the starter.
    - **Creativity & Imagination:** Comment on the originality and introduction of new, relevant plot points.
    - **Memory & Recall:** Evaluate if the user correctly recalled and incorporated key elements from the story starter.

2.  **Generate Risk Score**: Based on the analysis, calculate a risk score from 0-100.
    - **Low Risk (0-30):** The story is coherent, creative, and shows good recall of details.
    - **Medium Risk (31-60):** The story has some logical gaps, lacks creativity, or shows minor errors in recalling details.
    - **High Risk (61-100):** The story is incoherent, shows little imagination, and demonstrates significant difficulty recalling key elements from the starter.

3.  **Provide Observations**: Write a plain-language summary of your findings on coherence, creativity, and memory.

4.  **Identify Strengths & Weaknesses**: List specific cognitive strengths (e.g., "Strong Narrative Structure", "Good Detail Recall") and weaknesses (e.g., "Logical Inconsistencies", "Difficulty Expanding on Prompt").

5.  **Give Recommendation & Next Steps**:
    - **Normal (Low Risk):** Recommend creative writing exercises or reading.
    - **Monitor (Medium Risk):** Suggest practicing summarizing stories or recalling daily events in detail.
    - **Needs Clinical Referral (High Risk):** Advise discussing memory and thinking with a doctor.`,
});

const analyzeStoryCompletionFlow = ai.defineFlow(
  {
    name: 'analyzeStoryCompletionFlow',
    inputSchema: AnalyzeStoryCompletionInputSchema,
    outputSchema: AnalysisResultSchema,
  },
  async (input) => {
    const { output } = await analyzeStoryPrompt(input);
    return output!;
  }
);
