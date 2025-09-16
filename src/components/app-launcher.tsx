'use client';

import * as React from 'react';
import { Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { trackers, Tracker } from '@/lib/constants';
import Link from 'next/link';
import { ScrollArea } from './ui/scroll-area';

export function AppLauncher() {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');

  const filteredTrackers = trackers.filter(
    (tracker) =>
      tracker.name.toLowerCase().includes(search.toLowerCase()) ||
      tracker.description.toLowerCase().includes(search.toLowerCase())
  );
  
  const handleItemClick = () => {
    setOpen(false);
  }

  return (
    <>
      <div className="relative w-full md:w-[200px] lg:w-[320px]">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search apps..."
          className="w-full rounded-lg bg-secondary pl-8"
          onFocus={() => setOpen(true)}
          value={search}
          onChange={(e) => {
            if (!open) setOpen(true);
            setSearch(e.target.value);
          }}
        />
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>App Launcher</DialogTitle>
          </DialogHeader>
          <div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search apps..."
                className="w-full rounded-lg bg-secondary pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>
            <ScrollArea className="h-96 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
                {filteredTrackers.map((tracker) => (
                  <Link
                    href={tracker.href}
                    key={tracker.name}
                    className="flex flex-col items-center justify-center gap-2 rounded-lg p-4 text-center transition-colors hover:bg-muted"
                    onClick={handleItemClick}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <tracker.icon className="h-6 w-6" />
                    </div>
                    <span className="text-sm font-medium">{tracker.name}</span>
                  </Link>
                ))}
                {filteredTrackers.length === 0 && (
                    <div className="col-span-full text-center text-muted-foreground py-10">
                        No apps found.
                    </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
