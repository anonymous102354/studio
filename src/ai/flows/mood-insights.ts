// src/ai/flows/mood-insights.ts
'use server';

/**
 * @fileOverview AI-powered mood insights flow.
 *
 * This file defines a Genkit flow that analyzes user mood data to provide insights and reflections on emotional trends.
 * It exports:
 * - `getMoodInsights` - A function to trigger the mood analysis flow.
 * - `MoodInsightsInput` - The input type for the getMoodInsights function.
 * - `MoodInsightsOutput` - The return type for the getMoodInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MoodInsightsInputSchema = z.object({
  moodData: z.string().describe('A string containing the user\u2019s historical mood data. Each entry should contain a date and mood description.'),
});

export type MoodInsightsInput = z.infer<typeof MoodInsightsInputSchema>;

const MoodInsightsOutputSchema = z.object({
  insights: z.string().describe('AI-generated insights and reflections on the user\u2019s emotional trends, based on the provided mood data.'),
});

export type MoodInsightsOutput = z.infer<typeof MoodInsightsOutputSchema>;

export async function getMoodInsights(input: MoodInsightsInput): Promise<MoodInsightsOutput> {
  return moodInsightsFlow(input);
}

const moodInsightsPrompt = ai.definePrompt({
  name: 'moodInsightsPrompt',
  input: {schema: MoodInsightsInputSchema},
  output: {schema: MoodInsightsOutputSchema},
  prompt: `You are an AI assistant designed to analyze user mood data and provide personalized insights and reflections.

  Analyze the following mood data and identify any patterns, trends, or significant emotional shifts. Provide constructive feedback and suggest strategies for improving overall well-being.

  Mood Data:
  {{moodData}}

  Insights: `,
});

const moodInsightsFlow = ai.defineFlow(
  {
    name: 'moodInsightsFlow',
    inputSchema: MoodInsightsInputSchema,
    outputSchema: MoodInsightsOutputSchema,
  },
  async input => {
    const {output} = await moodInsightsPrompt(input);
    return output!;
  }
);
