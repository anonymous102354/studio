'use client';

import { Flame, Search, ShieldOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/theme-toggle';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
       <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search apps..."
          className="w-full rounded-lg bg-secondary pl-8 md:w-[200px] lg:w-[320px]"
        />
      </div>
      <div className="flex items-center gap-4">
        <div className="items-center gap-2 hidden md:flex">
          <Switch id="dnd-mode" />
          <Label htmlFor="dnd-mode" className="flex items-center gap-2">
            <ShieldOff className="w-4 h-4"/>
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
