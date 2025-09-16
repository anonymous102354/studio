'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

type ToDoItem = {
  id: number;
  text: string;
  completed: boolean;
};

type NoteItem = {
  id: number;
  content: string;
};

export default function TodoNotesClient() {
  const [todos, setTodos] = useState<ToDoItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [newNote, setNewNote] = useState('');

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim()) {
      setTodos([...todos, { id: Date.now(), text: newTodo, completed: false }]);
      setNewTodo('');
    }
  };

  const toggleTodo = (id: number) => {
    setTodos(
      todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };
  
  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.trim()) {
        setNotes([{ id: Date.now(), content: newNote }, ...notes]);
        setNewNote('');
    }
  };

  const deleteNote = (id: number) => {
    setNotes(notes.filter(note => note.id !== id));
  };

  return (
    <Tabs defaultValue="todos" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="todos">To-Do List</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
      </TabsList>
      <TabsContent value="todos">
        <Card>
          <CardHeader>
            <form onSubmit={handleAddTodo} className="flex gap-2">
              <Input
                value={newTodo}
                onChange={e => setNewTodo(e.target.value)}
                placeholder="Add a new task..."
              />
              <Button type="submit">Add Task</Button>
            </form>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
                <div className="space-y-4 pr-4">
                {todos.map(todo => (
                    <div key={todo.id} className="flex items-center space-x-2 group">
                        <Checkbox
                            id={`todo-${todo.id}`}
                            checked={todo.completed}
                            onCheckedChange={() => toggleTodo(todo.id)}
                        />
                        <label
                            htmlFor={`todo-${todo.id}`}
                            className={`flex-grow text-sm font-medium leading-none ${todo.completed ? 'line-through text-muted-foreground' : ''}`}
                        >
                            {todo.text}
                        </label>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteTodo(todo.id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
                {todos.length === 0 && <p className="text-sm text-muted-foreground text-center pt-10">No tasks yet. Add one above!</p>}
                </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="notes">
        <div className="grid md:grid-cols-3 gap-4">
            <Card className="md:col-span-1">
                <CardHeader>
                    <CardTitle>New Note</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleAddNote} className="space-y-4">
                        <Textarea
                            value={newNote}
                            onChange={e => setNewNote(e.target.value)}
                            placeholder="Jot down a quick note..."
                            className="h-48"
                        />
                        <Button type="submit" className="w-full">Save Note</Button>
                    </form>
                </CardContent>
            </Card>
            <div className="md:col-span-2">
                <ScrollArea className="h-[30rem] rounded-md border">
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {notes.length === 0 && <p className="col-span-full text-sm text-muted-foreground text-center pt-10">No notes yet. Add one on the left!</p>}
                        {notes.map(note => (
                            <Card key={note.id} className="relative group">
                                <CardContent className="pt-6">
                                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{note.content}</p>
                                    <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteNote(note.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
