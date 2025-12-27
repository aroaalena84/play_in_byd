import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type ExportType = "copy" | "excel" | "csv" | "pdf" | "print";

/**
 * Export utility function
 * @param type - export type (copy, excel, csv, pdf, print)
 * @param headers - string[] table headers
 * @param rows - (string | number)[][] table rows
 * @param fileName - optional filename (default: "export")
 */
export const exportDataUtil = (
    type: ExportType,
    headers: string[],
    rows: (string | number)[][],
    fileName: string = "export"
) => {
    if (type === "copy") {
        navigator.clipboard.writeText(
            [headers, ...rows].map((r) => r.join("\t")).join("\n")
        );
        alert("Copied to clipboard!");
    }

    if (type === "excel" || type === "csv") {
        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        XLSX.writeFile(wb, `${fileName}.${type === "excel" ? "xlsx" : "csv"}`);
    }

    if (type === "pdf") {
        const doc = new jsPDF();
        autoTable(doc, {
            head: [headers],
            body: rows,
        });
        doc.save(`${fileName}.pdf`);
    }

    if (type === "print") {
        const printable = `
      <table border="1" style="border-collapse:collapse;width:100%">
        <thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
        <tbody>
          ${rows
                .map(
                    (r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`
                )
                .join("")}
        </tbody>
      </table>`;
        const win = window.open("", "_blank");
        if (win) {
            win.document.write(printable);
            win.print();
        }
    }
};
