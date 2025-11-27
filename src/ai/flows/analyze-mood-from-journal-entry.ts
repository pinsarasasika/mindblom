'use server';
/**
 * @fileOverview Analyzes the mood, stress levels, and emotional tone of a journal entry.
 *
 * - analyzeMoodFromJournalEntry - A function that analyzes the mood from a journal entry.
 * - AnalyzeMoodInput - The input type for the analyzeMoodFromJournalEntry function.
 * - AnalyzeMoodOutput - The return type for the analyzeMoodFromJournalEntry function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMoodInputSchema = z.object({
  journalEntry: z
    .string()
    .describe('The journal entry to analyze.'),
});
export type AnalyzeMoodInput = z.infer<typeof AnalyzeMoodInputSchema>;

const AnalyzeMoodOutputSchema = z.object({
  mood: z.string().describe('The overall mood expressed in the journal entry.'),
  stressLevel: z.string().describe('The stress level expressed in the journal entry (e.g., low, medium, high).'),
  emotionalTone: z.string().describe('The emotional tone of the journal entry (e.g., positive, negative, neutral).'),
});
export type AnalyzeMoodOutput = z.infer<typeof AnalyzeMoodOutputSchema>;

export async function analyzeMoodFromJournalEntry(input: AnalyzeMoodInput): Promise<AnalyzeMoodOutput> {
  return analyzeMoodFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMoodPrompt',
  input: {schema: AnalyzeMoodInputSchema},
  output: {schema: AnalyzeMoodOutputSchema},
  prompt: `You are an AI trained to analyze the mood, stress level, and emotional tone of journal entries.

  Analyze the following journal entry and determine the mood, stress level, and emotional tone.

  Journal Entry: {{{journalEntry}}}

  Respond in a parseable JSON format.
  `,
});

const analyzeMoodFlow = ai.defineFlow(
  {
    name: 'analyzeMoodFlow',
    inputSchema: AnalyzeMoodInputSchema,
    outputSchema: AnalyzeMoodOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
