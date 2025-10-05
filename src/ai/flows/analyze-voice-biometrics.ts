"use server";

/**
 * @fileOverview Analyzes a user's voice for biomarkers related to cognitive health.
 *
 * - analyzeVoiceBiometrics - A function that analyzes voice biomarkers.
 * - AnalyzeVoiceBiometricsInput - The input type for the analyzeVoiceBiometrics function.
 * - AnalyzeVoiceBiometricsOutput - The return type for the analyzeVoiceBiometrics function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeVoiceBiometricsInputSchema = z.object({
  audioRecording: z.string().describe(
    "A user's voice recording, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});
export type AnalyzeVoiceBiometricsInput = z.infer<typeof AnalyzeVoiceBiometricsInputSchema>;

const AnalyzeVoiceBiometricsOutputSchema = z.object({
  pitchAnalysis: z.string().describe('Observations on the pitch variability and melodic quality of the voice.'),
  jitterAndShimmerAnalysis: z.string().describe('Analysis of frequency (jitter) and amplitude (shimmer) variations, which can indicate vocal stability.'),
  speechRateAndPauses: z.string().describe('Observations on the rate of speech, and the frequency and duration of pauses.'),
  vocalHealthSummary: z.string().describe('A summary of the vocal health based on the combined biomarkers.'),
});
export type AnalyzeVoiceBiometricsOutput = z.infer<typeof AnalyzeVoiceBiometricsOutputSchema>;

export async function analyzeVoiceBiometrics(input: AnalyzeVoiceBiometricsInput): Promise<AnalyzeVoiceBiometricsOutput> {
  return analyzeVoiceBiometricsFlow(input);
}

const analyzeVoiceBiometricsPrompt = ai.definePrompt({
  name: 'analyzeVoiceBiometricsPrompt',
  input: { schema: AnalyzeVoiceBiometricsInputSchema },
  output: { schema: AnalyzeVoiceBiometricsOutputSchema },
  prompt: `You are a specialist in neurolinguistics and speech-based biomarker analysis for cognitive health.

Analyze the following voice recording:
{{media url=audioRecording}}

Your task is to provide a simulated analysis of its acoustic properties as they relate to potential neurological changes. While you cannot measure them directly, I want you to infer the characteristics based on the patterns you can discern from the audio.

Generate a report with the following structure:
- **pitchAnalysis:** Comment on the melodic quality of the voice. Is it monotonous or does it have a normal range of intonation? A flattened pitch is a key indicator.
- **jitterAndShimmerAnalysis:** Describe the perceived vocal stability. Does the voice sound rough, hoarse, or strained? This can be interpreted as high jitter (frequency variation) and shimmer (amplitude variation). A clear, stable voice would be low.
- **speechRateAndPauses:** Analyze the pace and rhythm. Is the speech rate unusually slow or fast? Are there frequent or long pauses that seem inappropriate for the context? This relates to cognitive processing speed.
- **vocalHealthSummary:** Provide a brief, conclusive summary of the vocal health markers observed and what they might suggest in the context of a cognitive assessment. Frame this carefully as an observation, not a diagnosis. For example: "The vocal patterns suggest a high degree of stability and normal prosody," or "The observed vocal strain and monotonous pitch may warrant further attention in a clinical context."`,
});

const analyzeVoiceBiometricsFlow = ai.defineFlow(
  {
    name: 'analyzeVoiceBiometricsFlow',
    inputSchema: AnalyzeVoiceBiometricsInputSchema,
    outputSchema: AnalyzeVoiceBiometricsOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeVoiceBiometricsPrompt(input);
    return output!;
  }
);
