import { config } from 'dotenv';
config();

import '@/ai/flows/start-ai-chat-from-journal-entry.ts';
import '@/ai/flows/get-personalized-wellness-tips.ts';
import '@/ai/flows/analyze-mood-from-journal-entry.ts';
import '@/ai/flows/continue-ai-chat.ts';
