import { supabase } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = params.get("search") || "";
  const il = params.get("il") || "";
  const sektor = params.get("sektor") || "";
  const altSektor = params.get("alt_sektor") || "";
  const osb = params.get("osb") || "";

  const ilList = il ? il.split(",").filter(Boolean) : [];
  const sektorList = sektor ? sektor.split(",").filter(Boolean) : [];
  const altSektorList = altSektor ? altSektor.split(",").filter(Boolean) : [];
  const osbList = osb ? osb.split(",").filter(Boolean) : [];

  let query = supabase.from("companies").select("firma_adi, il, sektor, alt_sektor, telefon, eposta, web_adresi, osb_unvani");

  if (search) query = query.ilike("firma_adi", `%${search}%`);
  if (ilList.length === 1) query = query.eq("il", ilList[0]);
  else if (ilList.length > 1) query = query.in("il", ilList);
  if (sektorList.length === 1) query = query.eq("sektor", sektorList[0]);
  else if (sektorList.length > 1) query = query.in("sektor", sektorList);
  if (altSektorList.length === 1) query = query.eq("alt_sektor", altSektorList[0]);
  else if (altSektorList.length > 1) query = query.in("alt_sektor", altSektorList);
  if (osbList.length === 1) query = query.eq("osb_unvani", osbList[0]);
  else if (osbList.length > 1) query = query.in("osb_unvani", osbList);

  query = query.order("firma_adi", { ascending: true });

  const allData: any[] = [];
  let from = 0;
  const batchSize = 1000;

  while (true) {
    const { data, error } = await query.range(from, from + batchSize - 1);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data || data.length === 0) break;
    allData.push(...data);
    if (data.length < batchSize) break;
    from += batchSize;
  }

  const rows = allData.map((c) => ({
    "Firma Adı": c.firma_adi,
    "İl": c.il,
    "Sektör": c.sektor,
    "Alt Sektör": c.alt_sektor,
    "Telefon": c.telefon,
    "Eposta": c.eposta,
    "Web Adresi": c.web_adresi,
    "OSB Ünvanı": c.osb_unvani,
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);

  const colWidths = [
    { wch: 40 }, { wch: 15 }, { wch: 25 }, { wch: 35 },
    { wch: 18 }, { wch: 30 }, { wch: 35 }, { wch: 25 },
  ];
  ws["!cols"] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, "Şirketler");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="sirketler_export.xlsx"`,
    },
  });
}
