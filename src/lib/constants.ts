import type { LucideIcon } from 'lucide-react';
import {
  Ban,
  Book,
  BookMarked,
  BookOpen,
  Brain,
  BrainCircuit,
  CalendarDays,
  Camera,
  CheckSquare,
  Film,
  Github,
  Globe,
  HeartPulse,
  Instagram,
  Landmark,
  LayoutGrid,
  MessageCircle,
  MessageSquare,
  Mic,
  MoonStar,
  Palette,
  FileText,
  Radio,
  School,
  Smartphone,
  Smile,
  Timer,
  Trophy,
  Utensils,
  Youtube,
} from 'lucide-react';

export type Tracker = {
  name: string;
  href: string;
  icon: LucideIcon;
  category: 'Core' | 'Productivity' | 'Health' | 'Learning' | 'Collections' | 'Personal Growth' | 'Gamification';
  description: string;
};

export const trackers: Tracker[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutGrid,
    category: 'Core',
    description: 'Your central hub for all activities.'
  },
  {
    name: 'AI Chat',
    href: '/chat',
    icon: MessageCircle,
    category: 'Core',
    description: 'Your personal AI assistant.'
  },
  {
    name: 'Focus Tracker',
    href: '/focus',
    icon: Timer,
    category: 'Productivity',
    description: 'Boost your productivity with Pomodoro.'
  },
  {
    name: 'To-Do & Notes',
    href: '/todo-notes',
    icon: CheckSquare,
    category: 'Productivity',
    description: 'Organize tasks and capture ideas.'
  },
   {
    name: 'Study OS',
    href: '/study',
    icon: BookOpen,
    category: 'Learning',
    description: 'AI-powered study tools and tracking.'
  },
  {
    name: 'Mood Insights',
    href: '/mood',
    icon: Smile,
    category: 'Health',
    description: 'Track your mood and get AI insights.'
  },
  {
    name: 'Screen Time',
    href: '/tracker/screen-time',
    icon: Smartphone,
    category: 'Productivity',
    description: 'Monitor and manage your app usage.'
  },
  {
    name: 'Calendar & Progress',
    href: '/tracker/calendar-progress',
    icon: CalendarDays,
    category: 'Productivity',
    description: 'Track events and long-term goals.'
  },
  {
    name: 'Fitness Tracker',
    href: '/tracker/fitness',
    icon: HeartPulse,
    category: 'Health',
    description: 'Log workouts and monitor activity.'
  },
  {
    name: 'Meal Planner',
    href: '/tracker/meal-planner',
    icon: Utensils,
    category: 'Health',
    description: 'Plan your meals for the week.'
  },
  {
    name: 'Addiction Tracker',
    href: '/tracker/addiction',
    icon: Ban,
    category: 'Health',
    description: 'Build better habits and break addictions.'
  },
  {
    name: 'Finance Tracker',
    href: '/tracker/finance',
    icon: Landmark,
    category: 'Personal Growth',
    description: 'Manage your budget and expenses.'
  },
  {
    name: 'Books Tracker',
    href: '/tracker/books',
    icon: Book,
    category: 'Learning',
    description: 'Manage your reading list and progress.'
  },
  {
    name: 'Reading App',
    href: '/tracker/reading-app',
    icon: BookMarked,
    category: 'Learning',
    description: 'Track highlights and notes from apps.'
  },
  {
    name: 'Articles & Essays',
    href: '/tracker/articles-essays',
    icon: FileText,
    category: 'Learning',
    description: 'Save and organize interesting reads.'
  },
  {
    name: 'Movies Tracker',
    href: '/tracker/movies',
    icon: Film,
    category: 'Collections',
    description: 'Keep a watchlist of movies to see.'
  },
  {
    name: 'Useful Websites',
    href: '/tracker/websites',
    icon: Globe,
    category: 'Collections',
    description: 'Curate a collection of useful sites.'
  },
  {
    name: 'AI Tools',
    href: '/tracker/ai-tools',
    icon: BrainCircuit,
    category: 'Collections',
    description: 'Collect and organize AI tools.'
  },
  {
    name: 'Podcasts',
    href: '/tracker/podcasts',
    icon: Radio,
    category: 'Collections',
    description: 'Track your favorite podcasts.'
  },
  {
    name: 'YouTube Videos',
    href: '/tracker/youtube',
    icon: Youtube,
    category: 'Collections',
    description: 'Save and categorize useful videos.'
  },
  {
    name: 'Instagram Creators',
    href: '/tracker/instagram',
    icon: Instagram,
    category: 'Collections',
    description: 'Follow and learn from creators.'
  },
  {
    name: 'Reddit Groups',
    href: '/tracker/reddit',
    icon: MessageSquare,
    category: 'Collections',
    description: 'Curate insightful communities.'
  },
  {
    name: 'GitHub Projects',
    href: '/tracker/github',
    icon: Github,
    category: 'Collections',
    description: 'Track interesting open-source projects.'
  },
  {
    name: 'Skill Learning',
    href: '/tracker/skill-learning',
    icon: Brain,
    category: 'Personal Growth',
    description: 'Plan and track your learning journey.'
  },
  {
    name: 'College Finder',
    href: '/tracker/college-finder',
    icon: School,
    category: 'Personal Growth',
    description: 'Track applications and research.'
  },
  {
    name: 'Gamification',
    href: '/tracker/gamification',
    icon: Trophy,
    category: 'Gamification',
    description: 'View your progress, levels, and streaks.'
  },
];

    