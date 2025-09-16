import TodoNotesClient from "@/components/todo-notes/todo-notes-client";

export default function TodoNotesPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-4">To-Do & Notes</h1>
            <p className="text-muted-foreground mb-8">
                A simple space to organize your tasks and jot down your thoughts.
            </p>
            <TodoNotesClient />
        </div>
    );
}
