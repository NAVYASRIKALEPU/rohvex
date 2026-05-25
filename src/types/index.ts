export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: string;
  toolCall?: ToolCall;
  toolResult?: ToolResult;
}

export interface ToolCall {
  name: 'summarizeText' | 'generateFlashcards' | 'createQuiz' | 'startPomodoro' | 'knowledgeLookup' | 'generateRoadmap';
  arguments: any;
}

export interface ToolResult {
  name: string;
  success: boolean;
  data: any;
  error?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
  isAiGenerated?: boolean;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  category?: string;
  learned?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  topic: string;
  questions: QuizQuestion[];
  score?: number;
  completed?: boolean;
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  resources: string[];
  completed?: boolean;
}

export interface Roadmap {
  id: string;
  topic: string;
  nodes: RoadmapNode[];
}

export type ThemeType = 'cyan' | 'violet' | 'emerald';

export interface StudyHistory {
  id: string;
  type: 'quiz' | 'flashcards' | 'pomodoro' | 'note' | 'roadmap';
  title: string;
  timestamp: string;
  detail: string;
}
