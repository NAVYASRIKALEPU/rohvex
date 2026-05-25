import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Coffee, Timer, Settings } from 'lucide-react';
import { formatDuration } from '../../utils/helpers';

interface PomodoroWidgetProps {
  onTimerComplete?: (sessionType: string) => void;
}

export default function PomodoroWidget({ onTimerComplete }: PomodoroWidgetProps) {
  const [sessionType, setSessionType] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [duration, setDuration] = useState(25 * 60); // 25 minutes default
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Custom durations (editable)
  const [focusInput, setFocusInput] = useState(25);
  const [shortBreakInput, setShortBreakInput] = useState(5);
  const [longBreakInput, setLongBreakInput] = useState(15);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync settings inputs with durations
  useEffect(() => {
    let targetMins = 25;
    if (sessionType === 'focus') targetMins = focusInput;
    else if (sessionType === 'shortBreak') targetMins = shortBreakInput;
    else if (sessionType === 'longBreak') targetMins = longBreakInput;

    const targetSecs = targetMins * 60;
    setDuration(targetSecs);
    setTimeLeft(targetSecs);
    setIsRunning(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionType, focusInput, shortBreakInput, longBreakInput]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            triggerAlarm();
            if (onTimerComplete) {
              onTimerComplete(sessionType);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, sessionType]);

  // Synthesizes a futuristic cyberbell beep alarm when completed
  const triggerAlarm = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const playBeep = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        
        gain.gain.setValueAtTime(0, ctx.currentTime + start);
        gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      // Play elegant triple chime arpeggio (C5 -> E5 -> G5)
      playBeep(523.25, 0, 0.6);   // C5
      playBeep(659.25, 0.25, 0.6); // E5
      playBeep(783.99, 0.5, 0.8);  // G5
    } catch (e) {
      console.warn('Audio Context failed to play synth audio alarm:', e);
    }
  };

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(duration);
  };

  // SVG parameters
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = timeLeft / duration;
  const strokeDashoffset = circumference * (1 - progressPercent);

  return (
    <div className="bg-slate-950/65 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-glass relative select-none">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-semibold uppercase tracking-wider">
          <Timer className="w-4 h-4" />
          <span>Focus Chrono</span>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`p-1.5 rounded-lg border transition-all ${
            showSettings
              ? 'bg-slate-900 border-cyan-500/50 text-cyan-400 shadow-neon-cyan'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
          title="Custom intervals"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>

      {!showSettings ? (
        <div className="flex flex-col items-center">
          {/* Main Visual Clock Ring */}
          <div className="relative w-36 h-36 flex items-center justify-center mb-4.5">
            <svg className="w-full h-full transform -rotate-90">
              {/* Back track ring */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-slate-900 fill-none"
                strokeWidth="7"
              />
              {/* Animated progress ring */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className={`fill-none transition-all duration-300 ${
                  sessionType === 'focus'
                    ? 'stroke-cyan-500 shadow-neon-cyan'
                    : 'stroke-violet-500 shadow-neon-purple'
                }`}
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>

            {/* In-ring text */}
            <div className="absolute text-center">
              <span className="text-2xl font-black font-mono tracking-tight text-slate-100">
                {formatDuration(timeLeft)}
              </span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400 block font-semibold mt-0.5">
                {sessionType === 'focus' ? 'Focus' : 'Break'}
              </span>
            </div>
          </div>

          {/* Quick presets buttons */}
          <div className="flex gap-1.5 w-full mb-4">
            <button
              onClick={() => setSessionType('focus')}
              className={`flex-1 py-1 px-2 text-[10px] font-semibold uppercase tracking-wider rounded-lg border transition-all flex items-center justify-center gap-1 ${
                sessionType === 'focus'
                  ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-neon-cyan'
                  : 'bg-slate-900/50 border-slate-850 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Timer className="w-3 h-3 shrink-0" /> Focus
            </button>
            <button
              onClick={() => setSessionType('shortBreak')}
              className={`flex-1 py-1 px-2 text-[10px] font-semibold uppercase tracking-wider rounded-lg border transition-all flex items-center justify-center gap-1 ${
                sessionType === 'shortBreak'
                  ? 'bg-violet-500/10 border-violet-500 text-violet-400 shadow-neon-purple'
                  : 'bg-slate-900/50 border-slate-850 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Coffee className="w-3 h-3 shrink-0" /> Break
            </button>
          </div>

          {/* Execution Controls */}
          <div className="flex justify-center items-center gap-3">
            <button
              onClick={handleReset}
              className="p-2.5 rounded-full bg-slate-900 border border-slate-850 text-slate-400 hover:text-slate-200 hover:bg-slate-850 active:scale-90 transition-all"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={handleStartPause}
              className={`p-3.5 rounded-full text-slate-950 hover:scale-105 active:scale-95 transition-all ${
                sessionType === 'focus'
                  ? 'bg-cyan-500 hover:bg-cyan-400 shadow-neon-cyan'
                  : 'bg-violet-500 hover:bg-violet-400 shadow-neon-purple'
              }`}
              title={isRunning ? 'Pause' : 'Start'}
            >
              {isRunning ? <Pause className="w-5 h-5 fill-slate-950" /> : <Play className="w-5 h-5 fill-slate-950" />}
            </button>

            <div className="p-2.5 text-transparent select-none cursor-default">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
        </div>
      ) : (
        /* Settings panel inside the widget */
        <div className="text-slate-300 text-xs py-1 space-y-3.5">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold border-b border-slate-900 pb-1.5 mb-2">
            <Settings className="w-3.5 h-3.5 text-cyan-400" /> Adjust Session Intervals (Min)
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Focus Duration:</span>
              <input
                type="number"
                min="1"
                max="120"
                value={focusInput}
                onChange={(e) => setFocusInput(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-14 bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-center font-mono focus:border-cyan-500 outline-none text-slate-100 text-xs"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Short Break:</span>
              <input
                type="number"
                min="1"
                max="60"
                value={shortBreakInput}
                onChange={(e) => setShortBreakInput(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-14 bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-center font-mono focus:border-cyan-500 outline-none text-slate-100 text-xs"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Long Break:</span>
              <input
                type="number"
                min="1"
                max="60"
                value={longBreakInput}
                onChange={(e) => setLongBreakInput(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-14 bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-center font-mono focus:border-cyan-500 outline-none text-slate-100 text-xs"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-1 border-t border-slate-900">
            <button
              onClick={() => {
                setShowSettings(false);
                setSessionType('focus');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all text-[10px] uppercase tracking-wider"
            >
              Apply Limits
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
