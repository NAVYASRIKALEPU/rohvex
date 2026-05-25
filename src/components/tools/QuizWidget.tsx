import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Award, RotateCcw, ArrowRight, BookOpen } from 'lucide-react';
import { QuizQuestion } from '../../types';
import { celebrateCompletion } from '../../utils/helpers';

interface QuizWidgetProps {
  questions: QuizQuestion[];
  topic: string;
}

export default function QuizWidget({ questions, topic }: QuizWidgetProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const activeQuestion = questions[currentIndex];

  const handleOptionSelect = (optionIndex: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIndex);
    setIsAnswered(true);

    const correct = optionIndex === activeQuestion.correctIndex;
    if (correct) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      const finalScore = score + (selectedOption === activeQuestion.correctIndex ? 1 : 0);
      if (finalScore >= 4) {
        celebrateCompletion();
      }
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-950/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-glass relative overflow-hidden">
      {/* Background neon orb */}
      <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full bg-violet-600/10 blur-2xl" />
      <div className="absolute -bottom-16 -left-16 w-32 h-32 rounded-full bg-cyan-600/10 blur-2xl" />

      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="relative z-10"
          >
            {/* Progress header */}
            <div className="flex justify-between items-center text-xs text-slate-400 mb-4">
              <span className="bg-slate-900 border border-slate-800 py-1 px-2.5 rounded-full uppercase tracking-wider font-semibold text-cyan-400">
                Quiz: {topic.substring(0, 20)}{topic.length > 20 ? '...' : ''}
              </span>
              <span>
                Question <strong className="text-slate-100">{currentIndex + 1}</strong> of {questions.length}
              </span>
            </div>

            {/* Question Text */}
            <h3 className="text-base md:text-lg font-medium text-slate-100 mb-5 leading-relaxed">
              {activeQuestion.question}
            </h3>

            {/* Options grid */}
            <div className="space-y-3 mb-5">
              {activeQuestion.options.map((option, idx) => {
                let buttonStyle = 'bg-slate-900/50 hover:bg-slate-900 border-slate-800 text-slate-300';
                let icon = null;

                if (isAnswered) {
                  if (idx === activeQuestion.correctIndex) {
                    // Always show correct in green
                    buttonStyle = 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-medium';
                    icon = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
                  } else if (idx === selectedOption) {
                    // Show chosen incorrect in red
                    buttonStyle = 'bg-rose-500/10 border-rose-500 text-rose-300';
                    icon = <XCircle className="w-5 h-5 text-rose-400 shrink-0" />;
                  } else {
                    buttonStyle = 'bg-slate-950/30 border-slate-900/80 text-slate-500 opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleOptionSelect(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm transition-all duration-200 select-none ${buttonStyle}`}
                  >
                    <span>{option}</span>
                    {icon}
                  </button>
                );
              })}
            </div>

            {/* Explanation box */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 mb-5 text-xs text-slate-300 flex gap-3 leading-relaxed"
              >
                <BookOpen className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-100 block mb-1">Explanation:</strong>
                  {activeQuestion.explanation}
                </div>
              </motion.div>
            )}

            {/* Footer triggers */}
            <div className="flex justify-end">
              {isAnswered && (
                <button
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold flex items-center gap-1.5 transition-all shadow-neon-cyan active:scale-95"
                >
                  {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}{' '}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6 relative z-10"
          >
            <div className="w-16 h-16 bg-gradient-to-tr from-cyan-500 to-violet-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-neon-purple">
              <Award className="w-9 h-9 text-slate-950" />
            </div>

            <h2 className="text-2xl font-bold text-slate-100 mb-2">Quiz Completed!</h2>
            <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">
              You scored <span className="text-cyan-400 font-bold text-lg">{score}</span> out of{' '}
              <span className="text-slate-200 font-bold">{questions.length}</span> questions on{' '}
              <strong>{topic}</strong>.
            </p>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 max-w-md mx-auto mb-8 text-sm text-slate-300">
              {score === questions.length ? (
                <p>🏆 Perfect Score! You have absolutely mastered this material. Exceptional work!</p>
              ) : score >= 4 ? (
                <p>✨ Excellent Job! You have a solid grasp of this topic. Just a few items to refine.</p>
              ) : score >= 2 ? (
                <p>⚡ Good effort! A bit of additional review and note-taking will help lock this concept in.</p>
              ) : (
                <p>📚 Keep studying! Re-read the notes, review flashcards, and let the AI tutor explain the foundations.</p>
              )}
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={handleReset}
                className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-900 text-sm font-semibold flex items-center gap-1.5 transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Retake Quiz
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
