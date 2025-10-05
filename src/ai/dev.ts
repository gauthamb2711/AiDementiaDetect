import { config } from 'dotenv';
config();

import '@/ai/flows/generate-cognitive-observations.ts';
import '@/ai/flows/generate-clinical-recommendation.ts';
import '@/ai/flows/analyze-user-input-for-dementia-signs.ts';
import '@/ai/flows/generate-dementia-risk-score.ts';
import '@/ai/flows/speech-to-text.ts';
import '@/ai/flows/analyze-clock-drawing.ts';
import '@/ai/flows/analyze-voice-biometrics.ts';
import '@/ai/flows/mindy-chat-flow.ts';
import '@/ai/flows/analyze-story-completion.ts';
import '@/ai/flows/focus-pulse.ts';
import '@/ai/flows/reverse-recall-challenge.ts';
import '@/ai/flows/imaginary-sound-recall.ts';
import '@/ai/flows/creative-thinking-spark.ts';
import '@/ai/flows/reality-swap-check.ts';
import '@/ai/flows/word-maze-challenge.ts';
