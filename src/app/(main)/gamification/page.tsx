import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Flame, ShieldCheck, Star, BookOpen, Brain, Zap, Award, Target, Landmark, Dna, BookMarked } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const level = 5;
const currentXp = 12450;
const xpForNextLevel = 15000;
const xpPercentage = (currentXp / xpForNextLevel) * 100;
const studyStreak = 15;

const badges: { icon: LucideIcon, title: string, description: string }[] = [
  { icon: Star, title: "First Steps", description: "Completed your first study session." },
  { icon: Flame, title: "Week-Long Warrior", description: "Maintained a 7-day study streak." },
  { icon: BookOpen, title: "Syllabus Slayer", description: "Generated your first 3 study plans." },
  { icon: Brain, title: "Mind Marathon", description: "Logged 10 hours of study time." },
  { icon: ShieldCheck, title: "Consistent Learner", description: "Studied for 15 consecutive days." },
  { icon: Zap, title: "AI Enthusiast", description: "Used 5 different AI features." },
  { icon: Award, title: "Topic Titan", description: "Mastered your first subject." },
];

const subjects: { name: string, mastery: number, icon: LucideIcon }[] = [
    { name: 'Algebra', mastery: 75, icon: Brain },
    { name: 'World History', mastery: 50, icon: Landmark },
    { name: 'Biology', mastery: 90, icon: Dna },
    { name: 'English Literature', mastery: 65, icon: BookMarked },
];


export default function GamificationPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your Progress</h1>
        <p className="text-muted-foreground">
          Track your achievements, streaks, and climb the leaderboard.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Level</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Level {level}</div>
            <p className="text-xs text-muted-foreground">Keep going to reach Level {level + 1}!</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Experience Points</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentXp.toLocaleString()} XP</div>
            <p className="text-xs text-muted-foreground">{xpForNextLevel - currentXp} XP to next level</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Flame className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studyStreak} Days</div>
            <p className="text-xs text-muted-foreground">You're on fire!</p>
          </CardContent>
        </Card>
      </div>

      <Card className="lg:col-span-3">
        <CardHeader>
            <CardTitle>Progress to Next Level</CardTitle>
        </CardHeader>
        <CardContent>
            <Progress value={xpPercentage} className="h-4" />
            <div className="mt-2 flex justify-between text-sm text-muted-foreground">
                <span>{currentXp.toLocaleString()} XP</span>
                <span>{xpForNextLevel.toLocaleString()} XP</span>
            </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-4">Subject Mastery</h2>
        <div className="grid gap-6 md:grid-cols-2">
            {subjects.map((subject) => (
                <Card key={subject.name}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-base font-medium flex items-center gap-2">
                            <subject.icon className="h-5 w-5 text-muted-foreground" />
                            {subject.name}
                        </CardTitle>
                        <span className="text-sm font-bold">{subject.mastery}%</span>
                    </CardHeader>
                    <CardContent>
                        <Progress value={subject.mastery} className="h-2" />
                    </CardContent>
                </Card>
            ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-4">Badges Earned</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {badges.map((badge, index) => (
            <Card key={index} className="flex items-center p-4 gap-4">
              <div className="p-3 rounded-full bg-accent/20 text-accent">
                <badge.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">{badge.title}</p>
                <p className="text-sm text-muted-foreground">{badge.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
