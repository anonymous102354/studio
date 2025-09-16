import { Clock } from '@/components/dashboard/clock';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { trackers, Tracker } from '@/lib/constants';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardPage() {
  const categories = Array.from(new Set(trackers.map(t => t.category))).filter(c => c !== 'Core');

  const getCategoryTrackers = (category: Tracker['category']) => {
    return trackers.filter(t => t.category === category);
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <Clock />
            <CardTitle className="text-2xl font-bold">Welcome to LifeOS</CardTitle>
            <CardDescription>Your personal operating system for a better life.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Focus</CardTitle>
            <CardDescription>2/4 Pomodoros completed</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="w-full bg-secondary rounded-full h-2.5">
                <div className="bg-accent h-2.5 rounded-full" style={{ width: '50%' }}></div>
              </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Tasks</CardTitle>
            <CardDescription>5/8 tasks done today</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="w-full bg-secondary rounded-full h-2.5">
                <div className="bg-accent h-2.5 rounded-full" style={{ width: '62.5%' }}></div>
              </div>
          </CardContent>
        </Card>
      </div>

      {categories.map(category => (
        <div key={category}>
          <h2 className="text-2xl font-bold tracking-tight mb-4">{category}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {getCategoryTrackers(category).map(tracker => (
              <Link href={tracker.href} key={tracker.name}>
                <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{tracker.name}</CardTitle>
                    <tracker.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-xs text-muted-foreground">{tracker.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
