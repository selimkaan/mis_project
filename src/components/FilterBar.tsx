"use client";

import { useEffect, useState } from "react";
import MultiSelect from "./MultiSelect";

export interface Filters {
  search: string;
  il: string[];
  sektor: string[];
  alt_sektor: string[];
  osb: string[];
  pipeline_status: string;
}

interface FilterBarProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
}

interface FilterOptions {
  iller: { value: string }[];
  sektorler: { value: string }[];
  altSektorler: { value: string }[];
  osbUnvanlari: { value: string }[];
}

export default function FilterBar({ filters, onFilterChange }: FilterBarProps) {
  const [options, setOptions] = useState<FilterOptions>({
    iller: [],
    sektorler: [],
    altSektorler: [],
    osbUnvanlari: [],
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetch("/api/companies/filters")
      .then((r) => r.json())
      .then(setOptions)
      .catch(console.error);
  }, []);

  const clearAll = () => {
    onFilterChange({ search: "", il: [], sektor: [], alt_sektor: [], osb: [], pipeline_status: "" });
  };

  const activeCount =
    (filters.search ? 1 : 0) +
    filters.il.length +
    filters.sektor.length +
    filters.alt_sektor.length +
    filters.osb.length +
    (filters.pipeline_status ? 1 : 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Firma adı ara..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors ${
            activeCount > 0 ? "border-primary bg-primary/5 text-primary" : "border-border bg-white hover:bg-gray-50"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filtreler
          {activeCount > 0 && (
            <span className="bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </button>

        {activeCount > 0 && (
          <button onClick={clearAll} className="text-sm text-gray-500 hover:text-danger transition-colors">
            Temizle
          </button>
        )}
      </div>

      {isOpen && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 p-4 bg-white border border-border rounded-lg">
          <MultiSelect
            label="İl"
            options={options.iller.map((o) => o.value)}
            selected={filters.il}
            onChange={(val) => onFilterChange({ ...filters, il: val })}
          />

          <MultiSelect
            label="Sektör"
            options={options.sektorler.map((o) => o.value)}
            selected={filters.sektor}
            onChange={(val) => onFilterChange({ ...filters, sektor: val })}
          />

          <MultiSelect
            label="Alt Sektör"
            options={options.altSektorler.map((o) => o.value)}
            selected={filters.alt_sektor}
            onChange={(val) => onFilterChange({ ...filters, alt_sektor: val })}
          />

          <MultiSelect
            label="OSB"
            options={options.osbUnvanlari.map((o) => o.value)}
            selected={filters.osb}
            onChange={(val) => onFilterChange({ ...filters, osb: val })}
          />

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Pipeline Durumu</label>
            <select
              value={filters.pipeline_status}
              onChange={(e) => onFilterChange({ ...filters, pipeline_status: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            >
              <option value="">Tümü</option>
              <option value="yok">Pipeline Yok</option>
              <option value="iletisime_gecilecek">İletişime Geçilecek</option>
              <option value="donus_bekleniyor">Dönüş Bekleniyor</option>
              <option value="basarili">Başarılı</option>
              <option value="basarisiz">Başarısız</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
