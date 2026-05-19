"use client";

import { useState } from "react";

interface DonationTableProps {
  data: any[];
}

export default function DonationTable({ data }: DonationTableProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <div className="overflow-x-auto border border-border rounded-lg bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-border">
            <th className="px-4 py-3 text-left font-medium text-gray-500">Firma Adı</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Toplam Bağış</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Rapor Türü</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Kaynak PDF</th>
            <th className="px-4 py-3 text-center font-medium text-gray-500">Detay</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <>
              <tr key={d.id} className="border-b border-border hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3 font-medium">{d.firma_adi}</td>
                <td className="px-4 py-3 whitespace-nowrap">{d.toplam_bagis}</td>
                <td className="px-4 py-3 text-gray-600">{d.rapor_turu}</td>
                <td className="px-4 py-3 text-gray-600 text-xs">{d.kaynak_pdf}</td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => setExpandedId(expandedId === d.id ? null : d.id)}
                    className="p-1 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                  >
                    <svg
                      className={`w-4 h-4 transition-transform ${expandedId === d.id ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </td>
              </tr>
              {expandedId === d.id && (
                <tr key={`detail-${d.id}`} className="border-b border-border">
                  <td colSpan={5} className="px-4 py-4 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {d.bagis_detaylari && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">Bağış Detayları</p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{d.bagis_detaylari}</p>
                        </div>
                      )}
                      {d.ozet && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">Özet</p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{d.ozet}</p>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
