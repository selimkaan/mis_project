import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  const [ilRes, sektorRes, altSektorRes, osbRes] = await Promise.all([
    supabase.rpc("get_distinct_values", { col_name: "il" }),
    supabase.rpc("get_distinct_values", { col_name: "sektor" }),
    supabase.rpc("get_distinct_values", { col_name: "alt_sektor" }),
    supabase.rpc("get_distinct_values", { col_name: "osb_unvani" }),
  ]);

  return NextResponse.json({
    iller: ilRes.data || [],
    sektorler: sektorRes.data || [],
    altSektorler: altSektorRes.data || [],
    osbUnvanlari: osbRes.data || [],
  });
}
