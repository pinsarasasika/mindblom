
'use server';

import { analyzeMoodFromJournalEntry } from '@/ai/flows/analyze-mood-from-journal-entry';
import { continueAIChat } from '@/ai/flows/continue-ai-chat';
import { getPersonalizedWellnessTips } from '@/ai/flows/get-personalized-wellness-tips';
import { startAIChatFromJournalEntry } from '@/ai/flows/start-ai-chat-from-journal-entry';
import { z } from 'zod';

const journalSchema = z.string().min(10, 'Journal entry must be at least 10 characters long.');

export async function analyzeJournalEntryAction(entry: string) {
  try {
    journalSchema.parse(entry);
    return await analyzeMoodFromJournalEntry({ journalEntry: entry });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return { error: e.errors[0].message };
    }
    return { error: 'Failed to analyze entry. Please try again.' };
  }
}

export async function startAiChatAction(entry: string) {
  try {
    journalSchema.parse(entry);
    return await startAIChatFromJournalEntry({ journalEntry: entry });
  } catch (e) {
     if (e instanceof z.ZodError) {
      return { error: e.errors[0].message };
    }
    return { error: 'Failed to start chat. Please try again.' };
  }
}

export async function continueAIChatAction(history: any[], newMessage: string) {
    try {
        // Basic validation
        z.array(z.object({
            role: z.enum(['user', 'model']),
            content: z.string(),
        })).parse(history);
        z.string().min(1).parse(newMessage);

        return await continueAIChat({ history, newMessage });

    } catch (e) {
        if (e instanceof z.ZodError) {
            return { error: 'Invalid chat input.' };
        }
        return { error: 'Failed to get AI response. Please try again.' };
    }
}

export async function getWellnessTipsAction(entry: string, mood: string) {
  try {
    journalSchema.parse(entry);
    z.string().min(1).parse(mood);
    return await getPersonalizedWellnessTips({ journalEntry: entry, mood: mood });
  } catch (e) {
     if (e instanceof z.ZodError) {
      return { error: 'Invalid input for wellness tips.' };
    }
    return { error: 'Failed to get tips. Please try again.' };
  }
}
