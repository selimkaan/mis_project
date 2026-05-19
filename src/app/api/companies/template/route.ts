import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function GET() {
  const headers = [
    "Firma Adı", "İl", "Sektör", "Alt Sektör",
    "Telefon", "Eposta", "Web Adresi", "OSB Ünvanı",
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([headers]);

  ws["!cols"] = [
    { wch: 40 }, { wch: 15 }, { wch: 25 }, { wch: 35 },
    { wch: 18 }, { wch: 30 }, { wch: 35 }, { wch: 25 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Şablon");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="sirket_import_sablonu.xlsx"`,
    },
  });
}
