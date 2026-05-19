"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DonationChartsProps {
  stats: {
    totalCompanies: number;
    donatingCompanies: number;
    totalAmount: number;
    avgAmount: number;
    top15: { firma_adi: string; toplam_bagis_numeric: number; toplam_bagis: string }[];
  } | null;
}

function formatTL(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Milyar`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} Milyon`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)} Bin`;
  return value.toLocaleString("tr-TR");
}

export default function DonationCharts({ stats }: DonationChartsProps) {
  if (!stats) return null;

  const barData = stats.top15.map((d) => ({
    name: d.firma_adi.length > 20 ? d.firma_adi.slice(0, 20) + "..." : d.firma_adi,
    fullName: d.firma_adi,
    value: d.toplam_bagis_numeric,
    display: d.toplam_bagis,
  }));

  return (
    <div className="space-y-6 mb-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-border rounded-xl p-5">
          <p className="text-sm text-gray-500">Toplam Firma</p>
          <p className="text-2xl font-bold mt-1">{stats.totalCompanies}</p>
        </div>
        <div className="bg-white border border-border rounded-xl p-5">
          <p className="text-sm text-gray-500">Bağış Yapan Firma</p>
          <p className="text-2xl font-bold mt-1 text-success">{stats.donatingCompanies}</p>
        </div>
        <div className="bg-white border border-border rounded-xl p-5">
          <p className="text-sm text-gray-500">Toplam Bağış</p>
          <p className="text-2xl font-bold mt-1 text-primary">{formatTL(stats.totalAmount)} TL</p>
        </div>
        <div className="bg-white border border-border rounded-xl p-5">
          <p className="text-sm text-gray-500">Ortalama Bağış</p>
          <p className="text-2xl font-bold mt-1">{formatTL(stats.avgAmount)} TL</p>
        </div>
      </div>

      <div className="bg-white border border-border rounded-xl p-5">
        <h3 className="text-base font-semibold mb-4">En Yüksek Bağış Yapan 15 Şirket</h3>
        <ResponsiveContainer width="100%" height={450}>
          <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
            <XAxis
              type="number"
              tickFormatter={(v) => formatTL(v)}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={160}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              formatter={(value) => [`${Number(value).toLocaleString("tr-TR")} TL`, "Toplam Bağış"]}
              labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullName || _label}
            />
            <Bar dataKey="value" fill="#16a34a" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
