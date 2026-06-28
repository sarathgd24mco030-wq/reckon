import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Loader } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ExportButtonProps {
  data: any[];
  fileName: string;
  sheetName?: string;
  isDarkMode: boolean;
}

export default function ExportButton({ data, fileName, sheetName = 'Sheet1', isDarkMode }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const handleExportXLSX = () => {
    setLoading(true);
    setShowOptions(false);

    try {
      // Create workbook and worksheet
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      // Write and download
      XLSX.writeFile(workbook, `${fileName}.xlsx`);
    } catch (e) {
      console.error('XLSX Export failed', e);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    setLoading(true);
    setShowOptions(false);

    try {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const csv = XLSX.utils.sheet_to_csv(worksheet);
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `${fileName}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error('CSV Export failed', e);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    // Elegant system print or pdf instructions mockup
    setLoading(true);
    setShowOptions(false);
    
    setTimeout(() => {
      setLoading(false);
      window.print();
    }, 500);
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setShowOptions(!showOptions)}
        className="px-3.5 py-1.5 bg-[#00C9A7] text-[#0D1B2A] rounded-lg text-xs font-bold hover:bg-[#00C9A7]/90 active:scale-95 transition-all flex items-center gap-1.5 shadow-sm"
        id="export-report-btn"
      >
        {loading ? <Loader className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
        Export Dataset
      </button>

      {showOptions && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setShowOptions(false)} />

          <div className={`absolute right-0 mt-1.5 w-48 rounded-lg border shadow-xl z-20 overflow-hidden ${
            isDarkMode ? 'bg-[#09141f] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
          }`}>
            <button
              onClick={handleExportXLSX}
              className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-[#00C9A7]/10 hover:text-[#00C9A7] transition-all`}
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              Download Excel (.xlsx)
            </button>
            <button
              onClick={handleExportCSV}
              className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-[#00C9A7]/10 hover:text-[#00C9A7] transition-all`}
            >
              <FileText className="h-4 w-4 text-blue-400" />
              Download CSV (.csv)
            </button>
            <button
              onClick={handleExportPDF}
              className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-[#00C9A7]/10 hover:text-[#00C9A7] transition-all`}
            >
              <FileText className="h-4 w-4 text-red-400" />
              Print Audit PDF
            </button>
          </div>
        </>
      )}
    </div>
  );
}
