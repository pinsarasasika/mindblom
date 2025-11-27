'use client';

import { analyzeJournalEntryAction, getWellnessTipsAction, startAiChatAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { BarChart, BookHeart, BrainCircuit, Check, ClipboardList, Loader2, Lock, MessageCircle, Plus, Sparkles, Sprout } from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Separator } from '../ui/separator';

type MoodAnalysis = {
  mood: string;
  stressLevel: string;
  emotionalTone: string;
};

type JournalEntry = {
  id: string;
  date: Date;
  content: string;
  moodAnalysis?: MoodAnalysis;
};

const MOOD_MAPPING: { [key: string]: { value: number; color: string; icon: React.FC<any> } } = {
  Positive: { value: 3, color: 'hsl(var(--accent))', icon: () => <span className="text-2xl">😊</span> },
  Neutral: { value: 2, color: 'hsl(var(--secondary-foreground))', icon: () => <span className="text-2xl">😐</span> },
  Negative: { value: 1, color: 'hsl(var(--muted-foreground))', icon: () => <span className-="text-2xl">😔</span> },
  Mixed: { value: 2, color: 'hsl(var(--primary))', icon: () => <span className="text-2xl">🤔</span> },
};


const AIFriendChat = ({ entry }: { entry: JournalEntry }) => {
  const [chatContent, setChatContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchChat = async () => {
      setIsLoading(true);
      const result = await startAiChatAction(entry.content);
      if (result && 'aiResponse' in result) {
        setChatContent(result.aiResponse);
      } else {
        setChatContent('Sorry, I had trouble starting our chat. Please try again.');
      }
      setIsLoading(false);
    };
    fetchChat();
  }, [entry]);

  return (
    <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
      <DialogHeader>
        <DialogTitle className="font-headline flex items-center gap-2 text-2xl">
          <Sparkles className="text-primary-foreground fill-primary" />
          AI Friend
        </DialogTitle>
      </DialogHeader>
      <div className="p-4 rounded-lg bg-secondary/50 min-h-[200px]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <Sparkles className="text-primary-foreground" />
              </div>
              <div className="p-3 rounded-lg bg-background shadow-sm">
                <p className="text-sm">{chatContent}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DialogContent>
  );
};

const WellnessTips = ({ entry }: { entry: JournalEntry }) => {
  const [tips, setTips] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchTips = async () => {
      if (!entry.moodAnalysis) {
        setTips('Mood analysis not available for this entry.');
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      const result = await getWellnessTipsAction(entry.content, entry.moodAnalysis.mood);
      if (result && 'tips' in result) {
        setTips(result.tips);
      } else {
        toast({
            title: 'Error',
            description: result.error || "Could not fetch tips",
            variant: 'destructive',
          });
        setTips('Sorry, I couldn\'t generate tips right now. Please try again.');
      }
      setIsLoading(false);
    };
    fetchTips();
  }, [entry, toast]);

  return (
    <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
      <DialogHeader>
        <DialogTitle className="font-headline flex items-center gap-2 text-2xl">
          <Sprout className="text-accent" />
          Personalized Wellness Tips
        </DialogTitle>
      </DialogHeader>
      <div className="p-4 rounded-lg min-h-[200px]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="animate-spin text-accent" size={32} />
          </div>
        ) : (
          <div className="prose prose-sm max-w-none prose-p:font-body">
            {tips?.split('\n').map((tip, index) => {
              if (tip.trim().startsWith('*') || tip.trim().startsWith('-')) {
                return <p key={index} className="flex items-start gap-2"><span className='text-accent'>•</span>{tip.substring(1).trim()}</p>;
              }
              return <p key={index}>{tip}</p>
            })}
          </div>
        )}
      </div>
    </DialogContent>
  );
};

