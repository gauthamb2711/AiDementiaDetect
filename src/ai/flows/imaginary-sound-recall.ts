"use server";

/**
 * @fileOverview A flow for an "Imaginary Sound Recall" cognitive test.
 *
 * - generateSoundPrompt - Generates a prompt asking the user to imagine a sound.
 * - analyzeSoundRecall - Analyzes the user's description of the associated memory or feeling.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for the generated sound prompt
const SoundPromptSchema = z.object({
  prompt: z.string().describe("A prompt asking the user to imagine a sound and describe the feeling or memory it evokes."),
});
export type SoundPrompt = z.infer<typeof SoundPromptSchema>;

// Schema for the analysis input
const SoundRecallInputSchema = z.object({
  prompt: z.string().describe("The sound prompt given to the user."),
  userResponse: z.string().describe("The user's description of their feeling or memory."),
});
export type SoundRecallInput = z.infer<typeof SoundRecallInputSchema>;

// Schema for the analysis output (consistent with other tests)
const AnalysisResultSchema = z.object({
    riskScore: z.number().describe('A risk score (0-100) based on the richness and coherence of the user\'s associative memory.'),
    observations: z.string().describe('Plain language observations about the emotional depth, sensory detail, and speed of association.'),
    recommendation: z.string().describe("A summary recommendation: 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
    strengthsAndWeaknesses: z.object({
        strengths: z.array(z.string()).describe('Positive cognitive markers observed (e.g., "Strong Emotional Connection", "Rich Sensory Detail").'),
        weaknesses: z.array(z.string()).describe('Potential cognitive weaknesses (e.g., "Difficulty Forming Association", "Vague Description").'),
    }).describe('A breakdown of cognitive strengths and weaknesses.'),
    nextSteps: z.array(z.string()).describe('Actionable next steps for the user.'),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;


// 1. Flow to generate a sound prompt
const generateSoundPromptGenkit = ai.definePrompt({
    name: 'generateSoundPrompt',
    output: { schema: SoundPromptSchema },
    prompt: `You are an AI that creates prompts for a cognitive test called "Imaginary Sound Recall".
    
    Generate a single prompt that asks the user to imagine a common, evocative sound and then describe the first feeling or memory that comes to mind.

    Examples:
    - "Imagine the sound of a crackling campfire... What is the first feeling or memory that comes to mind?"
    - "Imagine the sound of a distant train whistle at night... What feeling or memory does that evoke?"
    - "Imagine hearing the sharp ring of a school bell... what feeling or memory comes first?"

    Create a new, similar prompt.`,
});

const generateSoundPromptFlow = ai.defineFlow(
  {
    name: 'generateSoundPromptFlow',
    outputSchema: SoundPromptSchema,
  },
  async () => {
    const { output } = await generateSoundPromptGenkit();
    return output!;
  }
);

export async function generateSoundPrompt(): Promise<SoundPrompt> {
    return generateSoundPromptFlow();
}


// 2. Flow to analyze the user's response
const analyzeSoundRecallPrompt = ai.definePrompt({
    name: 'analyzeSoundRecallPrompt',
    input: { schema: SoundRecallInputSchema },
    output: { schema: AnalysisResultSchema },
    prompt: `You are a neuropsychologist analyzing an "Imaginary Sound Recall" test. This test assesses the strength of a user's associative memory and emotional recall.

Prompt given to user: "{{{prompt}}}"
User's Response: "{{{userResponse}}}"

Analyze the user's response based on the following criteria:
1.  **Association Strength:** Did the user make a clear and logical connection to the sound? Or was the response generic, vague, or non-existent?
2.  **Emotional/Sensory Depth:** How rich was the description? Did it include specific emotions, senses (smell, touch), or contextual details? A rich response indicates strong autobiographical memory access.
3.  **Coherence:** Was the described memory or feeling well-articulated and easy to understand?

Based on this, generate a full analysis:
- **riskScore:**
    - 0-30 (Low Risk): A clear, detailed, and emotionally/sensorially rich response.
    - 31-60 (Medium Risk): The association is weak, or the description is very generic and lacks detail (e.g., "It makes me feel happy.").
    - 61-100 (High Risk): The user has difficulty forming any association, the response is incoherent, or they state they can't think of anything.
- **observations:** Detail your findings on association strength, emotional depth, and coherence.
- **strengthsAndWeaknesses:** List specific strengths (e.g., "Strong emotional recall," "Detailed sensory description") and weaknesses (e.g., "Weak association," "Lacks specific detail").
- **recommendation:** Provide 'Normal', 'Monitor', or 'Needs Clinical Referral' based on the risk score.
- **nextSteps:** For good results, suggest journaling or mindfulness. For weaker results, suggest practicing associating sounds with memories or discussing feelings with others.`,
});

const analyzeSoundRecallFlow = ai.defineFlow(
  {
    name: 'analyzeSoundRecallFlow',
    inputSchema: SoundRecallInputSchema,
    outputSchema: AnalysisResultSchema,
  },
  async (input) => {
    const { output } = await analyzeSoundRecallPrompt(input);
    return output!;
  }
);

export async function analyzeSoundRecall(input: SoundRecallInput): Promise<AnalysisResult> {
    return analyzeSoundRecallFlow(input);
}
