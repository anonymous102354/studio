





'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { studyPlanner } from '@/ai/flows/study-planner';
import { generateFlashcards } from '@/ai/flows/generate-flashcards';
import { summarizeNote } from '@/ai/flows/summarize-note';
import { generateQuestions } from '@/ai/flows/generate-questions';
import { explainConcept } from '@/ai/flows/explain-concept';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { BrainCircuit, Plus, Trash2, Upload, Clock, BookCopy, Layers, Link as LinkIcon, FileText, HelpCircle, Lightbulb, Calendar as CalendarIconLucide } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';


const manualTaskSchema = z.object({
  task: z.string().min(3, 'Task must be at least 3 characters long.'),
});

export const FlashcardSchema = z.object({
    id: z.string(),
    front: z.string(),
    back: z.string(),
});

export const QuestionAnswerSchema = z.object({
    id: z.string(),
    question: z.string(),
    answer: z.string(),
});

export type Resource = {
  id: string;
  url: string;
  title: string;
  type: 'youtube' | 'pdf' | 'web' | 'file';
}

export type Task = {
  id: string;
  title: string;
  subject: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  completed: boolean;
  estimatedTime?: number;
  resources?: Resource[];
};

export type Flashcard = z.infer<typeof FlashcardSchema>;
export type QuestionAnswer = z.infer<typeof QuestionAnswerSchema>;

// A function to flatten the structured plan from the AI into a list of tasks
function flattenPlan(plan: any): Task[] {
  const tasks: Task[] = [];
  plan.subjects.forEach((subject: any) => {
    subject.topics.forEach((topic: any) => {
      topic.subtopics.forEach((subtopic: any) => {
        tasks.push({
          ...subtopic,
          subject: subject.title,
          topic: topic.title,
          title: subtopic.title,
          id: `task-${Date.now()}-${Math.random()}`
        });
      });
    });
  });
  return tasks;
}


