'use client'

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { BrainCircuit, Plus, Trash2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { summarizeNote } from '@/ai/flows/summarize-note';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';

type ToDoItem = {
  id: number;
  text: string;
  completed: boolean;
};

type NoteWithTodos = {
  id: number;
  title: string;
  content: string;
  todos: ToDoItem[];
};

export default function TodoNotesClient() {
  const [notes, setNotes] = useState<NoteWithTodos[]>([]);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [isSummaryPending, startSummaryTransition] = useTransition();
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [currentSummary, setCurrentSummary] = useState('');
  const { toast } = useToast();

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNoteTitle.trim() || newNoteContent.trim()) {
      const newNote: NoteWithTodos = {
        id: Date.now(),
        title: newNoteTitle || 'Untitled Note',
        content: newNoteContent,
        todos: [],
      };
      setNotes([newNote, ...notes]);
      setNewNoteTitle('');
      setNewNoteContent('');
    }
  };

  const deleteNote = (id: number) => {
    setNotes(notes.filter(note => note.id !== id));
  };
  
  const addTodoToNote = (noteId: number, todoText: string) => {
    if (!todoText.trim()) return;
    const newTodo: ToDoItem = {
      id: Date.now(),
      text: todoText,
      completed: false
    };
    setNotes(notes.map(note => 
      note.id === noteId ? { ...note, todos: [...note.todos, newTodo] } : note
    ));
  };

  const toggleTodoInNote = (noteId: number, todoId: number) => {
    setNotes(notes.map(note => 
      note.id === noteId 
        ? { ...note, todos: note.todos.map(todo => 
            todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
          )} 
        : note
    ));
  };

  const deleteTodoInNote = (noteId: number, todoId: number) => {
    setNotes(notes.map(note =>
        note.id === noteId
        ? { ...note, todos: note.todos.filter(todo => todo.id !== todoId) }
        : note
    ));
  }

  const handleSummarize = (content: string) => {
    if (!content.trim()) {
      toast({
        title: 'Note is empty',
        description: 'There is no content to summarize.',
        variant: 'destructive',
      });
      return;
    }

    startSummaryTransition(async () => {
      try {
        const result = await summarizeNote({ noteContent: content });
        setCurrentSummary(result.summary);
        setShowSummaryDialog(true);
      } catch (error) {
        console.error('Error summarizing note:', error);
        toast({
          title: 'Error',
          description: 'Failed to get summary from the AI.',
          variant: 'destructive',
        });
      }
    });
  }


  return (
    <>
      <div className="grid md:grid-cols-3 gap-4">
          <Card className="md:col-span-1">
              <CardHeader>
                  <CardTitle>New Entry</CardTitle>
                  <CardDescription>Create a new note with an optional checklist.</CardDescription>
              </CardHeader>
              <CardContent>
                  <form onSubmit={handleAddNote} className="space-y-4">
                      <Input
                          value={newNoteTitle}
                          onChange={e => setNewNoteTitle(e.target.value)}
                          placeholder="Title (optional)"
                      />
                      <Textarea
                          value={newNoteContent}
                          onChange={e => setNewNoteContent(e.target.value)}
                          placeholder="Jot down a quick note..."
                          className="h-32"
                      />
                      <Button type="submit" className="w-full">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Entry
                      </Button>
                  </form>
              </CardContent>
          </Card>
          <div className="md:col-span-2">
              <ScrollArea className="h-[42rem] rounded-md">
                  <div className="p-1 grid grid-cols-1 gap-4">
                      {notes.length === 0 && <p className="col-span-full text-sm text-muted-foreground text-center pt-10">No entries yet. Add one on the left!</p>}
                      {notes.map(note => (
                          <Card key={note.id} className="relative group/note flex flex-col">
                            <CardHeader>
                                <CardTitle className="flex justify-between items-start">
                                    {note.title}
                                    <div className="flex items-center gap-1 opacity-0 group-hover/note:opacity-100 transition-opacity">
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSummarize(note.content)} disabled={isSummaryPending}>
                                        <BrainCircuit className="h-4 w-4" />
                                      </Button>
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteNote(note.id)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                      </Button>
                                    </div>
                                </CardTitle>
                                {note.content && <CardDescription className="whitespace-pre-wrap">{note.content}</CardDescription>}
                            </CardHeader>
                              <CardContent className="space-y-3 flex-grow flex flex-col">
                                  {note.todos.length > 0 && (
                                    <div className="space-y-2">
                                      {note.todos.map(todo => (
                                        <div key={todo.id} className="flex items-center space-x-2 group/todo">
                                            <Checkbox
                                                id={`todo-${note.id}-${todo.id}`}
                                                checked={todo.completed}
                                                onCheckedChange={() => toggleTodoInNote(note.id, todo.id)}
                                            />
                                            <label
                                                htmlFor={`todo-${note.id}-${todo.id}`}
                                                className={`flex-grow text-sm leading-none ${todo.completed ? 'line-through text-muted-foreground' : ''}`}
                                            >
                                                {todo.text}
                                            </label>
                                            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover/todo:opacity-100 transition-opacity" onClick={() => deleteTodoInNote(note.id, todo.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  <form
                                    className="flex gap-2 mt-auto pt-4"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const input = e.currentTarget.elements.namedItem('todo-input') as HTMLInputElement;
                                        addTodoToNote(note.id, input.value);
                                        input.value = '';
                                    }}
                                  >
                                    <Input name="todo-input" placeholder="Add a checklist item..." className="h-8" />
                                    <Button type="submit" size="sm">
                                      <Plus className="h-4 w-4" />
                                    </Button>
                                  </form>
                              </CardContent>
                          </Card>
                      ))}
                  </div>
              </ScrollArea>
          </div>
      </div>
      <AlertDialog open={showSummaryDialog} onOpenChange={setShowSummaryDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>AI Summary</AlertDialogTitle>
            <AlertDialogDescription>
              {isSummaryPending ? "Generating..." : currentSummary}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowSummaryDialog(false)}>Done</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
