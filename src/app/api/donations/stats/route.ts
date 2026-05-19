import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  const { data, error } = await supabase
    .from("donation_reports")
    .select("firma_adi, toplam_bagis, toplam_bagis_numeric, guvenilirlik");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const reports = data || [];

  const totalCompanies = reports.length;
  const withDonation = reports.filter((r) => r.toplam_bagis_numeric > 0);
  const totalAmount = withDonation.reduce((sum, r) => sum + (r.toplam_bagis_numeric || 0), 0);
  const avgAmount = withDonation.length > 0 ? totalAmount / withDonation.length : 0;

  const guvenilirlikDist: Record<string, number> = {};
  reports.forEach((r) => {
    const g = r.guvenilirlik || "Belirtilmemiş";
    guvenilirlikDist[g] = (guvenilirlikDist[g] || 0) + 1;
  });

  const top15 = [...withDonation]
    .sort((a, b) => (b.toplam_bagis_numeric || 0) - (a.toplam_bagis_numeric || 0))
    .slice(0, 15)
    .map((r) => ({
      firma_adi: r.firma_adi,
      toplam_bagis_numeric: r.toplam_bagis_numeric,
      toplam_bagis: r.toplam_bagis,
    }));

  return NextResponse.json({
    totalCompanies,
    donatingCompanies: withDonation.length,
    totalAmount,
    avgAmount,
    guvenilirlikDist,
    top15,
  });
}
