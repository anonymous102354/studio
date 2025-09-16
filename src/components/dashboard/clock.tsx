'use client';

import { useState, useEffect } from 'react';
import { Skeleton } from '../ui/skeleton';

export function Clock() {
  const [date, setDate] = useState<Date | null>(null);

  useEffect(() => {
    setDate(new Date());
    const timerId = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  if (!date) {
    return (
      <div className="text-muted-foreground">
        <Skeleton className="h-14 w-48 mb-2" />
        <Skeleton className="h-6 w-32" />
      </div>
    );
  }

  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const day = date.toLocaleDateString([], { weekday: 'long' });
  const fullDate = date.toLocaleDateString([], { month: 'long', day: 'numeric' });

  return (
    <div className="text-muted-foreground">
      <div className="text-5xl font-bold text-foreground">{time}</div>
      <div>{day}, {fullDate}</div>
    </div>
  );
}
