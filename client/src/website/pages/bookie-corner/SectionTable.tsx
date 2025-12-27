import React, { useState, useRef, useEffect } from "react";
import { exportDataUtil } from "../../utils/exportButton";
// import { options } from "../../utils/otherFix_values";
import Pagination from "../../components/pagination";

type Row = {
  digit: string;
  bids: number;
  amount: number;
  winning: number;
  predicted: number;
  profit: number;
  loss: number;
};

interface Props {
  title: string;
  data: Row[];
  currentPage_state: Record<string, number>;
  setCurrentPage_state: React.Dispatch<React.SetStateAction<{ [key: string]: number }>>;
  showEntries_state: Record<string, number>;
  setShowEntries_state: React.Dispatch<React.SetStateAction<{ [key: string]: number }>>;
}

const SectionTable: React.FC<Props> = ({
  title,
  data,
  currentPage_state,
  setCurrentPage_state,
  showEntries_state,
  // setShowEntries_state,
}) => {
  const property_name = title.replace(/\s+/g, "_").toLowerCase();
  const [search, setSearch] = useState("");

  console.log(`(((((((()))))) ~ SectionTable.tsx:36 ~ SectionTable ~ setSearch:`, setSearch);
  const [sortField, setSortField] = useState<keyof Row | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const rowsPerPage = showEntries_state[property_name] || 10;
  const page = currentPage_state[property_name] || 1;
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const exportDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
        setExportDropdownOpen(false);
      }
    }
    if (exportDropdownOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [exportDropdownOpen]);

  // Filtering
  let filteredRows = data.filter((row) =>
    row.digit.toLowerCase().includes(search.toLowerCase())
  );

  // Sorting
  if (sortField) {
    filteredRows = [...filteredRows].sort((a, b) => {
      const A = a[sortField];
      const B = b[sortField];
      if (typeof A === "number" && typeof B === "number") {
        return sortOrder === "asc" ? A - B : B - A;
      }
      return sortOrder === "asc"
        ? String(A).localeCompare(String(B), undefined, { numeric: true })
        : String(B).localeCompare(String(A), undefined, { numeric: true });
    });
  }

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const startIndex = (page - 1) * rowsPerPage;
  const paginatedRows = filteredRows.slice(startIndex, startIndex + rowsPerPage);
  const computedRecords = filteredRows.length;

  // Summary
  // const secTotalAmount = data.reduce((s, r) => s + r.amount, 0);
  // const secWinningAmount = data.reduce((s, r) => s + r.winning, 0);
  // const secTotalProfit = data.reduce((s, r) => s + r.profit, 0);

  const onSort = (field: keyof Row) => {
    if (sortField === field) setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortOrder("asc"); }
  };

  const exportData = (type: string) => {
    const headers = ["Digit","Total Bids","Total Amount","Winning Amount","Predicted Winning","Profit","Loss"];
    const rows = filteredRows.map((r) => [r.digit, r.bids, r.amount, r.winning, r.predicted, r.profit, r.loss]);
    if (["copy", "excel", "csv", "pdf", "print"].includes(type)) {
      exportDataUtil(type as any, headers, rows, property_name);
    }
    setExportDropdownOpen(false);
  };

  console.log(`(((((((()))))) ~ SectionTable.tsx:98 ~ exportData ~ exportData:`, exportData);

  return (
    <div className="bg-white p-4 rounded shadow space-y-3">
      {/* Header + Export + Summary + Controls */}
      {/* (keep same UI as your original SectionTable) */}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead className="bg-gray-100">
            <tr className="border border-gray-300 text-gray-700">
              {(
                [
                  ["digit", "Digit"],
                  ["bids", "Total Bids"],
                  ["amount", "Total Amount"],
                  ["winning", "Winning Amount"],
                  ["predicted", "Predicted Winning"],
                  ["profit", "Profit"],
                  ["loss", "Loss"],
                ] as [keyof Row, string][]
              ).map(([key, label]) => (
                <th
                  key={key}
                  onClick={() => onSort(key)}
                  className="border border-gray-300 px-2 py-1 font-medium cursor-pointer select-none"
                >
                  {label} {sortField === key ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedRows.map((row, i) => (
              <tr key={i} className="text-center border border-gray-300">
                <td className="border px-2 py-1">{row.digit}</td>
                <td className="border px-2 py-1 text-blue-600 cursor-pointer">
                  {row.bids} <button className="text-xs bg-blue-500 text-white px-1 rounded">View</button>
                </td>
                <td className="border px-2 py-1">{row.amount}</td>
                <td className="border px-2 py-1">{row.winning}</td>
                <td className="border px-2 py-1">{row.predicted}</td>
                <td className="border px-2 py-1 text-green-600">{row.profit}</td>
                <td className="border px-2 py-1 text-red-600">{row.loss}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {(computedRecords || 0) > rowsPerPage && (
        <Pagination
          recordsFiltered={computedRecords}
          limit={rowsPerPage}
          totalPages={totalPages}
          currentPage_state={page}
          property_name={property_name}
          setCurrentPage_state={setCurrentPage_state}
        />
      )}
    </div>
  );
};

export default SectionTable;
