"use server";

/**
 * @fileOverview A flow for generating and analyzing a "Reverse Recall" challenge.
 *
 * - generateChallengeSentence - Generates a sentence for the user to reverse.
 * - analyzeReverseRecall - Analyzes the user's reversed sentence.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for the generated sentence
const SentenceSchema = z.object({
  sentence: z.string().describe("A simple sentence for the user to remember and reverse."),
});
export type Sentence = z.infer<typeof SentenceSchema>;

// Schema for the analysis input
const ReverseRecallInputSchema = z.object({
  originalSentence: z.string().describe("The sentence the user was asked to reverse."),
  userAnswer: z.string().describe("The user's attempt at reversing the sentence."),
});
export type ReverseRecallInput = z.infer<typeof ReverseRecallInputSchema>;

// Schema for the analysis output (consistent with other tests)
const AnalysisResultSchema = z.object({
    riskScore: z.number().describe('A risk score (0-100) indicating the likelihood of cognitive impairment based on the recall performance.'),
    observations: z.string().describe('Plain language observations about the recall accuracy, sequencing, and any semantic errors.'),
    recommendation: z.string().describe("A summary recommendation based on the risk score, which will be one of 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
    strengthsAndWeaknesses: z.object({
        strengths: z.array(z.string()).describe('A list of cognitive areas where the user showed strong performance (e.g., "Word-for-word accuracy").'),
        weaknesses: z.array(z.string()).describe('A list of cognitive areas where the user showed potential issues (e.g., "Sequencing errors", "Word omission").'),
    }).describe('A breakdown of cognitive strengths and weaknesses.'),
    nextSteps: z.array(z.string()).describe('A list of actionable next steps or tips for the user.'),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;


// 1. Flow to generate a sentence
const generateSentencePrompt = ai.definePrompt({
    name: 'generateReverseRecallSentencePrompt',
    output: { schema: SentenceSchema },
    prompt: `You are an AI that creates simple, declarative sentences for a memory test. The sentences should be easy to understand and visualize. Examples: "The blue bird sat on a thin branch." or "A happy dog chased the red ball." Do not use complex words or grammar. Generate one sentence.`,
});

const generateChallengeSentenceFlow = ai.defineFlow(
  {
    name: 'generateChallengeSentenceFlow',
    outputSchema: SentenceSchema,
  },
  async () => {
    const { output } = await generateSentencePrompt();
    return output!;
  }
);

export async function generateChallengeSentence(): Promise<Sentence> {
    return generateChallengeSentenceFlow();
}


// 2. Flow to analyze the user's reversed sentence
const analyzeRecallPrompt = ai.definePrompt({
    name: 'analyzeReverseRecallPrompt',
    input: { schema: ReverseRecallInputSchema },
    output: { schema: AnalysisResultSchema },
    prompt: `You are a neuropsychologist analyzing a "Reverse Recall" test. The user was asked to repeat a sentence backwards, word for word.

Original Sentence: "{{{originalSentence}}}"
User's Answer: "{{{userAnswer}}}"

Analyze the user's answer based on the following criteria:
1.  **Accuracy:** How many words from the original sentence were correctly recalled?
2.  **Sequencing:** Is the word order correctly reversed? Minor errors are acceptable, but major deviations are significant.
3.  **Omissions/Additions:** Did the user add or leave out any words?
4.  **Semantic Correctness:** Does the reversed sentence, even if not perfectly accurate, retain a logical (though perhaps nonsensical) structure, or is it just a jumble of words?

Based on this, generate an analysis:
- **riskScore:**
    - 0-20 (Low Risk): Perfect or near-perfect reversal.
    - 21-50 (Low-Medium Risk): Correct words but a few sequencing errors, or one omission/addition.
    - 51-70 (Medium Risk): Several sequencing errors, multiple omissions, or loss of sentence structure.
    - 71-100 (High Risk): Fails to recall most words or produces a jumbled, illogical response.
- **observations:** Detail your findings regarding accuracy, sequencing, and any other notable patterns.
- **strengthsAndWeaknesses:** List specific strengths (e.g., "Excellent word recall") and weaknesses (e.g., "Difficulty with word sequencing").
- **recommendation:** Provide 'Normal', 'Monitor', or 'Needs Clinical Referral' based on the risk score.
- **nextSteps:** Suggest relevant brain exercises. For sequencing issues, suggest things like "recite the alphabet backwards" or "count down from 100 by 3s".`,
});

const analyzeReverseRecallFlow = ai.defineFlow(
  {
    name: 'analyzeReverseRecallFlow',
    inputSchema: ReverseRecallInputSchema,
    outputSchema: AnalysisResultSchema,
  },
  async (input) => {
    const { output } = await analyzeRecallPrompt(input);
    return output!;
  }
);

export async function analyzeReverseRecall(input: ReverseRecallInput): Promise<AnalysisResult> {
    return analyzeReverseRecallFlow(input);
}
