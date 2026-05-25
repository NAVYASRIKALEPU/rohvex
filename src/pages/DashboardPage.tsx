import { Play, Flame, Layers, BookOpen, Clock, Activity, CalendarDays, Key, Sparkles, Terminal } from 'lucide-react';
import StreakTracker from '../components/dashboard/StreakTracker';
import PomodoroWidget from '../components/dashboard/PomodoroWidget';
import { Note, StudyHistory } from '../types';

interface DashboardPageProps {
  notes: Note[];
  streak: number;
  studyHistory: StudyHistory[];
  onTriggerAction: (promptPrefix: string) => void;
  onTimerComplete: (sessionType: string) => void;
}

export default function DashboardPage({
  notes,
  streak,
  studyHistory,
  onTriggerAction,
  onTimerComplete,
}: DashboardPageProps) {
  const stats = [
    {
      label: 'Study Library',
      value: `${notes.length} Notes`,
      desc: 'Active study sheets saved',
      icon: <BookOpen className="w-5 h-5 text-cyan-400" />,
    },
    {
      label: 'Focus Streak',
      value: `${streak} Days`,
      desc: 'Protect consecutive streak',
      icon: <Flame className="w-5 h-5 text-amber-500" />,
    },
    {
      label: 'Achievements',
      value: `${studyHistory.length} Sessions`,
      desc: 'Quizzes & timer metrics',
      icon: <Layers className="w-5 h-5 text-violet-500" />,
    },
  ];

  return (
    <div className="space-y-6 select-none max-h-[calc(100vh-80px)] overflow-y-auto pr-1 scrollbar-thin">
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-slate-950/30 p-5 rounded-2xl border border-slate-900 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl" />
        <div className="z-10">
          <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> CONTROL DECK
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-100">Welcome Back, Learner</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-lg leading-relaxed">
            Ready for focus? Select a hot key launcher, start the Chrono, or consult the AI workspace to master new domains.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl text-xs z-10 font-bold text-slate-200">
          <Terminal className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>NeuroFlow Agent v1.0.0</span>
        </div>
      </div>

      {/* Primary widgets: Streak & Pomodoro widgets */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-4 space-y-5">
          <StreakTracker />
          <PomodoroWidget onTimerComplete={onTimerComplete} />
        </div>

        {/* Central Dashboard area: Quick stats and Recent history logs */}
        <div className="md:col-span-8 space-y-5">
          {/* Key Indicators Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-slate-950/65 border border-slate-800/80 rounded-2xl p-4.5 shadow-glass flex flex-col justify-between group hover:border-slate-700 transition-colors"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {stat.label}
                  </span>
                  <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-850">
                    {stat.icon}
                  </div>
                </div>
                <div>
                  <span className="text-lg font-black font-mono text-slate-100 tracking-tight block">
                    {stat.value}
                  </span>
                  <span className="text-[9px] text-slate-500 font-medium block mt-1">
                    {stat.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Study Launcher Shortcuts */}
          <div className="bg-slate-950/65 border border-slate-800/80 rounded-2xl p-5 shadow-glass">
            <h3 className="text-xs font-bold text-slate-350 tracking-wider uppercase mb-3.5 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-cyan-400" />
              Quick Study Launcher
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => onTriggerAction('Create an interactive quiz on: ')}
                className="p-3 text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-850/80 hover:border-slate-800 rounded-xl flex items-center gap-3 transition-all group active:scale-98"
              >
                <div className="p-2 rounded-lg bg-cyan-950/30 border border-cyan-500/20 text-cyan-400 group-hover:scale-105 transition-transform shrink-0">
                  <Play className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Generate Custom Quiz</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">MCQs generated dynamically by AI</span>
                </div>
              </button>

              <button
                onClick={() => onTriggerAction('Generate flashcards for: ')}
                className="p-3 text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-850/80 hover:border-slate-800 rounded-xl flex items-center gap-3 transition-all group active:scale-98"
              >
                <div className="p-2 rounded-lg bg-violet-950/30 border border-violet-500/20 text-violet-400 group-hover:scale-105 transition-transform shrink-0">
                  <Play className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Create Memory Cards</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">Study sets on any concept or term</span>
                </div>
              </button>

              <button
                onClick={() => onTriggerAction('Design an interactive study roadmap for: ')}
                className="p-3 text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-850/80 hover:border-slate-800 rounded-xl flex items-center gap-3 transition-all group active:scale-98"
              >
                <div className="p-2 rounded-lg bg-pink-950/30 border border-pink-500/20 text-pink-400 group-hover:scale-105 transition-transform shrink-0">
                  <Play className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Draft Study Roadmaps</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">Generates milestone timelines to study</span>
                </div>
              </button>

              <button
                onClick={() => onTriggerAction('Summarize this study text:\n\n')}
                className="p-3 text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-850/80 hover:border-slate-800 rounded-xl flex items-center gap-3 transition-all group active:scale-98"
              >
                <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 group-hover:scale-105 transition-transform shrink-0">
                  <Play className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Synthesize Lecture Text</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">Summarize transcript/article into notes</span>
                </div>
              </button>
            </div>
          </div>

          {/* Activity Logs & History */}
          <div className="bg-slate-950/65 border border-slate-800/80 rounded-2xl p-5 shadow-glass">
            <h3 className="text-xs font-bold text-slate-350 tracking-wider uppercase mb-3.5 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
              Recent Activity logs
            </h3>

            {studyHistory.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs flex items-center justify-center gap-2">
                <CalendarDays className="w-4 h-4 text-slate-600" />
                <span>No activities recorded yet. Complete quizzes or focus blocks!</span>
              </div>
            ) : (
              <div className="space-y-3 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                {studyHistory.map((hist) => (
                  <div
                    key={hist.id}
                    className="p-3 rounded-xl bg-slate-900/40 border border-slate-850/80 text-xs flex justify-between items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1 rounded-lg border ${
                        hist.type === 'quiz'
                          ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400'
                          : hist.type === 'pomodoro'
                          ? 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                          : hist.type === 'roadmap'
                          ? 'bg-pink-500/10 border-pink-500/25 text-pink-400'
                          : 'bg-violet-500/10 border-violet-500/25 text-violet-400'
                      }`}>
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <strong className="text-slate-200 font-bold block">{hist.title}</strong>
                        <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{hist.detail}</span>
                      </div>
                    </div>

                    <span className="text-[9px] text-slate-550 font-bold whitespace-nowrap bg-slate-950 px-2 py-1 rounded border border-slate-900">
                      {new Date(hist.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
