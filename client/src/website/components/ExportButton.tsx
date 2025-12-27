import React, { useState, useRef, useEffect } from "react";
import { exportDataUtil } from "../utils/exportButton";

interface ExportButtonProps {
  headers: string[];
  rows: (string | number)[][];
  fileName: string;
}

const ExportButton: React.FC<ExportButtonProps> = ({ headers, rows, fileName }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleExport = (type: string) => {
    exportDataUtil(type as any, headers, rows, fileName);
    setOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button  onClick={() => setOpen(!open)}
        className="border-2 cursor-pointer border-gray-400 bg-gray-100 text-gray-700 text-sm font-semibold rounded px-4 py-1.5 hover:bg-gray-200 transition"
      >
        Export
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-10">
          {["Copy", "Excel", "CSV", "PDF", "Print"].map((opt) => (
            <button
              key={opt}
              onClick={() => handleExport(opt.toLowerCase())}
              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExportButton;
