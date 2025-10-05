"use server";

/**
 * @fileOverview A flow for a "Creative Thinking Spark" cognitive test.
 *
 * - generateCreativePrompt - Generates a prompt asking the user an imaginative question.
 * - analyzeCreativeResponse - Analyzes the user's response.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for the generated creative prompt
const CreativePromptSchema = z.object({
  prompt: z.string().describe("An imaginative or abstract question to spark creative thinking."),
});
export type CreativePrompt = z.infer<typeof CreativePromptSchema>;

// Schema for the analysis input
const CreativeResponseInputSchema = z.object({
  prompt: z.string().describe("The creative prompt given to the user."),
  userResponse: z.string().describe("The user's response to the prompt."),
});
export type CreativeResponseInput = z.infer<typeof CreativeResponseInputSchema>;

// Schema for the analysis output (consistent with other tests)
const AnalysisResultSchema = z.object({
    riskScore: z.number().describe('A risk score (0-100) based on the creativity, language richness, and conceptual connection of the response.'),
    observations: z.string().describe('Plain language observations about the user\'s ability to engage in abstract thought, use descriptive language, and form novel ideas.'),
    recommendation: z.string().describe("A summary recommendation: 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
    strengthsAndWeaknesses: z.object({
        strengths: z.array(z.string()).describe('Positive cognitive markers observed (e.g., "Metaphorical Thinking", "Rich Vocabulary").'),
        weaknesses: z.array(z.string()).describe('Potential cognitive weaknesses (e.g., "Concrete Thinking", "Difficulty with Abstraction").'),
    }).describe('A breakdown of cognitive strengths and weaknesses.'),
    nextSteps: z.array(z.string()).describe('Actionable next steps for the user.'),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;


// 1. Flow to generate a creative prompt
const generateCreativePromptGenkit = ai.definePrompt({
    name: 'generateCreativePrompt',
    output: { schema: CreativePromptSchema },
    prompt: `You are an AI that creates imaginative prompts for a "Creative Thinking Spark" test.
    
    Generate a single, open-ended question that encourages abstract, metaphorical, or creative thinking.

    Examples:
    - "If your memories were a library, what would the oldest book be?"
    - "Describe the color 'blue' to someone who has never seen it."
    - "If laughter had a physical shape, what would it look like?"
    - "What sound does a secret make?"

    Create a new, similar prompt. Your output must be a valid JSON object.`,
});

const generateCreativePromptFlow = ai.defineFlow(
  {
    name: 'generateCreativePromptFlow',
    outputSchema: CreativePromptSchema,
  },
  async () => {
    const { output } = await generateCreativePromptGenkit();
    return output!;
  }
);

export async function generateCreativePrompt(): Promise<CreativePrompt> {
    return generateCreativePromptFlow();
}


// 2. Flow to analyze the user's response
const analyzeCreativeResponsePrompt = ai.definePrompt({
    name: 'analyzeCreativeResponsePrompt',
    input: { schema: CreativeResponseInputSchema },
    output: { schema: AnalysisResultSchema },
    prompt: `You are a neuropsychologist analyzing a "Creative Thinking Spark" test. This test assesses creativity, abstract thinking, and language richness, which can be early indicators of cognitive change.

Prompt given to user: "{{{prompt}}}"
User's Response: "{{{userResponse}}}"

Analyze the user's response based on the following criteria:
1.  **Abstract Thinking:** Did the user grasp the metaphorical nature of the question, or did they provide a very concrete, literal answer?
2.  **Creativity & Originality:** Was the idea novel and imaginative?
3.  **Elaboration & Richness:** How detailed and descriptive was the response? Did they use rich language, metaphors, or sensory details?

Based on this, generate a full analysis:
- **riskScore:**
    - 0-30 (Low Risk): Highly creative, abstract, and detailed response. Shows strong conceptual thinking.
    - 31-60 (Medium Risk): Some imagination, but the response is simple, slightly literal, or lacks detail. (e.g., for "If your brain was a city...", a response like "The roads would be busy.").
    - 61-100 (High Risk): Very literal, concrete, or simple response (e.g., "I don't know," or "That's a weird question."). Indicates difficulty with abstract thought.
- **observations:** Detail your findings on abstract thinking, creativity, and language richness.
- **strengthsAndWeaknesses:** List specific strengths (e.g., "Strong metaphorical thinking," "Rich vocabulary") and weaknesses (e.g., "Concrete interpretation," "Limited elaboration").
- **recommendation:** Provide 'Normal', 'Monitor', or 'Needs Clinical Referral' based on the risk score.
- **nextSteps:** For good results, suggest creative hobbies like painting or writing. For weaker results, suggest trying to find metaphors in daily life or practicing "what if" scenarios.`,
});

const analyzeCreativeResponseFlow = ai.defineFlow(
  {
    name: 'analyzeCreativeResponseFlow',
    inputSchema: CreativeResponseInputSchema,
    outputSchema: AnalysisResultSchema,
  },
  async (input) => {
    const { output } = await analyzeCreativeResponsePrompt(input);
    return output!;
  }
);

export async function analyzeCreativeResponse(input: CreativeResponseInput): Promise<AnalysisResult> {
    return analyzeCreativeResponseFlow(input);
}
