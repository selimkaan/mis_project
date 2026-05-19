"use client";

import { useState, useEffect } from "react";

interface Note {
  id: number;
  content: string;
  created_at: string;
}

interface NotesModalProps {
  companyId: number;
  companyName: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function NotesModal({ companyId, companyName, isOpen, onClose }: NotesModalProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) fetchNotes();
  }, [isOpen, companyId]);

  const fetchNotes = async () => {
    const res = await fetch(`/api/companies/${companyId}/notes`);
    const data = await res.json();
    setNotes(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    await fetch(`/api/companies/${companyId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    setLoading(false);
    setContent("");
    fetchNotes();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100]" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold">Notlar</h2>
            <p className="text-sm text-gray-500 mt-0.5">{companyName}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <form onSubmit={handleSubmit} className="mb-6">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Not ekleyin..."
              rows={3}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none mb-2"
            />
            <button
              type="submit"
              disabled={loading || !content.trim()}
              className="w-full py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 text-sm font-medium"
            >
              {loading ? "Kaydediliyor..." : "Not Ekle"}
            </button>
          </form>

          {notes.length > 0 ? (
            <div className="space-y-3">
              {notes.map((n) => (
                <div key={n.id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{n.content}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(n.created_at).toLocaleDateString("tr-TR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">Henüz not eklenmemiş.</p>
          )}
        </div>
      </div>
    </div>
  );
}
