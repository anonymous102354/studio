import { MoodTracker } from "@/components/mood/mood-tracker";

export default function MoodPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-4">Mood Insights</h1>
            <p className="text-muted-foreground mb-8">
                Track your daily mood and let our AI provide you with insights and reflections on your emotional trends.
            </p>
            <MoodTracker />
        </div>
    );
}
