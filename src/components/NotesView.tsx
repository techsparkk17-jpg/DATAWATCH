import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2, Tag, Calendar, Sparkles } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  category: 'Strategy' | 'Trade Thesis' | 'Rule / Psychology' | 'General';
  content: string;
  createdAt: string;
}

const DEFAULT_NOTES: Note[] = [
  {
    id: '1',
    title: 'Nifty Breakout Trading Strategy Rules',
    category: 'Strategy',
    content: 'Only take long positions when Nifty closes above 20-EMA on 15m chart with 1.5x average volume. Always place stop loss at swing low.',
    createdAt: '2026-08-02'
  },
  {
    id: '2',
    title: 'Tata Motors Q1 Post-Earnings Plan',
    category: 'Trade Thesis',
    content: 'JLR margin improvement thesis intact. Accumulate on any dips towards ₹1,020 support zone. Target ₹1,200.',
    createdAt: '2026-08-04'
  },
  {
    id: '3',
    title: 'Risk Management Golden Rule',
    category: 'Rule / Psychology',
    content: 'Never risk more than 1.5% of total trading portfolio on a single options trade, regardless of conviction level.',
    createdAt: '2026-08-05'
  }
];

export const NotesView: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('datawatch_trading_notes');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_NOTES;
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Note['category']>('Strategy');
  const [content, setContent] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('datawatch_trading_notes', JSON.stringify(notes));
  }, [notes]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newNote: Note = {
      id: Date.now().toString(),
      title: title.trim(),
      category,
      content: content.trim(),
      createdAt: new Date().toISOString().split('T')[0]
    };

    setNotes(prev => [newNote, ...prev]);
    setTitle('');
    setContent('');
    setShowModal(false);
  };

  const handleRemove = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div id="notes-view" className="w-full space-y-4">
      
      {/* Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white">Trading Journal & Strategy Notes</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Capture technical trade setups, market observation notes, and risk management guidelines.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs border border-purple-400/30 transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Journal Note</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {notes.map((note) => (
          <div
            key={note.id}
            className="bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-500/10 text-purple-300 border border-purple-500/30">
                  {note.category}
                </span>
                <button
                  onClick={() => handleRemove(note.id)}
                  className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="text-base font-bold text-white leading-snug">{note.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800/60 whitespace-pre-wrap">
                {note.content}
              </p>
            </div>

            <div className="text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <span>Created: {note.createdAt}</span>
              <span className="text-purple-400 font-semibold">Saved Locally</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar p-4 sm:p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white">Create Trading Note</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300">Note Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Breakout Strategy Rule #1"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 mt-1"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Note['category'])}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white mt-1"
                >
                  <option value="Strategy">Strategy</option>
                  <option value="Trade Thesis">Trade Thesis</option>
                  <option value="Rule / Psychology">Rule / Psychology</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Note Content *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Write your trade observation or thesis..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 mt-1 resize-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs py-2 rounded-xl shadow cursor-pointer"
                >
                  Save Note
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 bg-slate-800 text-slate-300 text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
