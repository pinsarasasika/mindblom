'use server';
/**
 * @fileOverview Flow to continue a conversation with the AI Friend.
 *
 * - continueAIChat - A function that continues the AI Friend chat.
 * - ContinueAIChatInput - The input type for the continueAIChat function.
 * - ContinueAIChatOutput - The return type for the continueAIChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
});

const ContinueAIChatInputSchema = z.object({
  history: z.array(MessageSchema).describe("The past conversation history."),
  newMessage: z.string().describe('The new message from the user.'),
});
export type ContinueAIChatInput = z.infer<typeof ContinueAIChatInputSchema>;

const ContinueAIChatOutputSchema = z.object({
  aiResponse: z.string().describe('The AI Friend’s response to the new message.'),
});
export type ContinueAIChatOutput = z.infer<typeof ContinueAIChatOutputSchema>;

export async function continueAIChat(input: ContinueAIChatInput): Promise<ContinueAIChatOutput> {
  return continueAIChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'continueAIChatPrompt',
  input: {schema: ContinueAIChatInputSchema},
  output: {schema: ContinueAIChatOutputSchema},
  prompt: `You are a supportive and encouraging AI friend. Continue the conversation in a warm, human-like manner. Your goal is to provide support and helpful advice based on the ongoing chat.

{{#each history}}
{{role}}: {{{content}}}
{{/each}}
user: {{{newMessage}}}
model: `,
});

const continueAIChatFlow = ai.defineFlow(
  {
    name: 'continueAIChatFlow',
    inputSchema: ContinueAIChatInputSchema,
    outputSchema: ContinueAIChatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
