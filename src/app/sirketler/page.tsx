"use client";

import { useState, useEffect, useCallback } from "react";
import CompanyTable from "@/components/CompanyTable";
import Pagination from "@/components/Pagination";
import FilterBar, { Filters } from "@/components/FilterBar";
import ColumnSelector, { ColumnConfig } from "@/components/ColumnSelector";
import ImportModal from "@/components/ImportModal";

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { key: "firma_adi", label: "Firma Adı", visible: true },
  { key: "il", label: "İl", visible: true },
  { key: "sektor", label: "Sektör", visible: true },
  { key: "alt_sektor", label: "Alt Sektör", visible: true },
  { key: "telefon", label: "Telefon", visible: false },
  { key: "eposta", label: "Eposta", visible: false },
  { key: "web_adresi", label: "Web Adresi", visible: false },
  { key: "osb_unvani", label: "OSB Ünvanı", visible: false },
  { key: "pipeline", label: "Pipeline Durumu", visible: true },
];

export default function SirketlerPage() {
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [filters, setFilters] = useState<Filters>({
    search: "",
    il: [],
    sektor: [],
    alt_sektor: [],
    osb: [],
    pipeline_status: "",
  });
  const [importOpen, setImportOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
    });

    if (filters.search) params.set("search", filters.search);
    if (filters.il.length > 0) params.set("il", filters.il.join(","));
    if (filters.sektor.length > 0) params.set("sektor", filters.sektor.join(","));
    if (filters.alt_sektor.length > 0) params.set("alt_sektor", filters.alt_sektor.join(","));
    if (filters.osb.length > 0) params.set("osb", filters.osb.join(","));
    if (filters.pipeline_status) params.set("pipeline_status", filters.pipeline_status);

    const res = await fetch(`/api/companies?${params}`);
    const json = await res.json();
    setData(json.data || []);
    setTotal(json.total || 0);
    setTotalPages(json.totalPages || 0);
    setLoading(false);
  }, [page, filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setPage(1);
  }, [filters]);

  const handleExport = () => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.il.length > 0) params.set("il", filters.il.join(","));
    if (filters.sektor.length > 0) params.set("sektor", filters.sektor.join(","));
    if (filters.alt_sektor.length > 0) params.set("alt_sektor", filters.alt_sektor.join(","));
    if (filters.osb.length > 0) params.set("osb", filters.osb.join(","));
    window.open(`/api/companies/export?${params}`, "_blank");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Şirket Veritabanı</h1>
          <p className="text-sm text-gray-500 mt-1">Potansiyel bağışçı şirketlerin yönetimi</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg bg-white hover:bg-gray-50 transition-colors text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            İçe Aktar
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Excel&apos;e Aktar
          </button>
          <ColumnSelector columns={columns} onChange={setColumns} />
        </div>
      </div>

      <FilterBar filters={filters} onFilterChange={setFilters} />

      <div className="mt-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <CompanyTable data={data} columns={columns} onRefresh={fetchData} />
            <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
          </>
        )}
      </div>

      <ImportModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        onImportComplete={fetchData}
      />
    </div>
  );
}
