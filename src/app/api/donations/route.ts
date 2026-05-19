import { supabase } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = params.get("search") || "";
  const guvenilirlik = params.get("guvenilirlik") || "";

  let query = supabase
    .from("donation_reports")
    .select("*")
    .order("toplam_bagis_numeric", { ascending: false });

  if (search) query = query.ilike("firma_adi", `%${search}%`);
  if (guvenilirlik) query = query.eq("guvenilirlik", guvenilirlik);

  const { data, error } = await query;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
