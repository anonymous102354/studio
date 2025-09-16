'use client';

import { useState, useTransition } from 'react';
import { getMoodInsights } from '@/ai/flows/mood-insights';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Smile, Meh, Frown, Laugh, Angry, BrainCircuit } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Skeleton } from '../ui/skeleton';

type Mood = 'Happy' | 'Okay' | 'Sad' | 'Excited' | 'Angry';
type MoodEntry = {
  mood: Mood;
  date: string;
};

const moodOptions: { mood: Mood; icon: React.ReactNode }[] = [
  { mood: 'Excited', icon: <Laugh className="h-8 w-8" /> },
  { mood: 'Happy', icon: <Smile className="h-8 w-8" /> },
  { mood: 'Okay', icon: <Meh className="h-8 w-8" /> },
  { mood: 'Sad', icon: <Frown className="h-8 w-8" /> },
  { mood: 'Angry', icon: <Angry className="h-8 w-8" /> },
];

export function MoodTracker() {
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [insights, setInsights] = useState<string>('');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleMoodLog = (mood: Mood) => {
    const newEntry: MoodEntry = {
      mood,
      date: new Date().toISOString(),
    };
    setMoodHistory(prev => [newEntry, ...prev]);
    toast({
      title: 'Mood Logged',
      description: `You've logged your mood as ${mood}.`,
    });
  };

  const handleGetInsights = () => {
    if (moodHistory.length < 3) {
      toast({
        title: 'Not enough data',
        description: 'Please log your mood for at least 3 days to get insights.',
        variant: 'destructive',
      });
      return;
    }

    const moodDataString = moodHistory
      .map(entry => `Date: ${new Date(entry.date).toLocaleDateString()}, Mood: ${entry.mood}`)
      .join('\n');
    
    startTransition(async () => {
      try {
        const result = await getMoodInsights({ moodData: moodDataString });
        setInsights(result.insights);
      } catch (error) {
        console.error('Error getting mood insights:', error);
        toast({
          title: 'Error',
          description: 'Failed to get insights from the AI.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>How are you feeling today?</CardTitle>
          <CardDescription>Select a mood to log it.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-around items-center gap-2">
          {moodOptions.map(({ mood, icon }) => (
            <Button key={mood} variant="ghost" size="icon" className="h-20 w-20 flex flex-col gap-2" onClick={() => handleMoodLog(mood)}>
              {icon}
              <span className="text-xs">{mood}</span>
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mood History</CardTitle>
          <CardDescription>Your recent mood entries.</CardDescription>
        </CardHeader>
        <CardContent>
            <ScrollArea className="h-32">
                {moodHistory.length > 0 ? (
                    <ul className="space-y-2">
                        {moodHistory.map((entry, index) => (
                        <li key={index} className="flex justify-between items-center text-sm">
                            <span>{entry.mood}</span>
                            <span className="text-muted-foreground">{new Date(entry.date).toLocaleDateString()}</span>
                        </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">No moods logged yet.</p>
                )}
            </ScrollArea>
        </CardContent>
      </Card>
      
      <div className="md:col-span-2">
        <Button onClick={handleGetInsights} disabled={isPending || moodHistory.length < 3} className="w-full">
          <BrainCircuit className="mr-2 h-4 w-4" />
          {isPending ? 'Analyzing...' : 'Get AI Insights'}
        </Button>
      </div>

      {isPending && (
         <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle>AI Insights</CardTitle>
                <CardDescription>Reflections on your emotional trends.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
            </CardContent>
        </Card>
      )}

      {insights && !isPending && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>AI Insights</CardTitle>
            <CardDescription>Reflections on your emotional trends.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{insights}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
