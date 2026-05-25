import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, CheckCircle, RefreshCw, Bookmark } from 'lucide-react';
import { Flashcard } from '../../types';

interface FlashcardDeckProps {
  flashcards: Flashcard[];
}

export default function FlashcardDeck({ flashcards: initialFlashcards }: FlashcardDeckProps) {
  const [cards, setCards] = useState<Flashcard[]>(initialFlashcards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const activeCard = cards[currentIndex];

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 150);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev - 1);
      }, 150);
    }
  };

  const toggleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const toggleLearned = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = [...cards];
    updated[currentIndex].learned = !updated[currentIndex].learned;
    setCards(updated);
  };

  const restartDeck = () => {
    setCards(cards.map(c => ({ ...c, learned: false })));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const learnedCount = cards.filter(c => c.learned).length;

  if (cards.length === 0) {
    return (
      <div className="p-6 text-center text-slate-400 bg-slate-900/40 rounded-xl border border-slate-800">
        No flashcards available.
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto p-4 flex flex-col items-center">
      {/* Deck stats header */}
      <div className="w-full flex justify-between items-center text-xs text-slate-400 mb-3 px-1">
        <span className="flex items-center gap-1.5 bg-slate-900/60 py-1 px-2.5 rounded-full border border-slate-800">
          <Bookmark className="w-3.5 h-3.5 text-cyan-400" />
          Category: <strong className="text-slate-200">{activeCard.category || 'General'}</strong>
        </span>
        <span>
          Learned: <strong className="text-cyan-400">{learnedCount}</strong> / {cards.length}
        </span>
      </div>

      {/* Main Flashcard Container with CSS 3D Flipping */}
      <div className="w-full h-64 cursor-pointer relative" style={{ perspective: '1000px' }} onClick={toggleFlip}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            className="w-full h-full relative duration-500 rounded-2xl border transition-all"
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              borderColor: activeCard.learned ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 255, 255, 0.08)',
            }}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          >
            {/* FRONT side of Card */}
            <div
              className="absolute inset-0 w-full h-full rounded-2xl p-6 flex flex-col justify-between bg-slate-950/80 backdrop-blur-md shadow-glass"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-cyan-400/80 tracking-wider">FRONT</span>
                <button
                  onClick={toggleLearned}
                  className={`p-1 rounded-lg border transition-colors ${
                    activeCard.learned
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40'
                  }`}
                  title="Mark as learned"
                >
                  <CheckCircle className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 flex items-center justify-center text-center px-2 py-4">
                <p className="text-lg md:text-xl font-medium leading-relaxed text-slate-100 select-none">
                  {activeCard.question}
                </p>
              </div>

              <p className="text-center text-[10px] text-slate-500 select-none">
                Click/Tap to Flip
              </p>
            </div>

            {/* BACK side of Card */}
            <div
              className="absolute inset-0 w-full h-full rounded-2xl p-6 flex flex-col justify-between bg-slate-900/90 border border-slate-800 shadow-glass"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-purple-400/80 tracking-wider">BACK</span>
                <span className="text-[10px] bg-slate-800/80 text-slate-400 py-0.5 px-2 rounded-full">
                  Answer
                </span>
              </div>

              <div className="flex-1 flex items-center justify-center text-center overflow-y-auto px-2 py-3 scrollbar-thin">
                <p className="text-sm md:text-base leading-relaxed text-slate-200 select-none">
                  {activeCard.answer}
                </p>
              </div>

              <p className="text-center text-[10px] text-slate-500 select-none">
                Click/Tap to Flip Back
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigators and controllers */}
      <div className="w-full flex justify-between items-center mt-5">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800 hover:text-cyan-400 transition-all flex items-center gap-1 text-sm font-medium"
        >
          <ChevronLeft className="w-4 h-4" /> Prev
        </button>

        <span className="text-xs text-slate-400 bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-800">
          {currentIndex + 1} / {cards.length}
        </span>

        {currentIndex === cards.length - 1 ? (
          <button
            onClick={restartDeck}
            className="p-2 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-950/40 transition-all flex items-center gap-1.5 text-sm font-medium animate-pulse"
          >
            <RefreshCw className="w-4 h-4" /> Reset
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={currentIndex === cards.length - 1}
            className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800 hover:text-cyan-400 transition-all flex items-center gap-1 text-sm font-medium"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
