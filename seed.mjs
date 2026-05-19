import { createClient } from "@supabase/supabase-js";
import XLSX from "xlsx";
import { readFileSync } from "fs";
import { resolve } from "path";

const SUPABASE_URL = "https://zacrosdozgtatlwbkqxi.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InphY3Jvc2Rvemd0YXRsd2JrcXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxNzkxMjUsImV4cCI6MjA5NDc1NTEyNX0.wXlq1YIsv70a7xNTtsxCA_r4NioQsgI1huNqFEWGRYo";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function parseTL(value) {
  if (!value || value === "Tutar belirtilmemiş") return 0;
  const cleaned = value.replace(/[^\d,]/g, "").replace(",", ".");
  return parseFloat(cleaned) || 0;
}

async function seedCompanies() {
  const filePath = resolve("../Birlesik_Firma_Veritabani 2.xlsx");
  const buf = readFileSync(filePath);
  const wb = XLSX.read(buf, { type: "buffer" });
  const ws = wb.Sheets["Firmalar"];
  const rows = XLSX.utils.sheet_to_json(ws);

  console.log(`Found ${rows.length} companies. Inserting in batches...`);

  const BATCH = 500;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH).map((r) => ({
      firma_adi: r["Firma Adı"] || "",
      il: r["İl"] || null,
      sektor: r["Sektör"] || null,
      alt_sektor: r["Alt Sektör"] || null,
      telefon: r["Telefon"] ? String(r["Telefon"]) : null,
      eposta: r["Eposta"] || null,
      web_adresi: r["Web Adresi"] || null,
      osb_unvani: r["OSB Ünvanı"] || null,
    }));

    const { error } = await supabase.from("companies").insert(batch);
    if (error) {
      console.error(`Batch ${i / BATCH + 1} error:`, error.message);
    } else {
      inserted += batch.length;
      console.log(`  Inserted ${inserted}/${rows.length}`);
    }
  }
  console.log(`Companies done: ${inserted} inserted.\n`);
}

async function seedDonations() {
  const filePath = resolve("../Halka_Acik_Bagis_Raporu 2.xlsx");
  const buf = readFileSync(filePath);
  const wb = XLSX.read(buf, { type: "buffer" });
  const ws = wb.Sheets["Bağış Raporu"];
  const rows = XLSX.utils.sheet_to_json(ws);

  console.log(`Found ${rows.length} donation reports. Inserting...`);

  const records = rows.map((r) => ({
    firma_adi: r["Firma Adı"] || "",
    rapor_turu: r["Rapor Türü"] || null,
    rapor_yili: r["Rapor Yılı"] || null,
    bagis_var_mi: r["Bağış Var Mı?"] || null,
    toplam_bagis: r["Toplam Bağış (TL)"] || null,
    toplam_bagis_numeric: parseTL(r["Toplam Bağış (TL)"]),
    bagis_detaylari: r["Bağış Detayları"] || null,
    ozet: r["Özet"] || null,
    guvenilirlik: r["Güvenilirlik"] || null,
    kaynak_pdf: r["Kaynak PDF"] || null,
    analiz_durumu: r["Analiz Durumu"] || null,
  }));

  const { error } = await supabase.from("donation_reports").insert(records);
  if (error) {
    console.error("Donation insert error:", error.message);
  } else {
    console.log(`Donations done: ${records.length} inserted.`);
  }
}

async function main() {
  console.log("=== Seeding Supabase Database ===\n");
  await seedCompanies();
  await seedDonations();
  console.log("\n=== Seed Complete ===");
}

main().catch(console.error);
