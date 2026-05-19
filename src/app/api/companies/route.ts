import { supabase } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const page = parseInt(params.get("page") || "1");
  const limit = parseInt(params.get("limit") || "20");
  const search = params.get("search") || "";
  const il = params.get("il") || "";
  const sektor = params.get("sektor") || "";
  const altSektor = params.get("alt_sektor") || "";
  const osb = params.get("osb") || "";
  const pipelineStatus = params.get("pipeline_status") || "";

  const ilList = il ? il.split(",").filter(Boolean) : [];
  const sektorList = sektor ? sektor.split(",").filter(Boolean) : [];
  const altSektorList = altSektor ? altSektor.split(",").filter(Boolean) : [];
  const osbList = osb ? osb.split(",").filter(Boolean) : [];

  const offset = (page - 1) * limit;

  let query = supabase.from("companies").select(
    `*, pipelines(id, status, contact_person, created_at, updated_at)`,
    { count: "exact" }
  );

  if (search) query = query.ilike("firma_adi", `%${search}%`);
  if (ilList.length === 1) query = query.eq("il", ilList[0]);
  else if (ilList.length > 1) query = query.in("il", ilList);
  if (sektorList.length === 1) query = query.eq("sektor", sektorList[0]);
  else if (sektorList.length > 1) query = query.in("sektor", sektorList);
  if (altSektorList.length === 1) query = query.eq("alt_sektor", altSektorList[0]);
  else if (altSektorList.length > 1) query = query.in("alt_sektor", altSektorList);
  if (osbList.length === 1) query = query.eq("osb_unvani", osbList[0]);
  else if (osbList.length > 1) query = query.in("osb_unvani", osbList);

  query = query.order("id", { ascending: true }).range(offset, offset + limit - 1);

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let filtered = data || [];
  if (pipelineStatus) {
    if (pipelineStatus === "yok") {
      filtered = filtered.filter(
        (c: any) => !c.pipelines || c.pipelines.length === 0
      );
    } else {
      filtered = filtered.filter((c: any) => {
        const latest = c.pipelines?.[c.pipelines.length - 1];
        return latest?.status === pipelineStatus;
      });
    }
  }

  return NextResponse.json({
    data: filtered,
    total: count || 0,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit),
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const companies = body.companies;

  if (!Array.isArray(companies) || companies.length === 0) {
    return NextResponse.json({ error: "Geçerli şirket verisi gerekli" }, { status: 400 });
  }

  const records = companies.map((c: any) => ({
    firma_adi: c.firma_adi || c["Firma Adı"] || "",
    il: c.il || c["İl"] || null,
    sektor: c.sektor || c["Sektör"] || null,
    alt_sektor: c.alt_sektor || c["Alt Sektör"] || null,
    telefon: c.telefon || c["Telefon"] ? String(c.telefon || c["Telefon"]) : null,
    eposta: c.eposta || c["Eposta"] || null,
    web_adresi: c.web_adresi || c["Web Adresi"] || null,
    osb_unvani: c.osb_unvani || c["OSB Ünvanı"] || null,
  }));

  const { data, error } = await supabase.from("companies").insert(records).select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ inserted: data?.length || 0 });
}
