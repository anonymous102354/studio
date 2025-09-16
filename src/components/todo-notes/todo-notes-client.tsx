'use client'

import { useState, useTransition, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { BrainCircuit, Plus, Trash2, Camera, Mic } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { summarizeNote } from '@/ai/flows/summarize-note';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import Image from 'next/image';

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
  imageUrl?: string;
};

export default function TodoNotesClient() {
  const [notes, setNotes] = useState<NoteWithTodos[]>([]);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [isSummaryPending, startSummaryTransition] = useTransition();
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [currentSummary, setCurrentSummary] = useState('');
  const { toast } = useToast();
  
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Clean up stream on component unmount
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const getCameraPermission = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            setHasCameraPermission(true);
            setShowCamera(true);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
                variant: 'destructive',
                title: 'Camera Access Denied',
                description: 'Please enable camera permissions in your browser settings.',
            });
        }
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const dataUrl = canvas.toDataURL('image/png');
            setCapturedImage(dataUrl);
        }
        setShowCamera(false);
        if (video.srcObject) {
            (video.srcObject as MediaStream).getTracks().forEach(track => track.stop());
        }
    }
  };


  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNoteTitle.trim() || newNoteContent.trim() || capturedImage) {
      const newNote: NoteWithTodos = {
        id: Date.now(),
        title: newNoteTitle || 'Untitled Note',
        content: newNoteContent,
        todos: [],
        imageUrl: capturedImage || undefined,
      };
      setNotes([newNote, ...notes]);
      setNewNoteTitle('');
      setNewNoteContent('');
      setCapturedImage(null);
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
                  {showCamera && (
                    <div className='space-y-4 mb-4'>
                        <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted />
                        <Button onClick={handleCapture} className="w-full">
                            <Camera className="mr-2 h-4 w-4" />
                            Capture Photo
                        </Button>
                    </div>
                  )}

                  {capturedImage && (
                    <div className="mb-4 relative">
                      <Image width={400} height={300} src={capturedImage} alt="Captured" className="rounded-md w-full h-auto" />
                       <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={() => setCapturedImage(null)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {!showCamera && (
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
                        <div className="flex gap-2">
                           <Button type="button" variant="outline" size="icon" onClick={getCameraPermission}>
                            <Camera className="h-4 w-4" />
                           </Button>
                           <Button type="button" variant="outline" size="icon" disabled>
                            <Mic className="h-4 w-4" />
                           </Button>
                           <Button type="submit" className="w-full">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Entry
                          </Button>
                        </div>
                    </form>
                  )}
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
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSummarize(note.content)} disabled={isSummaryPending || !note.content}>
                                        <BrainCircuit className="h-4 w-4" />
                                      </Button>
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteNote(note.id)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                      </Button>
                                    </div>
                                </CardTitle>
                                {note.imageUrl && (
                                    <div className="mt-2">
                                        <Image src={note.imageUrl} alt={note.title} width={400} height={300} className="rounded-md w-full h-auto" />
                                    </div>
                                )}
                                {note.content && <CardDescription className="whitespace-pre-wrap pt-2">{note.content}</CardDescription>}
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
      <canvas ref={canvasRef} className="hidden"></canvas>
    </>
  );
}

    