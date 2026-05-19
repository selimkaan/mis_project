"use client";

import { useState, useEffect } from "react";

interface Pipeline {
  id: number;
  status: string;
  contact_person: string | null;
  created_at: string;
}

interface PipelineModalProps {
  companyId: number;
  companyName: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  iletisime_gecilecek: { label: "İletişime Geçilecek", color: "bg-blue-100 text-blue-700" },
  donus_bekleniyor: { label: "Dönüş Bekleniyor", color: "bg-yellow-100 text-yellow-700" },
  basarili: { label: "Başarılı", color: "bg-green-100 text-green-700" },
  basarisiz: { label: "Başarısız", color: "bg-red-100 text-red-700" },
};

export default function PipelineModal({ companyId, companyName, isOpen, onClose, onUpdate }: PipelineModalProps) {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [status, setStatus] = useState("iletisime_gecilecek");
  const [contactPerson, setContactPerson] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) fetchPipelines();
  }, [isOpen, companyId]);

  const fetchPipelines = async () => {
    const res = await fetch(`/api/companies/${companyId}/pipeline`);
    const data = await res.json();
    setPipelines(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/companies/${companyId}/pipeline`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, contact_person: contactPerson }),
    });
    setLoading(false);
    setContactPerson("");
    fetchPipelines();
    onUpdate();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100]" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold">Pipeline Yönetimi</h2>
            <p className="text-sm text-gray-500 mt-0.5">{companyName}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <form onSubmit={handleSubmit} className="space-y-3 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Durum</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {Object.entries(STATUS_LABELS).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">İletişime Geçen Kişi</label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Vakıftan iletişime geçen kişi..."
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 text-sm font-medium"
            >
              {loading ? "Kaydediliyor..." : "Pipeline Ekle"}
            </button>
          </form>

          {pipelines.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-3">Geçmiş</h3>
              <div className="space-y-2">
                {pipelines.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_LABELS[p.status]?.color}`}>
                        {STATUS_LABELS[p.status]?.label}
                      </span>
                      {p.contact_person && (
                        <span className="text-sm text-gray-600">{p.contact_person}</span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(p.created_at).toLocaleDateString("tr-TR")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pipelines.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">Henüz pipeline kaydı yok.</p>
          )}
        </div>
      </div>
    </div>
  );
}
