"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export default function ImportModal({ isOpen, onClose, onImportComplete }: ImportModalProps) {
  const [preview, setPreview] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(ws);
      setAllData(data);
      setPreview(data.slice(0, 5));
      setResult(null);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async () => {
    if (allData.length === 0) return;
    setImporting(true);
    setResult(null);

    try {
      const res = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companies: allData }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(`${data.inserted} şirket başarıyla eklendi.`);
        onImportComplete();
        setPreview([]);
        setAllData([]);
      } else {
        setResult(`Hata: ${data.error}`);
      }
    } catch {
      setResult("Bir hata oluştu.");
    }
    setImporting(false);
  };

  const handleDownloadTemplate = () => {
    window.open("/api/companies/template", "_blank");
  };

  const handleClose = () => {
    setPreview([]);
    setAllData([]);
    setResult(null);
    if (fileRef.current) fileRef.current.value = "";
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100]" onClick={handleClose}>
      <div className="bg-white rounded-xl w-full max-w-2xl mx-4 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-lg font-semibold">Veri İçe Aktarma</h2>
          <button onClick={handleClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <div className="mb-4">
            <button
              onClick={handleDownloadTemplate}
              className="text-sm text-primary hover:text-primary-light transition-colors underline"
            >
              Şablon Excel dosyasını indir
            </button>
            <p className="text-xs text-gray-400 mt-1">
              Şablonu indirip doldurun, ardından aşağıdan yükleyin.
            </p>
          </div>

          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center mb-4">
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFile}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <svg className="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-sm text-gray-500">Excel dosyası seçmek için tıklayın</p>
              <p className="text-xs text-gray-400 mt-1">.xlsx veya .xls</p>
            </label>
          </div>

          {preview.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium mb-2">
                Önizleme ({allData.length} kayıt, ilk 5 gösteriliyor)
              </p>
              <div className="overflow-x-auto border border-border rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50">
                      {Object.keys(preview[0]).map((key) => (
                        <th key={key} className="px-3 py-2 text-left font-medium text-gray-500">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i} className="border-t border-border">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="px-3 py-2 text-gray-700 truncate max-w-[150px]">
                            {String(val ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                onClick={handleImport}
                disabled={importing}
                className="mt-3 w-full py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors disabled:opacity-50 text-sm font-medium"
              >
                {importing ? "İçe aktarılıyor..." : `${allData.length} Kaydı İçe Aktar`}
              </button>
            </div>
          )}

          {result && (
            <div className={`p-3 rounded-lg text-sm ${result.startsWith("Hata") ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
              {result}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