export default function StudyOSClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [questions, setQuestions] = useState<QuestionAnswer[]>([]);
  const [isPending, startTransition] = useTransition();
  const [isFlashcardPending, startFlashcardTransition] = useTransition();
  const [isSummaryPending, startSummaryTransition] = useTransition();
  const [isQuestionPending, startQuestionTransition] = useTransition();
  const [isExplanationPending, startExplanationTransition] = useTransition();
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [currentSummary, setCurrentSummary] = useState('');
  const [showExplanationDialog, setShowExplanationDialog] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [conceptToExplain, setConceptToExplain] = useState('');
  const { toast } = useToast();
  
  const [syllabusText, setSyllabusText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [examDate, setExamDate] = useState<Date | undefined>();
  const [dailyStudyTime, setDailyStudyTime] = useState<number>(60);
  const [prioritySubjects, setPrioritySubjects] = useState('');
  const [pacing, setPacing] = useState<'light' | 'moderate' | 'aggressive'>('moderate');


  const manualTaskForm = useForm<z.infer<typeof manualTaskSchema>>({
    resolver: zodResolver(manualTaskSchema),
    defaultValues: { task: '' },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          setSyllabusText(e.target?.result as string);
          setSourceUrl(''); // Clear URL if a file is uploaded
        };
        reader.readAsText(file);
      } else {
        toast({
          title: 'Unsupported File Type',
          description: `Reading from '${file.type}' is not yet supported. Please use a .txt file for now.`,
          variant: 'destructive',
        });
      }
    }
  };

  const generatePlan = () => {
    if (!syllabusText.trim() && !sourceUrl.trim()) {
        toast({
            title: 'No content provided',
            description: 'Please paste syllabus content, upload a file, or provide a URL.',
            variant: 'destructive',
        });
        return;
    }
    startTransition(async () => {
      try {
        const result = await studyPlanner({ 
            syllabus: syllabusText,
            sourceUrl: sourceUrl,
            examDate: examDate ? format(examDate, 'yyyy-MM-dd') : undefined,
            dailyStudyTime: dailyStudyTime,
            prioritySubjects: prioritySubjects,
            pacing: pacing,
        });
        const newTasks = flattenPlan(result);
        setTasks(prev => [...prev, ...newTasks]);
      } catch (error) {
        console.error('Error generating study plan:', error);
        toast({
          title: 'Error',
          description: 'Failed to generate study plan.',
          variant: 'destructive',
        });
      }
    });
  };

  const generateFlashcardsFromSyllabus = () => {
    if (!syllabusText.trim()) {
        toast({
            title: 'Syllabus is empty',
            description: 'Please add syllabus content to generate flashcards.',
            variant: 'destructive',
        });
        return;
    }
    startFlashcardTransition(async () => {
        try {
            const result = await generateFlashcards({ content: syllabusText, count: 10 });
            setFlashcards(prev => [...prev, ...result.flashcards]);
            toast({ title: 'Flashcards generated!', description: `${result.flashcards.length} cards were added to your deck.`});
        } catch (error) {
            console.error('Error generating flashcards:', error);
            toast({
                title: 'Error',
                description: 'Failed to generate flashcards.',
                variant: 'destructive',
            });
        }
    });
  }

  const generateQuestionsFromSyllabus = () => {
    if (!syllabusText.trim()) {
        toast({
            title: 'Syllabus is empty',
            description: 'Please add syllabus content to generate questions.',
            variant: 'destructive',
        });
        return;
    }
    startQuestionTransition(async () => {
        try {
            const result = await generateQuestions({ content: syllabusText, count: 5 });
            setQuestions(prev => [...prev, ...result.questions]);
            toast({ title: 'Practice questions generated!', description: `${result.questions.length} questions were added.`});
        } catch (error) {
            console.error('Error generating questions:', error);
            toast({
                title: 'Error',
                description: 'Failed to generate questions.',
                variant: 'destructive',
            });
        }
    });
  }

  const handleSummarize = () => {
    if (!syllabusText.trim()) {
      toast({
        title: 'Content is empty',
        description: 'There is no content to summarize.',
        variant: 'destructive',
      });
      return;
    }

    startSummaryTransition(async () => {
      try {
        const result = await summarizeNote({ noteContent: syllabusText });
        setCurrentSummary(result.summary);
        setShowSummaryDialog(true);
      } catch (error) {
        console.error('Error summarizing note:', error);
        toast({
          title: 'Error',
          description: 'Failed to get summary from the AI.',
          variant: 'destructive',
        });
      }
    });
  }
  
  const handleExplainConcept = () => {
    if (!conceptToExplain.trim()) {
      toast({
        title: 'Concept is empty',
        description: 'Please enter a concept to explain.',
        variant: 'destructive',
      });
      return;
    }
    setExplanation(''); // Clear previous explanation
    startExplanationTransition(async () => {
      try {
        const result = await explainConcept({ concept: conceptToExplain });
        setExplanation(result.explanation);
      } catch (error) {
        console.error('Error explaining concept:', error);
        toast({
          title: 'Error',
          description: 'Failed to get explanation from the AI.',
          variant: 'destructive',
        });
      }
    });
  };

  const onManualTaskSubmit = (values: z.infer<typeof manualTaskSchema>) => {
    const newTask: Task = {
      id: `manual-${Date.now()}`,
      title: values.task,
      subject: 'General',
      priority: 'Medium',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
      completed: false,
      estimatedTime: 60,
    };
    setTasks(prev => [newTask, ...prev]);
    manualTaskForm.reset();
  };

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };
  
  const deleteFlashcard = (id: string) => {
    setFlashcards(flashcards.filter(card => card.id !== id));
  }

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  }


  return (
    <>
    <Tabs defaultValue="planner" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="planner">Planner</TabsTrigger>
            <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
            <TabsTrigger value="questions">Practice Questions</TabsTrigger>
            <TabsTrigger value="modes">Study Modes</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="planner" className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>AI-Powered Syllabus Planner</CardTitle>
                    <CardDescription>Upload, paste, or link to your syllabus, set your preferences, and let AI break it down into manageable tasks.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-3 gap-4 items-start">
                      <div className="md:col-span-2 grid gap-2">
                        <Label htmlFor="source-url">Source URL</Label>
                         <div className="flex gap-2">
                          <div className="relative flex-grow">
                             <LinkIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                             <Input 
                                id="source-url"
                                placeholder="https://example.com/syllabus"
                                value={sourceUrl}
                                onChange={(e) => {
                                  setSourceUrl(e.target.value)
                                  if (e.target.value) setSyllabusText(''); // Clear text if URL is being typed
                                }}
                                className="pl-8"
                              />
                          </div>
                        </div>

                        <div className="relative my-2">
                          <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                              Or
                            </span>
                          </div>
                        </div>

                        <Label htmlFor="syllabus-text">Syllabus Content</Label>
                        <Textarea 
                          id="syllabus-text"
                          placeholder="Paste your syllabus here..."
                          value={syllabusText}
                          onChange={(e) => {
                             setSyllabusText(e.target.value)
                             if (e.target.value) setSourceUrl(''); // Clear URL if text is being typed
                          }}
                          className="h-24"
                        />
                         <Button variant="outline" asChild className="w-fit">
                            <label htmlFor="syllabus-upload" className="cursor-pointer">
                                <Upload className="mr-2 h-4 w-4" />
                                Upload File
                                <input id="syllabus-upload" type="file" className="sr-only" onChange={handleFileUpload} accept=".txt,.pdf,.docx" />
                            </label>
                        </Button>
                      </div>
                      <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="exam-date">Exam Date (Optional)</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                    "justify-start text-left font-normal",
                                    !examDate && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {examDate ? format(examDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                 <Calendar mode="single" selected={examDate} onSelect={setExamDate} initialFocus />
                                </PopoverContent>
                            </Popover>
                        </div>
                         <div className="grid gap-2">
                            <Label htmlFor="daily-time">Daily Study Time (minutes)</Label>
                            <Input id="daily-time" type="number" value={dailyStudyTime} onChange={(e) => setDailyStudyTime(Number(e.target.value))} />
                         </div>
                         <div className="grid gap-2">
                            <Label htmlFor="priority-subjects">Priority Subjects (comma-separated)</Label>
                            <Input id="priority-subjects" placeholder="e.g. Algebra, History" value={prioritySubjects} onChange={(e) => setPrioritySubjects(e.target.value)} />
                         </div>
                         <div className="grid gap-2">
                            <Label>Pacing</Label>
                            <Select value={pacing} onValueChange={(value: any) => setPacing(value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select pacing" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="light">Light</SelectItem>
                                    <SelectItem value="moderate">Moderate</SelectItem>
                                    <SelectItem value="aggressive">Aggressive</SelectItem>
                                </SelectContent>
                            </Select>
                         </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                        <Button onClick={generatePlan} disabled={isPending || (!syllabusText.trim() && !sourceUrl.trim())}>
                            <BrainCircuit className="mr-2 h-4 w-4" />
                            {isPending ? 'Generating Plan...' : 'Generate Plan'}
                        </Button>
                         <Button onClick={generateFlashcardsFromSyllabus} disabled={isFlashcardPending || !syllabusText.trim()} variant="secondary">
                            <BookCopy className="mr-2 h-4 w-4" />
                            {isFlashcardPending ? 'Generating Cards...' : 'Generate Flashcards'}
                        </Button>
                         <Button onClick={generateQuestionsFromSyllabus} disabled={isQuestionPending || !syllabusText.trim()} variant="secondary">
                            <HelpCircle className="mr-2 h-4 w-4" />
                            {isQuestionPending ? 'Generating Questions...' : 'Generate Questions'}
                        </Button>
                        <Button onClick={handleSummarize} disabled={isSummaryPending || !syllabusText.trim()} variant="secondary">
                            <FileText className="mr-2 h-4 w-4" />
                            {isSummaryPending ? 'Summarizing...' : 'Summarize Content'}
                        </Button>
                        <Button onClick={() => setShowExplanationDialog(true)} variant="secondary">
                            <Lightbulb className="mr-2 h-4 w-4" />
                            Explain Concept
                        </Button>
                    </div>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Manual Task Entry</CardTitle>
                </CardHeader>
                <CardContent>
                    <Form {...manualTaskForm}>
                        <form onSubmit={manualTaskForm.handleSubmit(onManualTaskSubmit)} className="flex gap-2">
                        <FormField
                            control={manualTaskForm.control}
                            name="task"
                            render={({ field }) => (
                            <FormItem className="flex-grow">
                                <FormControl>
                                <Input placeholder="Add a new task..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button type="submit"><Plus className="mr-2 h-4 w-4" /> Add Task</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your Study Plan</CardTitle>
                    <CardDescription>Here are your generated and manually added tasks. Click the button below to sync with your calendar.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {tasks.length > 0 && (
                            <div className="flex justify-end">
                                <Button variant="outline" onClick={() => toast({ title: "Coming Soon!", description: "Google Calendar sync will be available in a future update."})}>
                                    <CalendarIconLucide className="mr-2 h-4 w-4" />
                                    Sync to Google Calendar
                                </Button>
                            </div>
                        )}
                        {tasks.length === 0 && !isPending && (
                            <p className="text-sm text-muted-foreground text-center py-10">Your study plan is empty. Generate one from a syllabus or add tasks manually.</p>
                        )}
                        {isPending && (
                            <div className="space-y-2">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        )}
                        {tasks.map(task => (
                            <div key={task.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50 group">
                                <Checkbox
                                    id={`task-${task.id}`}
                                    checked={task.completed}
                                    onCheckedChange={() => toggleTask(task.id)}
                                />
                                <div className="flex-grow grid gap-1">
                                    <label
                                        htmlFor={`task-${task.id}`}
                                        className={`font-medium leading-none ${task.completed ? 'line-through text-muted-foreground' : ''}`}
                                    >
                                        {task.title}
                                    </label>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Badge variant="outline">{task.subject}</Badge>
                                        <Badge variant={task.priority === 'High' ? 'destructive' : task.priority === 'Medium' ? 'secondary' : 'outline' }>{task.priority}</Badge>
                                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                        {task.estimatedTime && (
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                <span>{task.estimatedTime} min</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => deleteTask(task.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

        </TabsContent>

        <TabsContent value="flashcards" className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>Flashcard Deck</CardTitle>
                    <CardDescription>Generate flashcards from your syllabus content, or add them manually.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button onClick={generateFlashcardsFromSyllabus} disabled={isFlashcardPending || !syllabusText.trim()}>
                        <BookCopy className="mr-2 h-4 w-4" />
                        {isFlashcardPending ? 'Generating...' : 'Generate from Syllabus'}
                    </Button>
                    <Accordion type="single" collapsible className="w-full">
                        {flashcards.length === 0 && !isFlashcardPending && (
                            <p className="text-sm text-muted-foreground text-center py-10">No flashcards yet. Generate some from your syllabus or add one manually.</p>
                        )}
                        {isFlashcardPending && (
                            <div className="space-y-2 pt-4">
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                            </div>
                        )}
                        {flashcards.map((card) => (
                        <AccordionItem value={card.id} key={card.id}>
                            <div className="flex items-center group">
                                <AccordionTrigger className="flex-grow text-left">{card.front}</AccordionTrigger>
                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => deleteFlashcard(card.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                            <AccordionContent className="prose prose-sm dark:prose-invert">
                                {card.back}
                            </AccordionContent>
                        </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="questions" className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>Practice Questions</CardTitle>
                    <CardDescription>Generate practice questions from your syllabus content to test your knowledge.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button onClick={generateQuestionsFromSyllabus} disabled={isQuestionPending || !syllabusText.trim()}>
                        <HelpCircle className="mr-2 h-4 w-4" />
                        {isQuestionPending ? 'Generating...' : 'Generate from Syllabus'}
                    </Button>
                    <Accordion type="single" collapsible className="w-full">
                        {questions.length === 0 && !isQuestionPending && (
                            <p className="text-sm text-muted-foreground text-center py-10">No questions yet. Generate some from your syllabus content.</p>
                        )}
                        {isQuestionPending && (
                            <div className="space-y-2 pt-4">
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                            </div>
                        )}
                        {questions.map((q) => (
                        <AccordionItem value={q.id} key={q.id}>
                            <div className="flex items-center group">
                                <AccordionTrigger className="flex-grow text-left">{q.question}</AccordionTrigger>
                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => deleteQuestion(q.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                            <AccordionContent className="prose prose-sm dark:prose-invert">
                                {q.answer}
                            </AccordionContent>
                        </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        </TabsContent>


        <TabsContent value="modes">
            <Card>
                <CardHeader>
                    <CardTitle>Custom Study Modes</CardTitle>
                    <CardDescription>This feature is coming soon! Choose from Pomodoro, long-focus sessions, and revision modes to optimize your study time.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-48">
                    <p className="text-muted-foreground">Coming soon...</p>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="progress">
            <Card>
                <CardHeader>
                    <CardTitle>Progress Tracker</CardTitle>
                    <CardDescription>This feature is coming soon! Visualize your progress, track streaks, and gain insights into your study habits.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-48">
                    <p className="text-muted-foreground">Coming soon...</p>
                </CardContent>
            </Card>
        </TabsContent>
    </Tabs>
    <AlertDialog open={showSummaryDialog} onOpenChange={setShowSummaryDialog}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>AI Summary</AlertDialogTitle>
            <AlertDialogDescription className="whitespace-pre-wrap">
                {isSummaryPending ? "Generating..." : currentSummary}
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowSummaryDialog(false)}>Done</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    <AlertDialog open={showExplanationDialog} onOpenChange={setShowExplanationDialog}>
        <AlertDialogContent className="max-w-3xl">
            <AlertDialogHeader>
                <AlertDialogTitle>Explain a Concept</AlertDialogTitle>
                <AlertDialogDescription>
                    Enter a topic or question you're struggling with, and the AI will provide a detailed explanation.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4">
                <div className="flex gap-2">
                    <Input 
                        placeholder="e.g., 'What is photosynthesis?' or 'Explain the Pythagorean theorem.'"
                        value={conceptToExplain}
                        onChange={(e) => setConceptToExplain(e.target.value)}
                        disabled={isExplanationPending}
                    />
                    <Button onClick={handleExplainConcept} disabled={isExplanationPending || !conceptToExplain.trim()}>
                        {isExplanationPending ? 'Explaining...' : 'Explain'}
                    </Button>
                </div>
                {(isExplanationPending || explanation) && (
                     <Card>
                        <CardContent className="pt-6">
                            {isExplanationPending ? (
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-3/4" />
                                </div>
                            ) : (
                                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                                    {explanation}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
            <AlertDialogFooter>
                <AlertDialogAction onClick={() => {
                    setShowExplanationDialog(false)
                    setExplanation('')
                    setConceptToExplain('')
                }}>
                    Close
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
