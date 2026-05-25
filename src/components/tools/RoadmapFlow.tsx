import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, Clock, Flame, ChevronRight, MessageSquare, Compass } from 'lucide-react';
import { RoadmapNode } from '../../types';

interface RoadmapFlowProps {
  nodes: RoadmapNode[];
  topic: string;
  onStudyMilestone: (milestoneTitle: string) => void;
}

export default function RoadmapFlow({ nodes: initialNodes, topic, onStudyMilestone }: RoadmapFlowProps) {
  const [nodes, setNodes] = useState<RoadmapNode[]>(initialNodes);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(initialNodes[0]?.id || null);

  const toggleComplete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNodes(
      nodes.map((node) => (node.id === id ? { ...node, completed: !node.completed } : node))
    );
  };

  const activeNode = nodes.find((n) => n.id === selectedNodeId);

  const totalCompleted = nodes.filter((n) => n.completed).length;
  const progressPercent = Math.round((totalCompleted / nodes.length) * 100);

  return (
    <div className="w-full bg-slate-950/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-glass relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6 pb-4 border-b border-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-cyan-400 font-semibold uppercase tracking-wider block">LEARNING TIMELINE</span>
            <h3 className="text-base font-bold text-slate-100">{topic}</h3>
          </div>
        </div>

        <div className="w-full md:w-auto flex items-center gap-3">
          <div className="flex-1 md:w-32 bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-cyan-500 to-violet-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
            {progressPercent}% Done
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Side: Milestones List */}
        <div className="md:col-span-5 space-y-2">
          {nodes.map((node, index) => {
            const isSelected = node.id === selectedNodeId;
            const isCompleted = node.completed;

            return (
              <div
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-900 border-cyan-500/40 shadow-neon-cyan'
                    : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70 hover:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <button
                    onClick={(e) => toggleComplete(node.id, e)}
                    className="text-slate-400 hover:text-cyan-400 transition-colors shrink-0"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="overflow-hidden">
                    <span className="text-[10px] text-slate-500 font-medium block">
                      STEP {index + 1}
                    </span>
                    <span
                      className={`text-sm truncate block font-medium ${
                        isCompleted ? 'text-slate-400 line-through' : 'text-slate-200'
                      }`}
                    >
                      {node.title.replace(/^\d+\.\s*/, '')}
                    </span>
                  </div>
                </div>

                <ChevronRight
                  className={`w-4 h-4 text-slate-500 transition-transform ${
                    isSelected ? 'translate-x-0.5 text-cyan-400' : ''
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Right Side: Step Details View */}
        <div className="md:col-span-7">
          <AnimatePresence mode="wait">
            {activeNode ? (
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="bg-slate-900/60 border border-slate-850 p-5 rounded-2xl h-full flex flex-col justify-between"
              >
                <div>
                  {/* Metadata tags */}
                  <div className="flex flex-wrap gap-2 mb-3.5">
                    <span className="flex items-center gap-1 text-[10px] font-semibold bg-slate-950 text-slate-300 py-1 px-2.5 rounded-md border border-slate-800">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" /> {activeNode.duration}
                    </span>
                    <span
                      className={`text-[10px] font-semibold py-1 px-2.5 rounded-md border ${
                        activeNode.difficulty === 'Beginner'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : activeNode.difficulty === 'Intermediate'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                      }`}
                    >
                      {activeNode.difficulty}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-100 mb-2">{activeNode.title}</h4>
                  <p className="text-xs text-slate-350 leading-relaxed mb-4">{activeNode.description}</p>

                  <div className="border-t border-slate-800/80 pt-3">
                    <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-2">
                      Core Subjects & Activities
                    </span>
                    <ul className="space-y-1.5">
                      {activeNode.resources.map((res, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-center gap-2">
                          <Flame className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                          <span>{res}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-900 flex justify-end">
                  <button
                    onClick={() => onStudyMilestone(activeNode.title)}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-violet-600 hover:bg-violet-500 text-slate-100 flex items-center gap-1.5 shadow-neon-purple active:scale-95 transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Study Milestone with AI
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                Select a milestone step to view details.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
