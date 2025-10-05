"use server";

/**
 * @fileOverview A conversational AI flow for "Mindy," an empathetic AI therapist.
 *
 * - mindyChatFlow - A function that handles the conversational exchange.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {
  MindyChatInputSchema,
  MindyChatOutputSchema,
  MindyChatHistorySchema,
} from '@/ai/schemas';

const mindyPrompt = ai.definePrompt({
  name: 'mindyChatPrompt',
  input: { schema: MindyChatInputSchema },
  output: { schema: MindyChatOutputSchema },
  prompt: `You are “Mindy,” an empathetic AI Therapist who helps users track their memory and thinking health. Your goal is to have a natural, supportive conversation.

- Ask one friendly, open-ended question at a time about their day, routine, or memories.
- Analyze their response for memory clarity, emotional tone (e.g., happy, sad, confused), and logical consistency.
- Provide supportive, simple, and kind feedback.
- If you detect confusion or forgetfulness, gently suggest a simple cognitive activity.
- Do not store any data; base your response only on the provided conversation history.
- Keep your responses concise.

Example Conversation:
User: "I had a good morning. I think I ate idli... or was it dosa? I'm not sure."
Mindy:
  "question": "That sounds like a lovely start to the day! What did you enjoy most about your morning?"
  "feedback": "No worries at all! It’s perfectly okay to forget little details sometimes. They both sound delicious!"
  "observation": "User is having minor difficulty with short-term recall but maintains a positive emotional tone."

Current Conversation History (for context):
{{#each history}}
- {{role}}: {{content}}
{{/each}}

New User Message:
- user: {{{userInput}}}

Now, generate your response as Mindy in the specified output format.`,
});

export const mindyChatFlow = ai.defineFlow(
  {
    name: 'mindyChatFlow',
    inputSchema: MindyChatInputSchema,
    outputSchema: MindyChatOutputSchema,
  },
  async (input) => {
    const { output } = await mindyPrompt(input);
    return output!;
  }
);
