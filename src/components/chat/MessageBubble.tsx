import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, MessageSquare, Terminal } from 'lucide-react';
import { Message } from '../../types';
import { formatDate } from '../../utils/helpers';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className={`flex w-full gap-3 ${isUser ? 'justify-end' : 'justify-start'} mb-4 group`}>
      {/* AI Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 self-start shadow-neon-cyan">
          <Terminal className="w-4 h-4" />
        </div>
      )}

      {/* Bubble box container */}
      <div className={`relative max-w-[85%] md:max-w-[75%] rounded-2xl p-4 border transition-all ${
        isUser
          ? 'bg-gradient-to-tr from-cyan-900/40 to-slate-900/60 border-cyan-500/20 text-slate-100 rounded-tr-none'
          : 'bg-slate-950/70 border-slate-850/80 text-slate-200 rounded-tl-none shadow-glass'
      }`}>
        
        {/* Copy floating actions */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex gap-1">
          <button
            onClick={handleCopy}
            className="p-1 rounded-md bg-slate-900 border border-slate-800 text-slate-450 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Copy message"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Content Renderers */}
        <div className="text-xs md:text-sm select-text leading-relaxed prose prose-invert max-w-none">
          {isUser ? (
            <p className="whitespace-pre-wrap select-text">{message.content}</p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0 select-text">{children}</p>,
                h1: ({ children }) => <h1 className="text-base font-bold text-cyan-400 mb-2 mt-1 select-text">{children}</h1>,
                h2: ({ children }) => <h2 className="text-sm font-bold text-cyan-400 mb-2 mt-1 select-text">{children}</h2>,
                h3: ({ children }) => <h3 className="text-xs font-bold text-violet-400 mb-1 mt-1 select-text">{children}</h3>,
                ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-0.5 select-text">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-0.5 select-text">{children}</ol>,
                li: ({ children }) => <li className="mb-0.5 select-text">{children}</li>,
                code: ({ children }) => (
                  <code className="bg-slate-900 text-cyan-300 font-mono text-[11px] py-0.5 px-1.5 rounded border border-slate-850 select-text">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="bg-slate-900 border border-slate-800 text-[11px] leading-snug p-3.5 rounded-xl overflow-x-auto my-3 font-mono text-cyan-100 select-text scrollbar-thin">
                    {children}
                  </pre>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto my-3 scrollbar-thin border border-slate-850 rounded-lg">
                    <table className="min-w-full text-xs text-left divide-y divide-slate-850 select-text">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => <th className="px-3 py-2 bg-slate-900 font-semibold text-cyan-400 select-text">{children}</th>,
                td: ({ children }) => <td className="px-3 py-1.5 border-t border-slate-900 select-text">{children}</td>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>

        {/* Timestamp footer */}
        <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-slate-900/60 text-[9px] text-slate-500 select-none">
          <span className="flex items-center gap-1 font-semibold">
            {isUser ? 'User' : 'NeuroFlow AI'}
          </span>
          <span>{formatDate(message.timestamp)}</span>
        </div>
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-lg bg-violet-950/40 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0 self-start shadow-neon-purple">
          <MessageSquare className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
