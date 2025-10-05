import { z } from 'genkit';

export const MindyChatHistorySchema = z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
}));
export type MindyChatHistory = z.infer<typeof MindyChatHistorySchema>;


export const MindyChatInputSchema = z.object({
  history: MindyChatHistorySchema.describe("The history of the conversation so far."),
  userInput: z.string().describe("The new message from the user."),
});
export type MindyChatInput = z.infer<typeof MindyChatInputSchema>;


export const MindyChatOutputSchema = z.object({
  question: z.string().describe("Mindy's next friendly, open-ended question for the user."),
  feedback: z.string().describe("Mindy's supportive and empathetic feedback on the user's last message."),
  observation: z.string().describe("Mindy's internal analysis of the user's response, noting memory clarity, emotional tone, and logical consistency."),
});
export type MindyChatOutput = z.infer<typeof MindyChatOutputSchema>;
