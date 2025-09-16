

'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { studyPlanner } from '@/ai/flows/study-planner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { BrainCircuit, Plus, Trash2, Upload, Clock } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';

const manualTaskSchema = z.object({
  task: z.string().min(3, 'Task must be at least 3 characters long.'),
});

export type Task = {
  id: string;
  title: string;
  subject: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  completed: boolean;
  estimatedTime?: number;
};


export default function StudyOSClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const [syllabusText, setSyllabusText] = useState('');

  const manualTaskForm = useForm<z.infer<typeof manualTaskSchema>>({
    resolver: zodResolver(manualTaskSchema),
    defaultValues: { task: '' },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // For now, we'll just read text files for simplicity. PDF/CSV would require more complex parsers.
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          setSyllabusText(e.target?.result as string);
        };
        reader.readAsText(file);
      } else {
        toast({
          title: 'Unsupported File Type',
          description: 'Please upload a .txt file for now.',
          variant: 'destructive',
        });
      }
    }
  };

  const generatePlan = () => {
    if (!syllabusText.trim()) {
        toast({
            title: 'Syllabus is empty',
            description: 'Please add some syllabus content to generate a plan.',
            variant: 'destructive',
        });
        return;
    }
    startTransition(async () => {
      try {
        const result = await studyPlanner({ syllabus: syllabusText });
        const newTasks = result.tasks.map(task => ({...task, id: `task-${Date.now()}-${Math.random()}`}))
        setTasks(prev => [...prev, ...newTasks]);
        setSyllabusText('');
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


  return (
    <Tabs defaultValue="planner" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="planner">Planner</TabsTrigger>
            <TabsTrigger value="modes">Study Modes</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="planner" className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>AI-Powered Syllabus Planner</CardTitle>
                    <CardDescription>Upload your syllabus or paste it below to have AI break it down into manageable tasks.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="syllabus-text">Syllabus Content</Label>
                      <Textarea 
                        id="syllabus-text"
                        placeholder="Paste your syllabus here, or upload a file."
                        value={syllabusText}
                        onChange={(e) => setSyllabusText(e.target.value)}
                        className="h-32"
                      />
                    </div>
                    <div className="flex items-center gap-4">
                        <Button onClick={generatePlan} disabled={isPending || !syllabusText.trim()}>
                            <BrainCircuit className="mr-2 h-4 w-4" />
                            {isPending ? 'Generating Plan...' : 'Generate Plan'}
                        </Button>
                        <Button variant="outline" asChild>
                            <label htmlFor="syllabus-upload" className="cursor-pointer">
                                <Upload className="mr-2 h-4 w-4" />
                                Upload (.txt)
                                <input id="syllabus-upload" type="file" className="sr-only" onChange={handleFileUpload} accept=".txt" />
                            </label>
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
                    <CardDescription>Here are your generated and manually added tasks. Tag and organize them as you see fit.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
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
  );
}
