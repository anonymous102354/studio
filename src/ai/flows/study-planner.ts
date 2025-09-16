// src/ai/flows/study-planner.ts
'use server';
/**
 * @fileOverview An AI-powered study planner that breaks down a syllabus into a structured, hierarchical plan.
 *
 * - studyPlanner - A function that handles the study planning process.
 * - StudyPlannerInput - The input type for the studyPlanner function.
 * - StudyPlannerOutput - The return type for the studyPlanner function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const fetchUrlContent = ai.defineTool(
  {
    name: 'fetchUrlContent',
    description: 'Fetches the text content from a given URL. Use this tool if a URL is provided instead of syllabus text.',
    inputSchema: z.object({
      url: z.string().url().describe('The URL to fetch content from.'),
    }),
    outputSchema: z.string(),
  },
  async ({url}) => {
    try {
      // Dynamically import node-fetch
      const fetch = (await import('node-fetch')).default;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.statusText}`);
      }
      // This is a simplified text extraction. For production, a more robust
      // library like Cheerio would be needed to parse HTML.
      const text = await response.text();
      return text.replace(/<[^>]*>/g, ' ').replace(/\s\s+/g, ' ').trim();
    } catch (error) {
      console.error("Error fetching URL content:", error);
      return "Failed to retrieve content from the URL.";
    }
  }
);


const StudyPlannerInputSchema = z.object({
  syllabus: z
    .string()
    .optional()
    .describe(
      'The syllabus content provided by the user. This can be a simple list of topics or a more detailed document.'
    ),
  sourceUrl: z.string().url().optional().describe('A URL to an article or page to use as the syllabus content.'),
  examDate: z.string().optional().describe('The final exam date in YYYY-MM-DD format. If provided, all tasks should be scheduled before this date.'),
  dailyStudyTime: z.number().optional().describe('The number of minutes the user can study per day. This should be used to distribute tasks realistically.'),
  prioritySubjects: z.string().optional().describe('A comma-separated list of subjects that the user wants to prioritize.'),
  pacing: z.enum(['light', 'moderate', 'aggressive']).optional().describe('The desired pacing for the study plan. "light" adds more buffer, "aggressive" packs more in.'),
});
export type StudyPlannerInput = z.infer<typeof StudyPlannerInputSchema>;

const SubtopicSchema = z.object({
  id: z.string().describe("A unique identifier for the subtopic, e.g., 'sub-1.1.1'."),
  title: z.string().describe('A concise and clear title for the study subtopic.'),
  estimatedTime: z.number().describe('The estimated time in minutes required to complete this subtopic.'),
  priority: z.enum(['High', 'Medium', 'Low']).describe('The priority of the subtopic.'),
  dueDate: z.string().describe('A suggested due date for the subtopic in YYYY-MM-DD format.'),
  completed: z.boolean().describe('The completion status. This should always be `false` initially.'),
});

const TopicSchema = z.object({
  id: z.string().describe("A unique identifier for the topic, e.g., 'topic-1.1'."),
  title: z.string().describe('A concise and clear title for the study topic.'),
  subtopics: z.array(SubtopicSchema).describe('An array of subtopics that fall under this topic.'),
});

const SubjectSchema = z.object({
    id: z.string().describe("A unique identifier for the subject, e.g., 'subj-1'."),
    title: z.string().describe('The high-level subject or category derived from the syllabus.'),
    topics: z.array(TopicSchema).describe('An array of topics that fall under this subject.'),
});

const StudyPlannerOutputSchema = z.object({
  subjects: z.array(SubjectSchema).describe('An array of subjects, each containing topics and subtopics, representing the structured study plan.'),
});
export type StudyPlannerOutput = z.infer<typeof StudyPlannerOutputSchema>;

export async function studyPlanner(input: StudyPlannerInput): Promise<StudyPlannerOutput> {
  return studyPlannerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'studyPlannerPrompt',
  input: {schema: StudyPlannerInputSchema},
  output: {schema: StudyPlannerOutputSchema},
  tools: [fetchUrlContent],
  prompt: `You are an expert academic advisor. Your role is to take syllabus content (either from text or a URL) and user preferences to create a structured study plan.

If a URL is provided in 'sourceUrl', use the 'fetchUrlContent' tool to get the syllabus content. Otherwise, use the 'syllabus' text.

**User Preferences:**
*   Today's Date: ${new Date().toISOString().split('T')[0]}
*   Target Exam Date: {{{examDate | "Not specified. Plan for the next 30 days."}}}
*   Available Daily Study Time: {{{dailyStudyTime | "Not specified"}}} minutes.
*   Priority Subjects: {{{prioritySubjects | "None"}}}
*   Pacing: {{{pacing | "moderate"}}}. 'light' pacing should leave buffer days, 'aggressive' should schedule more per day, and 'moderate' is a balanced approach.

**Your Task:**
1.  **Identify High-Level Subjects:** Group the syllabus content into broad subjects (e.g., "Algebra," "World History").
2.  **Break Down into Topics:** For each subject, identify the main topics (e.g., "Linear Equations," "The Roman Empire").
3.  **Decompose into Subtopics:** For each topic, create specific, actionable subtopic tasks (e.g., "Solving for x," "The Punic Wars").
4.  **For each Subtopic, you must:**
    *   **Estimate Study Time:** Provide an estimated time in minutes required to complete it.
    *   **Assign Priority (High, Medium, Low):** Use 'High' for priority subjects specified by the user, otherwise base it on the subtopic's foundational importance.
    *   **Set a Due Date (YYYY-MM-DD):** Logically distribute due dates between today and the exam date. The total time for subtopics on any given day should align with the user's daily study time and selected pacing.
    *   **Set 'completed' to \`false\`**.

Return the response as a JSON object containing an array of subjects, which in turn contain arrays of topics and subtopics.

**Syllabus Content (use if 'sourceUrl' is not provided):**
{{{syllabus}}}
`,
});

// A function to flatten the structured plan into a list of tasks for the UI
function flattenPlan(plan: StudyPlannerOutput): { tasks: any[] } {
  const tasks: any[] = [];
  plan.subjects.forEach(subject => {
    subject.topics.forEach(topic => {
      topic.subtopics.forEach(subtopic => {
        tasks.push({
          ...subtopic,
          subject: subject.title,
          topic: topic.title,
          title: subtopic.title,
        });
      });
    });
  });
  return { tasks };
}


const studyPlannerFlow = ai.defineFlow(
  {
    name: 'studyPlannerFlow',
    inputSchema: StudyPlannerInputSchema,
    // The flow's public output will be the flattened list of tasks.
    // The structured plan is an internal detail of the prompt.
    outputSchema: z.object({
        tasks: z.array(z.any())
    }),
  },
  async input => {
    // The prompt returns a structured plan.
    const {output: structuredPlan} = await prompt(input);
    if (!structuredPlan) {
        return {tasks: []}
    }
    // We flatten the plan for easier consumption by the current UI.
    return flattenPlan(structuredPlan);
  }
);
