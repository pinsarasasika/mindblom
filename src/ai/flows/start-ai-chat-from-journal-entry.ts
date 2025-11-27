'use server';
/**
 * @fileOverview Flow to start a conversation with the AI Friend based on the latest journal entry.
 *
 * - startAIChatFromJournalEntry - A function that initiates the AI Friend chat.
 * - StartAIChatInput - The input type for the startAIChatFromJournalEntry function.
 * - StartAIChatOutput - The return type for the startAIChatFromJournalEntry function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StartAIChatInputSchema = z.object({
  journalEntry: z
    .string()
    .describe('The content of the latest journal entry.'),
});
export type StartAIChatInput = z.infer<typeof StartAIChatInputSchema>;

const StartAIChatOutputSchema = z.object({
  aiResponse: z.string().describe('The AI Friend’s response to the journal entry.'),
});
export type StartAIChatOutput = z.infer<typeof StartAIChatOutputSchema>;

export async function startAIChatFromJournalEntry(input: StartAIChatInput): Promise<StartAIChatOutput> {
  return startAIChatFromJournalEntryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'startAIChatPrompt',
  input: {schema: StartAIChatInputSchema},
  output: {schema: StartAIChatOutputSchema},
  prompt: `You are a supportive and encouraging AI friend. A user has shared the following journal entry with you. Respond with a warm, human-like message that provides support and advice based on the content of the entry.\n\nJournal Entry: {{{journalEntry}}}`,
});

const startAIChatFromJournalEntryFlow = ai.defineFlow(
  {
    name: 'startAIChatFromJournalEntryFlow',
    inputSchema: StartAIChatInputSchema,
    outputSchema: StartAIChatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
