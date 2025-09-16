'use client';

import { useState, useEffect } from 'react';

export function Clock() {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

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
