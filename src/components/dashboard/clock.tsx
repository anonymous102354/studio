'use client';

import { useState, useEffect } from 'react';

export function Clock() {
  const [date, setDate] = useState<Date | null>(null);

  useEffect(() => {
    setDate(new Date());
    const timerId = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const time = date ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';
  const day = date ? date.toLocaleDateString([], { weekday: 'long' }) : 'Loading...';
  const fullDate = date ? date.toLocaleDateString([], { month: 'long', day: 'numeric' }) : '';

  return (
    <div className="text-muted-foreground">
      <div className="text-5xl font-bold text-foreground tabular-nums h-[60px]">{time}</div>
      <div className="h-6">{day}, {fullDate}</div>
    </div>
  );
}
