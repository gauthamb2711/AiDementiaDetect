"use server";

/**
 * @fileOverview Analyzes a user's clock drawing for signs of cognitive impairment.
 *
 * - analyzeClockDrawing - A function that analyzes the clock drawing.
 * - AnalyzeClockDrawingInput - The input type for the analyzeClockDrawing function.
 * - AnalyzeClockDrawingOutput - The return type for the analyzeClockDrawing function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeClockDrawingInputSchema = z.object({
  clockDrawing: z.string().describe(
    "A user's drawing of a clock, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
  timeToDraw: z.string().describe("The time the user was asked to draw on the clock (e.g., '10 past 11')."),
});
export type AnalyzeClockDrawingInput = z.infer<typeof AnalyzeClockDrawingInputSchema>;

// This schema is compatible with the main AnalysisResult type
const AnalyzeClockDrawingOutputSchema = z.object({
  riskScore: z.number().describe('A risk score (0-100) indicating the likelihood of cognitive impairment based on the clock drawing.'),
  observations: z.string().describe('Plain language observations about the clock drawing, focusing on visuospatial and executive function.'),
  recommendation: z.string().describe("A summary recommendation based on the risk score, which will be one of 'Normal', 'Monitor', or 'Needs Clinical Referral'."),
  strengthsAndWeaknesses: z.object({
    strengths: z.array(z.string()).describe('A list of cognitive areas where the drawing showed strong performance (e.g., "Number Sequencing", "Symmetry").'),
    weaknesses: z.array(z.string()).describe('A list of cognitive areas where the drawing showed potential issues (e.g., "Incorrect Hand Placement", "Missing Numbers").'),
  }).describe('A breakdown of cognitive strengths and weaknesses observed in the drawing.'),
  nextSteps: z.array(z.string()).describe('A list of actionable next steps or tips for the user based on the drawing analysis.'),
});
export type AnalyzeClockDrawingOutput = z.infer<typeof AnalyzeClockDrawingOutputSchema>;

export async function analyzeClockDrawing(input: AnalyzeClockDrawingInput): Promise<AnalyzeClockDrawingOutput> {
  return analyzeClockDrawingFlow(input);
}

const analyzeClockDrawingPrompt = ai.definePrompt({
  name: 'analyzeClockDrawingPrompt',
  input: { schema: AnalyzeClockDrawingInputSchema },
  output: { schema: AnalyzeClockDrawingOutputSchema },
  prompt: `You are an expert neuropsychologist specializing in the interpretation of the Clock Drawing Test for cognitive screening.

The user was asked to "draw a clock showing the time '{{{timeToDraw}}}', including all the numbers."

Analyze the following clock drawing:
{{media url=clockDrawing}}

Evaluate the drawing based on these criteria:
1.  **Clock Contour:** Is it a reasonable circle? (Score 1 point if yes)
2.  **Numbers:** Are all 12 numbers present? Are they in the correct order and placed in approximately the correct locations (e.g., 12, 3, 6, 9 in correct quadrants)? (Score 1 point for all numbers, 1 point for correct placement)
3.  **Hands:** Are there two distinct hands (hour and minute)? Do they join at the center? (Score 1 point if yes)
4.  **Time Setting:** Is the time set to '{{{timeToDraw}}}'? This is the most important factor. (Score 1 point if correct)

Based on the scoring (0-5), generate a risk score and analysis:
- **5 points (Low Risk / 0-20 score):** Excellent performance. Correct contour, numbers, hands, and time.
- **4 points (Low-Medium Risk / 21-40 score):** Minor, non-conceptual errors (e.g., slightly misplaced numbers but correct sequence, hands not perfectly centered).
- **3 points (Medium Risk / 41-60 score):** Significant errors in time setting or number placement (e.g., hour/minute hands reversed, numbers crowded in one half). This suggests difficulty with executive function.
- **2 points (Medium-High Risk / 61-80 score):** Major conceptual errors. Numbers may be missing or out of sequence. Time is incorrect. Difficulty representing the clock as a whole.
- **0-1 points (High Risk / 81-100 score):** The drawing is not recognizable as a clock or shows a profound inability to represent the requested time and structure.

Provide your analysis:
- **riskScore:** A numerical score from 0-100 based on the 5-point scale.
- **observations:** Detailed, plain-language observations of the drawing's visuospatial and executive function aspects. Mention specific errors like number spacing, hand length, or incorrect time setting.
- **strengthsAndWeaknesses:** Identify specific strengths (e.g., 'Correct Number Sequencing') and weaknesses (e.g., 'Perseveration on numbers', 'Incorrect Hand Placement').
- **recommendation:** Based on the risk score, provide a recommendation ('Normal', 'Monitor', or 'Needs Clinical Referral').
- **nextSteps:** Provide actionable advice. For high risk, strongly recommend seeing a doctor. For medium risk, suggest specific visuospatial exercises. For low risk, offer general brain health tips.`,
});

const analyzeClockDrawingFlow = ai.defineFlow(
  {
    name: 'analyzeClockDrawingFlow',
    inputSchema: AnalyzeClockDrawingInputSchema,
    outputSchema: AnalyzeClockDrawingOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeClockDrawingPrompt(input);
    return output!;
  }
);
