'use server';
/**
 * @fileOverview An AI flow to generate practice questions from a given text.
 *
 * - generateQuestions - A function that creates a set of questions and answers from the provided content.
 * - GenerateQuestionsInput - The input type for the generateQuestions function.
 * - GenerateQuestionsOutput - The return type for the generateQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QuestionAnswerSchema = z.object({
    id: z.string().describe("A unique identifier for the question."),
    question: z.string().describe("The generated practice question."),
    answer: z.string().describe("The detailed answer to the question."),
});

const GenerateQuestionsInputSchema = z.object({
  content: z.string().describe('The text content from which to generate questions.'),
  count: z.number().optional().default(5).describe('The desired number of questions to generate.'),
});
export type GenerateQuestionsInput = z.infer<typeof GenerateQuestionsInputSchema>;

const GenerateQuestionsOutputSchema = z.object({
  questions: z.array(QuestionAnswerSchema).describe('An array of generated questions and answers.'),
});
export type GenerateQuestionsOutput = z.infer<typeof GenerateQuestionsOutputSchema>;

export async function generateQuestions(input: GenerateQuestionsInput): Promise<GenerateQuestionsOutput> {
  return generateQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuestionsPrompt',
  input: {schema: GenerateQuestionsInputSchema},
  output: {schema: GenerateQuestionsOutputSchema},
  prompt: `You are an expert educator. Your task is to create a set of {{{count}}} practice questions based on the content provided below. For each question, provide a clear, detailed answer.

Content:
{{{content}}}
`,
});

const generateQuestionsFlow = ai.defineFlow(
  {
    name: 'generateQuestionsFlow',
    inputSchema: GenerateQuestionsInputSchema,
    outputSchema: GenerateQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
