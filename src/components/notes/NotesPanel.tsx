import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Trash2, Calendar, FileText, Download, Edit3, X, Tag, BookOpen } from 'lucide-react';
import { Note } from '../../types';
import { downloadFile, generateId } from '../../utils/helpers';

interface NotesPanelProps {
  notes: Note[];
  onSaveNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
}

export default function NotesPanel({ notes, onSaveNote, onDeleteNote }: NotesPanelProps) {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Note editor form state
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editTagsStr, setEditTagsStr] = useState('');

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach((note) => {
      note.tags.forEach((t) => tags.add(t));
    });
    return Array.from(tags);
  }, [notes]);

  // Filter notes
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchesSearch =
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase());
      
      const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
      return matchesSearch && matchesTag;
    });
  }, [notes, search, selectedTag]);

  const handleOpenNote = (note: Note) => {
    setActiveNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditTagsStr(note.tags.join(', '));
    setIsEditing(false);
  };

  const handleNewNote = () => {
    const newNote: Note = {
      id: generateId(),
      title: 'New Study Note',
      content: '# New Note\n\nStart typing your core concepts here...',
      tags: ['Study'],
      updatedAt: new Date().toISOString(),
    };
    onSaveNote(newNote);
    handleOpenNote(newNote);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!activeNote) return;
    const parsedTags = editTagsStr
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const updated: Note = {
      ...activeNote,
      title: editTitle.trim() || 'Untitled Note',
      content: editContent,
      tags: parsedTags.length > 0 ? parsedTags : ['Study'],
      updatedAt: new Date().toISOString(),
    };

    onSaveNote(updated);
    setActiveNote(updated);
    setIsEditing(false);
  };

  const handleExportNote = (note: Note) => {
    const mdContent = `# ${note.title}\n\n*Last Updated: ${new Date(note.updatedAt).toLocaleString()}*\n\n${note.content}`;
    const filename = `${note.title.toLowerCase().replace(/\s+/g, '_')}_notes.md`;
    downloadFile(filename, mdContent, 'text/markdown');
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* Top Search bar & Actions */}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search smart notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500 rounded-xl py-2 px-10 text-sm outline-none text-slate-200"
          />
        </div>
        <button
          onClick={handleNewNote}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 rounded-xl font-semibold flex items-center gap-1.5 transition-all text-sm shadow-neon-cyan active:scale-95 whitespace-nowrap"
        >
          <Plus className="w-4.5 h-4.5" /> Note
        </button>
      </div>

      {/* Tags Slider bar */}
      {allTags.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-3.5 mb-2 scrollbar-thin select-none">
          <button
            onClick={() => setSelectedTag(null)}
            className={`py-1 px-3 text-xs rounded-full border transition-all whitespace-nowrap ${
              selectedTag === null
                ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400'
                : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Notes
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`py-1 px-3 text-xs rounded-full border transition-all whitespace-nowrap flex items-center gap-1 ${
                selectedTag === tag
                  ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-neon-cyan'
                  : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Tag className="w-2.5 h-2.5" /> {tag}
            </button>
          ))}
        </div>
      )}

      {/* Notes Grid Workspace */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin">
        {filteredNotes.length === 0 ? (
          <div className="text-center py-12 text-slate-500 flex flex-col items-center gap-3 bg-slate-900/10 rounded-2xl border border-slate-900">
            <BookOpen className="w-8 h-8 text-slate-600" />
            <p className="text-sm">No notes found. Create one or ask Gemini to summarize concepts!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredNotes.map((note) => (
              <motion.div
                key={note.id}
                layout
                onClick={() => handleOpenNote(note)}
                className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-850/80 hover:border-slate-800 rounded-xl p-4 cursor-pointer transition-all duration-200 flex flex-col justify-between group shadow-sm hover:shadow-glass relative overflow-hidden"
              >
                {note.isAiGenerated && (
                  <div className="absolute top-0 right-0 bg-gradient-to-l from-violet-600 to-cyan-500 text-[8px] font-black text-slate-100 uppercase tracking-widest px-2 py-0.5 rounded-bl-lg">
                    AI GEN
                  </div>
                )}
                
                <div>
                  <h4 className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors text-sm line-clamp-1 mb-1.5">
                    {note.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-3.5">
                    {note.content.replace(/[#*`_[\]]/g, '')}
                  </p>
                </div>

                <div className="flex justify-between items-center border-t border-slate-950 pt-2.5">
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>

                  <div className="flex gap-1">
                    {note.tags.slice(0, 2).map((t) => (
                      <span key={t} className="text-[9px] bg-slate-900 text-slate-400 border border-slate-850 py-0.5 px-1.5 rounded">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Slide-over Note Detail Modal */}
      <AnimatePresence>
        {activeNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-2xl h-[85vh] rounded-2xl flex flex-col shadow-2xl relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-950/30">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                  <FileText className="w-4 h-4" />
                  <span className="text-xs tracking-wider uppercase font-bold">Study Note Viewer</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleExportNote(activeNote)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-450 hover:text-slate-100 transition-colors"
                    title="Export as Markdown"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      onDeleteNote(activeNote.id);
                      setActiveNote(null);
                    }}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-450 hover:text-rose-450 transition-colors"
                    title="Delete note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveNote(null)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-450 hover:text-slate-100 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Editor Workspace */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
                {isEditing ? (
                  /* Edit State Inputs */
                  <div className="space-y-4 h-full flex flex-col">
                    <div>
                      <label className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-1">
                        Note Title
                      </label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyan-500 rounded-xl py-2 px-4 outline-none text-slate-100 text-sm font-bold"
                      />
                    </div>

                    <div className="flex-1 flex flex-col min-h-[30vh]">
                      <label className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-1">
                        Note Content (Supports Markdown syntax)
                      </label>
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full flex-1 bg-slate-950/80 border border-slate-800 focus:border-cyan-500 rounded-xl p-4 outline-none text-slate-200 text-xs font-mono resize-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-1">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        value={editTagsStr}
                        onChange={(e) => setEditTagsStr(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyan-500 rounded-xl py-2 px-4 outline-none text-slate-200 text-xs"
                        placeholder="e.g. Science, Biology, ExamPrep"
                      />
                    </div>
                  </div>
                ) : (
                  /* View State Mode */
                  <div className="prose prose-invert max-w-none text-slate-350">
                    <h2 className="text-xl font-bold text-slate-100 mb-1 leading-tight">{activeNote.title}</h2>
                    <span className="text-[10px] text-slate-500 block mb-4">
                      Last Updated: {new Date(activeNote.updatedAt).toLocaleString()}
                    </span>

                    {/* Simple Markdown Render simulation */}
                    <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl text-xs leading-relaxed overflow-x-auto select-text font-mono whitespace-pre-wrap">
                      {activeNote.content}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {activeNote.tags.map((t) => (
                        <span key={t} className="text-[9px] bg-slate-800 border border-slate-700 text-slate-350 py-0.5 px-2 rounded-full">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Save footer */}
              <div className="p-4 border-t border-slate-800 bg-slate-950/20 flex justify-end gap-3.5">
                {isEditing ? (
                  <>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-800 text-slate-350 hover:bg-slate-800 hover:text-slate-100 transition-all"
                    >
                      Discard
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-neon-cyan transition-all"
                    >
                      Save Changes
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 hover:bg-slate-850 flex items-center gap-1.5 transition-all"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Note
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
