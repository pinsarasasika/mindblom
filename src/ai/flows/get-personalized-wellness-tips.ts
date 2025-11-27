'use server';

/**
 * @fileOverview A flow to provide personalized mental wellness tips based on user mood and journal entries.
 *
 * - getPersonalizedWellnessTips - A function that returns personalized mental wellness tips.
 * - GetPersonalizedWellnessTipsInput - The input type for the getPersonalizedWellnessTips function.
 * - GetPersonalizedWellnessTipsOutput - The return type for the getPersonalizedWellnessTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetPersonalizedWellnessTipsInputSchema = z.object({
  mood: z.string().describe('The current mood of the user.'),
  journalEntry: z.string().describe('The user\u2019s recent journal entry.'),
});
export type GetPersonalizedWellnessTipsInput = z.infer<
  typeof GetPersonalizedWellnessTipsInputSchema
>;

const GetPersonalizedWellnessTipsOutputSchema = z.object({
  tips: z
    .string()
    .describe(
      'A list of personalized mental wellness tips based on the user\u2019s mood and journal entry.'
    ),
});
export type GetPersonalizedWellnessTipsOutput = z.infer<
  typeof GetPersonalizedWellnessTipsOutputSchema
>;

export async function getPersonalizedWellnessTips(
  input: GetPersonalizedWellnessTipsInput
): Promise<GetPersonalizedWellnessTipsOutput> {
  return getPersonalizedWellnessTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getPersonalizedWellnessTipsPrompt',
  input: {schema: GetPersonalizedWellnessTipsInputSchema},
  output: {schema: GetPersonalizedWellnessTipsOutputSchema},
  prompt: `Based on the user's current mood: {{{mood}}}, and their recent journal entry: {{{journalEntry}}}, provide a list of personalized mental wellness tips to improve their mental health and well-being.`,
});

const getPersonalizedWellnessTipsFlow = ai.defineFlow(
  {
    name: 'getPersonalizedWellnessTipsFlow',
    inputSchema: GetPersonalizedWellnessTipsInputSchema,
    outputSchema: GetPersonalizedWellnessTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
