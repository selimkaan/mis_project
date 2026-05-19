"use client";

import { useState } from "react";
import PipelineModal from "./PipelineModal";
import NotesModal from "./NotesModal";
import { ColumnConfig } from "./ColumnSelector";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  iletisime_gecilecek: { label: "İletişime Geçilecek", color: "bg-blue-100 text-blue-700" },
  donus_bekleniyor: { label: "Dönüş Bekleniyor", color: "bg-yellow-100 text-yellow-700" },
  basarili: { label: "Başarılı", color: "bg-green-100 text-green-700" },
  basarisiz: { label: "Başarısız", color: "bg-red-100 text-red-700" },
};

interface CompanyTableProps {
  data: any[];
  columns: ColumnConfig[];
  onRefresh: () => void;
}

export default function CompanyTable({ data, columns, onRefresh }: CompanyTableProps) {
  const [pipelineCompany, setPipelineCompany] = useState<any>(null);
  const [notesCompany, setNotesCompany] = useState<any>(null);

  const visibleCols = columns.filter((c) => c.visible);

  const getLatestPipeline = (company: any) => {
    if (!company.pipelines || company.pipelines.length === 0) return null;
    return company.pipelines.sort(
      (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0];
  };

  const getCellValue = (company: any, key: string) => {
    if (key === "pipeline") {
      const latest = getLatestPipeline(company);
      if (!latest) return <span className="text-gray-300 text-xs">—</span>;
      const st = STATUS_LABELS[latest.status];
      return (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${st?.color}`}>
          {st?.label}
        </span>
      );
    }
    const val = company[key];
    if (!val) return <span className="text-gray-300">—</span>;
    if (key === "web_adresi") {
      return (
        <a href={val.startsWith("http") ? val : `https://${val}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate block max-w-[200px]">
          {val.replace(/^https?:\/\//, "")}
        </a>
      );
    }
    return <span className="truncate block max-w-[250px]">{val}</span>;
  };

  return (
    <>
      <div className="overflow-x-auto border border-border rounded-lg bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-border">
              {visibleCols.map((col) => (
                <th key={col.key} className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">
                  {col.label}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-medium text-gray-500 whitespace-nowrap">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {data.map((company) => (
              <tr key={company.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                {visibleCols.map((col) => (
                  <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                    {getCellValue(company, col.key)}
                  </td>
                ))}
                <td className="px-4 py-3 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => setPipelineCompany(company)}
                      className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                      title="Pipeline"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setNotesCompany(company)}
                      className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                      title="Notlar"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={visibleCols.length + 1} className="px-4 py-12 text-center text-gray-400">
                  Kayıt bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pipelineCompany && (
        <PipelineModal
          companyId={pipelineCompany.id}
          companyName={pipelineCompany.firma_adi}
          isOpen={!!pipelineCompany}
          onClose={() => setPipelineCompany(null)}
          onUpdate={onRefresh}
        />
      )}

      {notesCompany && (
        <NotesModal
          companyId={notesCompany.id}
          companyName={notesCompany.firma_adi}
          isOpen={!!notesCompany}
          onClose={() => setNotesCompany(null)}
        />
      )}
    </>
  );
}
