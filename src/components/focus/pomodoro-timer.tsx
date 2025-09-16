'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const FOCUS_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

export default function PomodoroTimer() {
  const [time, setTime] = useState(FOCUS_TIME);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessions, setSessions] = useState(0);
  const { toast } = useToast();

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = useCallback(() => {
    setIsActive(false);
    if (isBreak) {
      setTime(BREAK_TIME);
    } else {
      setTime(FOCUS_TIME);
    }
  }, [isBreak]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && time > 0) {
      interval = setInterval(() => {
        setTime(t => t - 1);
      }, 1000);
    } else if (time === 0) {
      if (isBreak) {
        toast({ title: "Break's Over!", description: "Time to get back to focus." });
        setIsBreak(false);
        setTime(FOCUS_TIME);
      } else {
        toast({ title: "Session Complete!", description: "Great job! Time for a short break." });
        setSessions(s => s + 1);
        setIsBreak(true);
        setTime(BREAK_TIME);
      }
      setIsActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, time, isBreak, toast]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTime = isBreak ? BREAK_TIME : FOCUS_TIME;
  const progress = ((totalTime - time) / totalTime) * 100;

  return (
    <div className="flex flex-col items-center space-y-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{isBreak ? 'Break Time' : 'Focus Session'}</CardTitle>
          <CardDescription>Completed Sessions: {sessions}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6">
          <div className="relative h-64 w-64">
             <svg className="h-full w-full" viewBox="0 0 100 100">
                <circle
                    className="stroke-current text-muted"
                    strokeWidth="7"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="transparent"
                ></circle>
                <circle
                    className="stroke-current text-accent"
                    strokeWidth="7"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${(2 * Math.PI * 45) * (1 - progress / 100)}`}
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 0.3s' }}
                ></circle>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-5xl font-bold font-mono tabular-nums">
                {formatTime(time)}
                </span>
            </div>
          </div>
          <div className="flex space-x-4">
            <Button onClick={toggleTimer} size="lg" className="w-32">
              {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
              {isActive ? 'Pause' : 'Start'}
            </Button>
            <Button onClick={resetTimer} size="lg" variant="outline">
              <RotateCcw className="mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
