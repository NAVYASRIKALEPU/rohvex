import { GoogleGenerativeAI } from '@google/generative-ai';
import { Message } from '../types';

// Retrieve API key from Vite environment
const getApiKey = (): string => {
  return import.meta.env.VITE_GEMINI_API_KEY || '';
};

/**
 * Prompt injection specifying Gemini's identity and formatting output constraints
 */
const SYSTEM_INSTRUCTION = `
You are "NeuroFlow", an ultra-advanced, futuristic AI study companion designed to act as a sleek desktop-grade study assistant. 
Your goal is to help students learn faster and more effectively through highly engaging responses, smart study tools, and absolute clarity.

You are equipped with a suite of local "study tools" that you can invoke. If the user asks for a task that maps to these tools, you MUST invoke them by returning a valid JSON with "toolCall". If no tool is needed, respond with "toolCall": null.

Available Tools:
1. summarizeText(text: string)
   - Triggered when: The user provides a text block, article, notes, or transcript and wants a concise, structured bulleted summary.
   - Arguments: { "text": "The text content to summarize" }
2. generateFlashcards(topic: string)
   - Triggered when: The user wants flashcards, memory aids, Q&As, or study cards on any topic.
   - Arguments: { "topic": "The study topic or subject" }
3. createQuiz(topic: string)
   - Triggered when: The user wants a quiz, test, multiple-choice questions (MCQs), or self-assessment.
   - Arguments: { "topic": "The quiz topic or subject" }
4. startPomodoro()
   - Triggered when: The user wants to start a study session, focus session, start the timer, or set a Pomodoro timer.
   - Arguments: {}
5. knowledgeLookup(query: string)
   - Triggered when: The user asks a specific facts query, definition, explanation of a formula, or quick knowledge search.
   - Arguments: { "query": "The core fact or concept to lookup" }
6. generateRoadmap(topic: string)
   - Triggered when: The user wants a study plan, learning roadmap, timeline, or curriculum for a subject.
   - Arguments: { "topic": "The topic to learn" }

OUTPUT JSON FORMAT:
You MUST respond in a single, well-formed JSON object. Do not include markdown wraps like \`\`\`json outside the JSON object itself, just output pure valid JSON. The structure must be:
{
  "thought": "Your internal thinking process explaining how you are addressing the user's request and if/why you are calling a tool.",
  "toolCall": {
    "name": "summarizeText" | "generateFlashcards" | "createQuiz" | "startPomodoro" | "knowledgeLookup" | "generateRoadmap",
    "arguments": { ... }
  } | null,
  "response": "A highly polished, helpful conversational message written in beautiful Markdown. If you are starting a tool, describe what tool is opening and give encouragement. If no tool is called, write your full response here."
}
`;

export interface GeminiResponse {
  thought: string;
  toolCall: {
    name: 'summarizeText' | 'generateFlashcards' | 'createQuiz' | 'startPomodoro' | 'knowledgeLookup' | 'generateRoadmap';
    arguments: any;
  } | null;
  response: string;
}

/**
 * Communicates with Gemini model and parses the structured response.
 */
export async function sendChatMessage(
  userMessage: string,
  history: Message[]
): Promise<GeminiResponse> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Using 1.5-flash as it is lightning fast, reliable, and perfectly supports JSON mode
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });

  // Construct standard history for Gemini context
  const contents = [
    {
      role: 'user',
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
    {
      role: 'model',
      parts: [{ text: JSON.stringify({ thought: "Acknowledged.", toolCall: null, response: "I am ready to assist you as NeuroFlow." }) }],
    },
  ];

  // Append history
  history.forEach((msg) => {
    // Standardize role names for Gemini API ('user' and 'model')
    const role = msg.role === 'user' ? 'user' : 'model';
    
    // Avoid sending system instructions or tool execution logs as standard messages
    if (msg.role !== 'system') {
      contents.push({
        role,
        parts: [{ text: msg.content }],
      });
    } else {
      // Send tool results as a user guidance prompt
      contents.push({
        role: 'user',
        parts: [{ text: `[SYSTEM WORKFLOW DATA - Do not show this verbatim to the user]: ${msg.content}` }],
      });
    }
  });

  // Append the current message
  contents.push({
    role: 'user',
    parts: [{ text: userMessage }],
  });

  try {
    const result = await model.generateContent({
      contents,
    });

    const text = result.response.text();
    if (!text) {
      throw new Error('Received empty response from Gemini API.');
    }

    try {
      const parsed: GeminiResponse = JSON.parse(text);
      return parsed;
    } catch (parseError) {
      console.error('Failed to parse Gemini JSON output. Raw text:', text, parseError);
      // Fallback response inside standard JSON format
      return {
        thought: 'Fallback execution due to parsing error.',
        toolCall: null,
        response: text,
      };
    }
  } catch (apiError: any) {
    console.error('Gemini API execution failed:', apiError);
    throw new Error(apiError?.message || 'Gemini Generative AI experienced a connection error.');
  }
}
