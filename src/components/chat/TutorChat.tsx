import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Send, Mic, MicOff, Trash2, Sparkles, Terminal } from 'lucide-react';
import { Message, Note, Flashcard, QuizQuestion, RoadmapNode } from '../../types';
import MessageBubble from './MessageBubble';
import QuickActions from './QuickActions';
import QuizWidget from '../tools/QuizWidget';
import FlashcardDeck from '../tools/FlashcardDeck';
import RoadmapFlow from '../tools/RoadmapFlow';
import { sendChatMessage } from '../../services/gemini';
import { createQuiz, generateFlashcards, generateRoadmap, summarizeText, knowledgeLookup } from '../../tools';
import { generateId } from '../../utils/helpers';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';

interface TutorChatProps {
  messages: Message[];
  onAppendMessage: (msg: Message) => void;
  onClearHistory: () => void;
  onSaveNote: (note: Note) => void;
  onTriggerPomodoro: () => void;
  onStudyMilestoneTriggered: (prompt: string) => void;
}

export default function TutorChat({
  messages,
  onAppendMessage,
  onClearHistory,
  onSaveNote,
  onTriggerPomodoro,
  onStudyMilestoneTriggered,
}: TutorChatProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentToolExecuting, setCurrentToolExecuting] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of the chat list
  const scrollToBottom = useCallback(() => {
    if (feedRef.current) {
      feedRef.current.scrollTo({
        top: feedRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  // Voice Speech Recognition Hook
  const { isListening, supported: voiceSupported, toggleListening } = useVoiceInput({
    onResult: (text) => {
      setInput((prev) => (prev ? prev + ' ' + text : text));
    },
    onError: (err) => {
      console.warn('Voice recognition error:', err);
    },
  });

  // Submit Prompts to Gemini
  const handleSubmit = async (textToSend: string) => {
    const prompt = textToSend.trim();
    if (!prompt) return;

    setInput('');
    
    // 1. Append user message
    const userMsgId = generateId();
    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    };
    onAppendMessage(userMessage);
    
    setIsLoading(true);
    setCurrentToolExecuting(null);

    try {
      // Collect current list including the newly appended message
      const chatHistory = [...messages, userMessage];
      
      // 2. Call Gemini Service
      const geminiResponse = await sendChatMessage(prompt, chatHistory);
      
      let finalAiContent = geminiResponse.response;
      let toolResultData: any = null;
      let toolSuccess = false;

      // 3. Handle Tool Executions
      if (geminiResponse.toolCall) {
        const { name, arguments: toolArgs } = geminiResponse.toolCall;
        setCurrentToolExecuting(name);

        try {
          if (name === 'summarizeText') {
            const summary = await summarizeText(toolArgs.text);
            toolResultData = summary;
            toolSuccess = true;
            finalAiContent += `\n\n### Generated Notes:\n${summary}`;
            
            // Automatically save generated summary to Study Notes library
            const newNote: Note = {
              id: generateId(),
              title: `Summary: ${prompt.substring(0, 20)}...`,
              content: summary,
              tags: ['AI-Summary', 'Study'],
              updatedAt: new Date().toISOString(),
              isAiGenerated: true,
            };
            onSaveNote(newNote);
          } 
          
          else if (name === 'generateFlashcards') {
            const cards: Flashcard[] = await generateFlashcards(toolArgs.topic);
            toolResultData = cards;
            toolSuccess = true;
          } 
          
          else if (name === 'createQuiz') {
            const quiz: QuizQuestion[] = await createQuiz(toolArgs.topic);
            toolResultData = quiz;
            toolSuccess = true;
          } 
          
          else if (name === 'startPomodoro') {
            onTriggerPomodoro();
            toolResultData = 'Timer started successfully';
            toolSuccess = true;
          } 
          
          else if (name === 'knowledgeLookup') {
            const answers = await knowledgeLookup(toolArgs.query);
            toolResultData = answers;
            toolSuccess = true;
            finalAiContent += `\n\n${answers}`;
          } 
          
          else if (name === 'generateRoadmap') {
            const nodes: RoadmapNode[] = await generateRoadmap(toolArgs.topic);
            toolResultData = nodes;
            toolSuccess = true;
          }
        } catch (toolError: any) {
          console.error(`Tool execution failed for ${name}:`, toolError);
          finalAiContent += `\n\n*Error running tool: ${toolError.message || toolError}*`;
        }
      }

      // 4. Append AI Response containing optionally parsed tool results
      const aiMessage: Message = {
        id: generateId(),
        role: 'model',
        content: finalAiContent,
        timestamp: new Date().toISOString(),
        toolCall: geminiResponse.toolCall || undefined,
        toolResult: geminiResponse.toolCall
          ? {
              name: geminiResponse.toolCall.name,
              success: toolSuccess,
              data: toolResultData,
            }
          : undefined,
      };

      onAppendMessage(aiMessage);
    } catch (apiError: any) {
      // Connection or invalid API keys
      onAppendMessage({
        id: generateId(),
        role: 'system',
        content: `Connection failed: ${apiError.message || apiError}. Make sure your VITE_GEMINI_API_KEY is configured in .env.`,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
      setCurrentToolExecuting(null);
    }
  };

  const handleSend = () => {
    handleSubmit(input);
  };

  const selectQuickAction = (prefix: string) => {
    setInput(prefix);
  };

  // Keyboard Shortcuts (Ctrl+Enter to send)
  useKeyboardShortcuts({
    'ctrl+enter': () => {
      if (input.trim() && !isLoading) {
        handleSubmit(input);
      }
    },
    'ctrl+/': () => {
      const inputEl = document.getElementById('chat-prompt-box');
      if (inputEl) inputEl.focus();
    }
  });

  return (
    <div className="w-full h-full flex flex-col justify-between bg-slate-950/20 rounded-2xl relative overflow-hidden">
      {/* Top Header */}
      <div className="flex justify-between items-center px-4 py-3 border-b border-slate-900 bg-slate-950/40">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="text-xs uppercase font-bold text-slate-350 tracking-wider">AI Interactive Tutor</span>
        </div>
        
        <button
          onClick={onClearHistory}
          disabled={messages.length === 0}
          className="p-1.5 rounded-lg border border-slate-850 bg-slate-900/60 text-slate-400 hover:text-rose-400 hover:border-rose-500/20 disabled:opacity-40 transition-colors"
          title="Clear chat feed"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages Feed View */}
      <div
        ref={feedRef}
        className="flex-1 overflow-y-auto px-4 py-5 space-y-4 scrollbar-thin max-h-[calc(100vh-275px)] min-h-[40vh]"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-4 mt-6">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/30 border border-cyan-500/25 flex items-center justify-center text-cyan-400 animate-float">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-200">Welcome to NeuroFlow workspace!</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1 mb-4 leading-relaxed">
                I am your academic study companion. I can generate roadmaps, create interactive quizzes, write flashcards, summarize long materials, or assist with focus intervals.
              </p>
            </div>
            
            <div className="w-full max-w-md">
              <QuickActions onSelectAction={selectQuickAction} />
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const hasToolResult = msg.toolResult && msg.toolResult.success;
            const toolName = msg.toolCall?.name;

            return (
              <div key={msg.id} className="space-y-4">
                {/* Standard Message Bubble */}
                <MessageBubble message={msg} />

                {/* Render Interactive Tool Widget in-line if success */}
                {hasToolResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="pl-10 pr-4 py-2 w-full"
                  >
                    {toolName === 'createQuiz' && (
                      <QuizWidget
                        questions={msg.toolResult!.data}
                        topic={msg.toolCall!.arguments.topic}
                      />
                    )}
                    {toolName === 'generateFlashcards' && (
                      <FlashcardDeck flashcards={msg.toolResult!.data} />
                    )}
                    {toolName === 'generateRoadmap' && (
                      <RoadmapFlow
                        nodes={msg.toolResult!.data}
                        topic={msg.toolCall!.arguments.topic}
                        onStudyMilestone={(milestoneTitle) => {
                          onStudyMilestoneTriggered(
                            `Please provide a deep-dive academic study tutorial explaining the concepts in: "${milestoneTitle}" for ${msg.toolCall!.arguments.topic}`
                          );
                        }}
                      />
                    )}
                  </motion.div>
                )}
              </div>
            );
          })
        )}

        {/* Loading / Writing Anim state */}
        {isLoading && (
          <div className="flex gap-3 justify-start items-center pl-1">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/40 border border-cyan-500/25 flex items-center justify-center text-cyan-400 animate-pulse shrink-0">
              <Terminal className="w-4 h-4" />
            </div>
            <div className="bg-slate-950/50 border border-slate-900 rounded-2xl p-3.5 flex items-center gap-3">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-bounce [animation-delay:0.4s]" />
              </div>
              <span className="text-[10px] text-slate-400 font-medium">
                {currentToolExecuting
                  ? `Executing Study Tool: ${currentToolExecuting}...`
                  : 'NeuroFlow thinking...'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Action Trigger Input Bar */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/40 space-y-3">
        {messages.length > 0 && (
          <div className="hidden sm:block pb-1">
            <QuickActions onSelectAction={selectQuickAction} />
          </div>
        )}

        <div className="flex gap-2 relative items-center">
          <textarea
            id="chat-prompt-box"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a study prompt (e.g. 'Make a quiz on mitochondria' or paste text to summarize)..."
            className="flex-1 bg-slate-950/80 border border-slate-850 hover:border-slate-800 focus:border-cyan-500 rounded-xl py-3 pl-4 pr-24 text-xs md:text-sm outline-none text-slate-100 placeholder-slate-500 resize-none font-sans scrollbar-none"
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />

          <div className="absolute right-3.5 flex items-center gap-1.5">
            {/* Voice Command Button */}
            <button
              onClick={toggleListening}
              className={`p-1.5 rounded-lg border transition-all ${
                isListening
                  ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title={!voiceSupported ? 'Voice not supported' : isListening ? 'Stop listening' : 'Start voice input'}
              disabled={!voiceSupported}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Submit Button */}
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="p-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-900 text-slate-950 disabled:text-slate-650 transition-all font-semibold active:scale-95 shadow-neon-cyan disabled:shadow-none"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 select-none">
          <span>💡 Press <kbd className="bg-slate-900 border border-slate-850 px-1 rounded">Ctrl</kbd>+<kbd className="bg-slate-900 border border-slate-850 px-1 rounded">Enter</kbd> to submit</span>
          <span>Focus Chrono triggers: Alt+P</span>
        </div>
      </div>
    </div>
  );
}
