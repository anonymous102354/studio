import StudyOSClient from "@/components/study/study-os-client";

export default function StudyPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-4">Study OS</h1>
            <p className="text-muted-foreground mb-8">
                Your all-in-one command center for effective learning. Break down your syllabus, customize study sessions, and track your progress with AI-powered tools.
            </p>
            <StudyOSClient />
        </div>
    );
}
