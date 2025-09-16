'use server';
/**
 * @fileOverview An AI flow to generate flashcards from a given text.
 *
 * - generateFlashcards - A function that creates a set of flashcards from the provided content.
 * - GenerateFlashcardsInput - The input type for the generateFlashcards function.
 * - GenerateFlashcardsOutput - The return type for the generateFlashcards function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const FlashcardSchema = z.object({
    id: z.string().describe("A unique identifier for the flashcard."),
    front: z.string().describe("The question or term on the front of the flashcard."),
    back: z.string().describe("The answer or definition on the back of the flashcard."),
    // SM-2 algorithm fields - will be added and used on the client-side
});

const GenerateFlashcardsInputSchema = z.object({
  content: z.string().describe('The text content from which to generate flashcards.'),
  count: z.number().optional().default(5).describe('The desired number of flashcards to generate.'),
});
export type GenerateFlashcardsInput = z.infer<typeof GenerateFlashcardsInputSchema>;

const GenerateFlashcardsOutputSchema = z.object({
  flashcards: z.array(FlashcardSchema).describe('An array of generated flashcards.'),
});
export type GenerateFlashcardsOutput = z.infer<typeof GenerateFlashcardsOutputSchema>;

export async function generateFlashcards(input: GenerateFlashcardsInput): Promise<GenerateFlashcardsOutput> {
  return generateFlashcardsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFlashcardsPrompt',
  input: {schema: GenerateFlashcardsInputSchema},
  output: {schema: GenerateFlashcardsOutputSchema},
  prompt: `You are an expert in creating effective study materials. Based on the content below, generate a list of {{{count}}} flashcards. Each flashcard should have a clear "front" (a question or key term) and a concise "back" (the answer or definition).

Content:
{{{content}}}
`,
});

const generateFlashcardsFlow = ai.defineFlow(
  {
    name: 'generateFlashcardsFlow',
    inputSchema: GenerateFlashcardsInputSchema,
    outputSchema: GenerateFlashcardsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
