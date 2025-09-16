'use client';

import { Flame, ShieldOff } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { AppLauncher } from './app-launcher';

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="relative flex-1">
        <AppLauncher />
      </div>
      <div className="flex items-center gap-4">
        <div className="items-center gap-2 hidden md:flex">
          <Switch id="dnd-mode" />
          <Label htmlFor="dnd-mode" className="flex items-center gap-2">
            <ShieldOff className="w-4 h-4" />
            <span>DND</span>
          </Label>
        </div>
        <div className="hidden items-center gap-2 text-sm font-semibold md:flex">
          <Flame className="h-5 w-5 text-destructive" />
          <span>15 Day Streak</span>
        </div>
        <div className="hidden items-center gap-2 text-sm font-semibold md:flex">
          <span className="font-bold">XP:</span>
          <span>12,450</span>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
