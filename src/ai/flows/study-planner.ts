// src/ai/flows/study-planner.ts
'use server';
/**
 * @fileOverview An AI-powered study planner that breaks down a syllabus into actionable tasks.
 *
 * - studyPlanner - A function that handles the study planning process.
 * - StudyPlannerInput - The input type for the studyPlanner function.
 * - StudyPlannerOutput - The return type for the studyPlanner function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StudyPlannerInputSchema = z.object({
  syllabus: z
    .string()
    .describe(
      'The syllabus content provided by the user. This can be a simple list of topics or a more detailed document.'
    ),
});
export type StudyPlannerInput = z.infer<typeof StudyPlannerInputSchema>;

const TaskSchema = z.object({
    id: z.string().describe("A unique identifier for the task, e.g., 'task-1'."),
    title: z.string().describe('A concise and clear title for the study task.'),
    subject: z.string().describe('The subject or topic category this task belongs to. Should be derived from the syllabus structure.'),
    priority: z.enum(['High', 'Medium', 'Low']).describe('The priority of the task. Determine this based on the perceived importance or complexity of the topic.'),
    dueDate: z.string().describe('A suggested due date for the task in YYYY-MM-DD format, distributed logically over a one-month period from today.'),
    completed: z.boolean().describe('The completion status of the task. This should always be `false` initially.'),
    estimatedTime: z.number().describe('The estimated time in minutes required to complete the task.'),
});

const StudyPlannerOutputSchema = z.object({
  tasks: z.array(TaskSchema).describe('An array of actionable study tasks generated from the syllabus, broken down into subjects, topics, and subtopics.'),
});
export type StudyPlannerOutput = z.infer<typeof StudyPlannerOutputSchema>;

export async function studyPlanner(input: StudyPlannerInput): Promise<StudyPlannerOutput> {
  return studyPlannerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'studyPlannerPrompt',
  input: {schema: StudyPlannerInputSchema},
  output: {schema: StudyPlannerOutputSchema},
  prompt: `You are an expert academic advisor and study planner. Your role is to take a given syllabus or list of topics and break it down into a structured, actionable study plan.

Analyze the provided syllabus content below. Based on the topics, create a list of specific, manageable study tasks. Create a structured tree of Subject -> Topic -> Subtopic.

For each task, you must:
1.  **Generate a clear, concise title.** For example, instead of "Chapter 1," use "Read Chapter 1: Introduction to Algebra."
2.  **Assign a relevant subject/category.** This should be a high-level topic from the syllabus (e.g., "Algebra," "History of Rome," "Cell Biology").
3.  **Determine a priority (High, Medium, Low).** Base this on the topic's foundational nature or complexity. Core concepts should be 'High' priority.
4.  **Set a realistic due date.** Distribute the tasks logically over the next 30 days from today's date, which is ${new Date().toISOString().split('T')[0]}. Ensure dates are in YYYY-MM-DD format.
5.  **Set the initial 'completed' status to \`false\`** for all tasks.
6.  **Provide an estimated study time in minutes** for each task.

Return the response as a JSON object containing an array of these tasks.

Syllabus Content:
{{{syllabus}}}
`,
});

const studyPlannerFlow = ai.defineFlow(
  {
    name: 'studyPlannerFlow',
    inputSchema: StudyPlannerInputSchema,
    outputSchema: StudyPlannerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
