"use server";

/**
 * @fileOverview A flow for a "Reality Swap Check" cognitive test.
 *
 * - generateRealitySwapChallenge - Generates two scenarios, one real and one fictional.
 * - analyzeRealitySwapResponse - Analyzes the user's choice.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for the generated challenge
const RealitySwapChallengeSchema = z.object({
  scenarioA: z.string().describe("The first scenario, which can be either real or fictional."),
  scenarioB: z.string().describe("The second scenario, which can be either real or fictional."),
  realScenario: z.enum(['A', 'B']).describe("Indicates which scenario ('A' or 'B') is the real one."),
});
export type RealitySwapChallenge = z.infer<typeof RealitySwapChallengeSchema>;

// Schema for the analysis input
const RealitySwapResponseInputSchema = z.object({
  userChoice: z.enum(['A', 'B']).describe("The user's selected scenario."),
  correctChoice: z.enum(['A', 'B']).describe("The correct scenario."),
});
export type RealitySwapResponseInput = z.infer<typeof RealitySwapResponseInputSchema>;

// Schema for the analysis output (consistent with other tests)
const AnalysisResultSchema = z.object({
    riskScore: z.number().describe('A risk score (0-100) based on the user\'s ability to distinguish reality from fiction.'),
    observations: z.string().describe('Plain language observations about the user\'s judgment and reasoning abilities.'),
    recommendation: z.string().describe("A summary recommendation: 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
    strengthsAndWeaknesses: z.object({
        strengths: z.array(z.string()).describe('Positive cognitive markers observed (e.g., "Good Reality Testing", "Logical Reasoning").'),
        weaknesses: z.array(z.string()).describe('Potential cognitive weaknesses (e.g., "Difficulty Distinguishing Fact from Fiction").'),
    }).describe('A breakdown of cognitive strengths and weaknesses.'),
    nextSteps: z.array(z.string()).describe('Actionable next steps for the user.'),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;


// 1. Flow to generate a reality swap challenge
const generateChallengePrompt = ai.definePrompt({
    name: 'generateRealitySwapChallenge',
    output: { schema: RealitySwapChallengeSchema },
    prompt: `You are an AI that creates cognitive tests. Generate a "Reality Swap Check" challenge.

Create two short scenarios:
1.  A plausible, real-world scenario based on a common fact or event.
2.  A clearly fictional or absurd scenario that is logically inconsistent or fantastical.

Label them as scenarioA and scenarioB. Then, specify which one is real in the 'realScenario' field.

Example:
- scenarioA: "A man in Florida was arrested for throwing an alligator through a drive-thru window." (This is a real, documented event).
- scenarioB: "Scientists recently discovered that squirrels can teleport, but only on Tuesdays."
- realScenario: "A"

Generate a new, different pair of scenarios. The real scenario should be verifiable but not extremely obvious.`,
});

const generateRealitySwapChallengeFlow = ai.defineFlow(
  {
    name: 'generateRealitySwapChallengeFlow',
    outputSchema: RealitySwapChallengeSchema,
  },
  async () => {
    const { output } = await generateChallengePrompt();
    return output!;
  }
);

export async function generateRealitySwapChallenge(): Promise<RealitySwapChallenge> {
    return generateRealitySwapChallengeFlow();
}


// 2. Flow to analyze the user's response
const analyzeResponsePrompt = ai.definePrompt({
    name: 'analyzeRealitySwapResponsePrompt',
    input: { schema: RealitySwapResponseInputSchema },
    output: { schema: AnalysisResultSchema },
    prompt: `You are a neuropsychologist analyzing a "Reality Swap Check" test. This test assesses logic and the ability to distinguish plausible reality from fiction.

User's Choice: Scenario {{{userChoice}}}
Correct Choice: Scenario {{{correctChoice}}}

The user was asked to identify which of two scenarios was real.

Analyze the user's performance:
1.  **Determine Correctness:** Check if {{{userChoice}}} matches {{{correctChoice}}}.

2.  **Generate Analysis:**
    - **If Correct:**
        - **riskScore:** 0-15 (Low Risk).
        - **observations:** The user correctly identified the real-world scenario, demonstrating strong logical reasoning and reality-testing abilities.
        - **strengthsAndWeaknesses:** Strengths: ["Good Reality Testing", "Logical Reasoning"]. Weaknesses: [].
        - **recommendation:** 'Normal'.
        - **nextSteps:** ["Continue engaging with news and documentaries to keep your reasoning sharp.", "Try to spot misinformation online as a practical exercise."].
    - **If Incorrect:**
        - **riskScore:** 70-90 (High Risk).
        - **observations:** The user struggled to distinguish the plausible scenario from the fictional one. This may indicate difficulty with logical reasoning or anchoring in reality.
        - **strengthsAndWeaknesses:** Strengths: []. Weaknesses: ["Difficulty Distinguishing Fact from Fiction", "Impaired Logical Reasoning"].
        - **recommendation:** 'Needs Clinical Referral'.
        - **nextSteps:** ["It may be helpful to discuss reasoning and thought processes with a healthcare provider.", "Practice simple fact-checking with a friend or family member."].

Provide the full analysis in the specified JSON format.`,
});

const analyzeRealitySwapResponseFlow = ai.defineFlow(
  {
    name: 'analyzeRealitySwapResponseFlow',
    inputSchema: RealitySwapResponseInputSchema,
    outputSchema: AnalysisResultSchema,
  },
  async (input) => {
    const { output } = await analyzeResponsePrompt(input);
    return output!;
  }
);

export async function analyzeRealitySwapResponse(input: RealitySwapResponseInput): Promise<AnalysisResult> {
    return analyzeRealitySwapResponseFlow(input);
}
