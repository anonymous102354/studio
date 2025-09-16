import { trackers } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { notFound } from 'next/navigation';

export default function TrackerPlaceholderPage({ params }: { params: { slug: string } }) {
  const tracker = trackers.find(t => t.href.endsWith(params.slug));

  if (!tracker) {
    notFound();
  }

  const { name, icon: Icon } = tracker;
  const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1);

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="mx-auto bg-primary text-primary-foreground rounded-full p-4 w-fit">
            <Icon className="h-10 w-10" />
          </div>
          <CardTitle className="mt-4 text-2xl">
            {capitalizedName} Tracker
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The full experience for the {capitalizedName} tracker is coming soon. Stay tuned!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export async function generateStaticParams() {
    return trackers
      .filter(t => t.href.startsWith('/tracker/'))
      .map(tracker => ({
        slug: tracker.href.split('/').pop(),
      }));
  }
