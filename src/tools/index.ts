import { GoogleGenerativeAI } from '@google/generative-ai';
import { Flashcard, QuizQuestion, RoadmapNode } from '../types';
import { generateId } from '../utils/helpers';

// Quick utility to get the active API Key
const getApiKey = (): string => {
  return import.meta.env.VITE_GEMINI_API_KEY || '';
};

/**
 * Summarizes an extensive text block into structured, bulleted markdown study notes.
 */
export async function summarizeText(text: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Gemini API key is not configured.');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
  You are an expert academic summarizer. Take the following text and convert it into high-yield, structured study notes.
  
  Guidelines:
  1. Use clear, nested heading structures (H2, H3).
  2. Synthesize concepts into punchy bullet points.
  3. Use bolding to highlight critical vocabularies, formulas, or concepts.
  4. Include a "Key Takeaways" summary box at the end.
  5. If the text has code, include beautifully formatted code blocks.
  
  Text to summarize:
  ---
  ${text}
  ---
  `;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text() || 'Failed to generate summary.';
  } catch (error: any) {
    console.error('Error executing summarizeText tool:', error);
    throw new Error(`Summary generation failed: ${error.message || error}`);
  }
}

/**
 * Dynamically generates interactive flashcards (Q&A) on any topic.
 */
export async function generateFlashcards(topic: string): Promise<Flashcard[]> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Gemini API key is not configured.');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: { responseMimeType: 'application/json' },
  });

  const prompt = `
  Generate a set of exactly 6 highly effective flashcards for studying the following topic: "${topic}".
  Return your response as a valid JSON array of objects. Do not include any markdown styling or extra text.
  
  JSON Schema:
  Array<{
    "question": "A concise, thought-provoking study question",
    "answer": "A clear, detailed explanation/answer",
    "category": "A single word sub-topic for categorization"
  }>
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);
    
    return parsed.map((card: any) => ({
      id: generateId(),
      question: card.question,
      answer: card.answer,
      category: card.category || topic,
      learned: false,
    }));
  } catch (error: any) {
    console.error('Error executing generateFlashcards tool:', error);
    // Fallback flashcards in case of failure
    return [
      {
        id: generateId(),
        question: `What is the core concept of ${topic}?`,
        answer: `This is a placeholder answer. Gemini was unable to compile the flashcards. Check console errors.`,
        category: topic,
        learned: false,
      }
    ];
  }
}

/**
 * Dynamically generates a multiple-choice quiz on any topic.
 */
export async function createQuiz(topic: string): Promise<QuizQuestion[]> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Gemini API key is not configured.');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: { responseMimeType: 'application/json' },
  });

  const prompt = `
  Generate a multiple-choice quiz with exactly 5 challenging questions to test understanding on: "${topic}".
  Return your response as a valid JSON array of objects. Do not include markdown blocks.
  
  JSON Schema:
  Array<{
    "question": "The question text, clear and academic",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0-indexed number (0, 1, 2, or 3) representing the index of the correct answer,
    "explanation": "A thorough explanation of why the correct answer is right, and why others are wrong."
  }>
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);

    return parsed.map((q: any) => ({
      id: generateId(),
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));
  } catch (error: any) {
    console.error('Error executing createQuiz tool:', error);
    // Fallback quiz in case of failure
    return [
      {
        id: generateId(),
        question: `Failed to load a quiz for "${topic}". Would you like to try again?`,
        options: ['Yes', 'No', 'Maybe', 'Check Connection'],
        correctIndex: 0,
        explanation: `Ensure your Gemini API key is valid and you have an active network connection.`,
      }
    ];
  }
}

/**
 * Fact-checks a query using Gemini, returning structured definition + bullet points.
 */
export async function knowledgeLookup(query: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Gemini API key is not configured.');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
  Perform a deep-dive knowledge lookup for the following term or concept: "${query}".
  Answer as a concise, highly-grounded encyclopedia.
  
  Include:
  1. **Definition**: 2-sentence formal definition.
  2. **Core Insights**: 3 highly specific bullet points with key facts.
  3. **Real-world Application**: 1 interesting example of how it is applied.
  
  Use elegant, formatted Markdown. Keep it compact yet highly premium.
  `;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text() || 'No data found.';
  } catch (error: any) {
    console.error('Error executing knowledgeLookup tool:', error);
    throw new Error(`Knowledge lookup failed: ${error.message || error}`);
  }
}

/**
 * Dynamically designs a customized learning roadmap/milestones for a complex subject.
 */
export async function generateRoadmap(topic: string): Promise<RoadmapNode[]> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Gemini API key is not configured.');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: { responseMimeType: 'application/json' },
  });

  const prompt = `
  Design a comprehensive 4-step sequential study roadmap for mastering the topic: "${topic}".
  Return your response as a valid JSON array of objects representing learning milestones.
  
  JSON Schema:
  Array<{
    "title": "Clear milestone name (e.g. 1. Foundations of X)",
    "description": "Short explanation of what the student will learn in this step.",
    "duration": "Suggested study time (e.g. 4 Hours, 2 Days, 1 Week)",
    "difficulty": "Beginner" | "Intermediate" | "Advanced",
    "resources": ["Key sub-topic A", "Key sub-topic B", "Recommended exercise C"]
  }>
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);

    return parsed.map((node: any) => ({
      id: generateId(),
      title: node.title,
      description: node.description,
      duration: node.duration,
      difficulty: node.difficulty || 'Beginner',
      resources: node.resources || [],
      completed: false,
    }));
  } catch (error: any) {
    console.error('Error executing generateRoadmap tool:', error);
    // Fallback roadmap in case of failure
    return [
      {
        id: generateId(),
        title: `1. Foundations of ${topic}`,
        description: `Introductory guide to getting started with ${topic}.`,
        duration: '1 Hour',
        difficulty: 'Beginner',
        resources: ['Overview of concepts', 'Basic reading materials'],
        completed: false,
      }
    ];
  }
}
