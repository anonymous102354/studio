import PomodoroTimer from "@/components/focus/pomodoro-timer";

export default function FocusPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-4">Focus Tracker</h1>
            <p className="text-muted-foreground mb-8">
                Utilize the Pomodoro Technique to enhance your productivity and maintain focus.
            </p>
            <PomodoroTimer />
        </div>
    );
}
