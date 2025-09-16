'use server';

/**
 * @fileOverview AI-powered study assistant for generating flashcards and study schedules.
 *
 * - studyAssistant - A function that generates flashcards and study schedules based on the input topic.
 * - StudyAssistantInput - The input type for the studyAssistant function.
 * - StudyAssistantOutput - The return type for the studyAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StudyAssistantInputSchema = z.object({
  topic: z.string().describe('The topic for which to generate flashcards and a study schedule.'),
});
export type StudyAssistantInput = z.infer<typeof StudyAssistantInputSchema>;

const StudyAssistantOutputSchema = z.object({
  flashcards: z.string().describe('Generated flashcards for the topic.'),
  studySchedule: z.string().describe('A suggested study schedule for the topic.'),
});
export type StudyAssistantOutput = z.infer<typeof StudyAssistantOutputSchema>;

export async function studyAssistant(input: StudyAssistantInput): Promise<StudyAssistantOutput> {
  return studyAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'studyAssistantPrompt',
  input: {schema: StudyAssistantInputSchema},
  output: {schema: StudyAssistantOutputSchema},
  prompt: `You are an AI study assistant. Generate flashcards and a study schedule for the given topic.

Topic: {{{topic}}}

Flashcards:
{{flashcards}}

Study Schedule:
{{studySchedule}}`,
});

const studyAssistantFlow = ai.defineFlow(
  {
    name: 'studyAssistantFlow',
    inputSchema: StudyAssistantInputSchema,
    outputSchema: StudyAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt({
      ...input,
      flashcards: '', // Initial empty value for flashcards
      studySchedule: '', // Initial empty value for study schedule
    });
    return output!;
  }
);