export default function Dashboard() {
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [newEntryContent, setNewEntryContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [gratitudeText, setGratitudeText] = useState('');
  const [gratitudes, setGratitudes] = useState<string[]>(['A sunny morning', 'A warm cup of coffee']);
  
  const [habits, setHabits] = useState([
    { id: 'meditate', label: 'Meditate', completed: false },
    { id: 'exercise', label: 'Exercise', completed: true },
    { id: 'hydrate', label: 'Drink Water', completed: true },
  ]);

  const moodData = useMemo(() => {
    return journalEntries
      .map(entry => ({
        date: entry.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mood: MOOD_MAPPING[entry.moodAnalysis?.mood || 'Neutral']?.value || 2,
      }))
      .reverse();
  }, [journalEntries]);

  const handleJournalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newEntryContent.length < 10) {
      toast({ title: 'Entry too short', description: 'Please write a little more.', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    const analysisResult = await analyzeJournalEntryAction(newEntryContent);

    if (analysisResult && 'mood' in analysisResult) {
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        date: new Date(),
        content: newEntryContent,
        moodAnalysis: analysisResult,
      };
      setJournalEntries([newEntry, ...journalEntries]);
      setNewEntryContent('');
      toast({ title: 'Entry Saved!', description: 'Your mood has been analyzed.' });
    } else {
      toast({
        title: 'Error',
        description: analysisResult?.error || 'Could not save entry. Please try again.',
        variant: 'destructive',
      });
    }
    setIsSubmitting(false);
  };
  
  const handleAddGratitude = () => {
    if (gratitudeText.trim()) {
      setGratitudes([gratitudeText, ...gratitudes]);
      setGratitudeText('');
    }
  };

  const handleHabitToggle = (id: string) => {
    setHabits(habits.map(h => h.id === id ? { ...h, completed: !h.completed } : h));
  };


  return (
    <div className="bg-background">
      <div className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight">Mind Bloom</h1>
          <p className="text-muted-foreground font-body mt-2 text-lg">Your safe space to reflect, understand, and grow.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-2xl">
                  <BookHeart className="text-primary-foreground fill-primary" />
                  How are you feeling today?
                </CardTitle>
                <CardDescription className="font-body">Let it all out. This is a private and secure space.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJournalSubmit}>
                  <Textarea
                    value={newEntryContent}
                    onChange={(e) => setNewEntryContent(e.target.value)}
                    placeholder="Write about your day, your thoughts, your feelings..."
                    className="min-h-[150px] text-base font-body bg-secondary/30"
                    disabled={isSubmitting}
                  />
                  <Button type="submit" disabled={isSubmitting} className="mt-4 w-full md:w-auto">
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : 'Save & Analyze Mood'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">My Journal</CardTitle>
                    <CardDescription>Your past entries. Reflect on your journey.</CardDescription>
                </CardHeader>
                <CardContent>
                    {journalEntries.length === 0 ? (
                        <div className="text-center py-12 border-2 border-dashed rounded-lg">
                            <p className="text-muted-foreground">Your journal is empty.</p>
                            <p className="text-sm text-muted-foreground/80">Start by writing your first entry above.</p>
                        </div>
                    ) : (
                        <ScrollArea className="h-[400px] pr-4">
                            <div className="space-y-4">
                                {journalEntries.map(entry => (
                                    <JournalEntryCard key={entry.id} entry={entry} />
                                ))}
                            </div>
                        </ScrollArea>
                    )}
                </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-xl">
                  <BarChart className="text-primary-foreground fill-primary" />
                  Mood Tracker
                </CardTitle>
              </CardHeader>
              <CardContent>
                {moodData.length === 0 ? (
                    <div className="h-[200px] flex items-center justify-center text-center text-muted-foreground text-sm border-2 border-dashed rounded-lg">
                        <p>Your mood trend will appear here once you have journal entries.</p>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={200}>
                        <RechartsBarChart data={moodData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                            <YAxis domain={[0, 4]} tickCount={4} stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => ['','😔', '😐', '😊'][value]} />
                            <Tooltip
                                contentStyle={{
                                    background: "hsl(var(--background))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "var(--radius)",
                                    fontFamily: "var(--font-body)",
                                }}
                                labelStyle={{ display: "none" }}
                                formatter={(value) => [`${['','Negative', 'Neutral/Mixed', 'Positive'][value as number]}`, 'Mood']}
                            />
                            <Bar dataKey="mood" radius={[4, 4, 0, 0]}>
                                {moodData.map((d, index) => (
                                    <Bar key={index} dataKey="mood" fill={d.mood === 3 ? "hsl(var(--accent))" : d.mood === 2 ? "hsl(var(--primary))" : "hsl(var(--secondary-foreground))"} />
                                ))}
                            </Bar>
                        </RechartsBarChart>
                    </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-xl">
                  <Sprout className="text-accent" />
                  Daily Wellness
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-headline text-lg mb-2">I'm grateful for...</h4>
                  <div className="flex gap-2">
                    <Input 
                      value={gratitudeText} 
                      onChange={(e) => setGratitudeText(e.target.value)} 
                      placeholder="A kind word, a moment of peace..." 
                      onKeyDown={(e) => e.key === 'Enter' && handleAddGratitude()}
                    />
                    <Button variant="outline" size="icon" onClick={handleAddGratitude}><Plus className="w-4 h-4"/></Button>
                  </div>
                  <div className="mt-2 space-y-1">
                    {gratitudes.slice(0,2).map((g, i) => (
                      <div key={i} className="text-sm p-2 bg-secondary/30 rounded-md flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-accent"/>
                        <span>{g}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <h4 className="font-headline text-lg mb-2">Today's Habits</h4>
                  <div className="space-y-2">
                    {habits.map(habit => (
                      <div key={habit.id} className="flex items-center space-x-2">
                        <Checkbox id={habit.id} checked={habit.completed} onCheckedChange={() => handleHabitToggle(habit.id)} />
                        <label htmlFor={habit.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{habit.label}</label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
               <CardFooter>
                 <div className="flex items-center text-xs text-muted-foreground w-full">
                    <Lock className="w-3 h-3 mr-1.5"/> All data is stored privately on your device.
                 </div>
               </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


function JournalEntryCard({ entry }: { entry: JournalEntry }) {
  return (
    <Card className="transition-all hover:shadow-md">
        <CardHeader>
            <div className="flex justify-between items-start">
                <div>
                    <CardTitle className="font-headline text-xl">{entry.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</CardTitle>
                    <CardDescription>{entry.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</CardDescription>
                </div>
                 {entry.moodAnalysis && MOOD_MAPPING[entry.moodAnalysis.mood]?.icon ? (
                    React.createElement(MOOD_MAPPING[entry.moodAnalysis.mood].icon)
                ) : null}
            </div>
            
        </CardHeader>
        <CardContent>
            <p className="line-clamp-3 font-body text-sm text-foreground/80">{entry.content}</p>
            {entry.moodAnalysis && (
                <div className="flex flex-wrap gap-2 mt-4">
                    <Badge variant="outline">Mood: {entry.moodAnalysis.mood}</Badge>
                    <Badge variant="outline">Stress: {entry.moodAnalysis.stressLevel}</Badge>
                    <Badge variant="outline">Tone: {entry.moodAnalysis.emotionalTone}</Badge>
                </div>
            )}
        </CardContent>
        <CardFooter className="flex gap-2">
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="secondary" size="sm"><MessageCircle className="mr-2 h-4 w-4"/>Chat with AI Friend</Button>
                </DialogTrigger>
                <AIFriendChat entry={entry} />
            </Dialog>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm"><Sprout className="mr-2 h-4 w-4"/>Get Wellness Tips</Button>
                </DialogTrigger>
                <WellnessTips entry={entry} />
            </Dialog>
        </CardFooter>
    </Card>
  )
}
