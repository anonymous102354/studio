import StudyAssistantClient from "@/components/study/study-assistant-client";

export default function StudyPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-4">Study Assistant</h1>
            <p className="text-muted-foreground mb-8">
                Enter a topic and let our AI generate flashcards and a study schedule to help you learn more effectively.
            </p>
            <StudyAssistantClient />
        </div>
    );
}
