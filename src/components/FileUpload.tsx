import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileText, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { api } from '../services/api';

interface FileUploadProps {
  userId: string;
  userName: string;
  sourceType: 'Client Sales' | 'Marketplace Settlement' | 'Bank Statement';
  onUploadSuccess: (file: any, columns: string[], preview: any[]) => void;
  isDarkMode: boolean;
}

export default function FileUpload({ userId, userName, sourceType, onUploadSuccess, isDarkMode }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setUploading(true);
    setProgress(10);
    setError(null);
    setSuccess(null);

    try {
      const reader = new FileReader();
      
      reader.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 50);
          setProgress(10 + percent); // Up to 60% during client-side reading
        }
      };

      reader.onload = async (e) => {
        try {
          const data = e.target?.result;
          setProgress(70);
          
          // Read Workbook using XLSX
          const workbook = XLSX.read(data, { type: 'binary' });
          setProgress(80);
          
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // Convert sheet to JSON array
          const rawRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
          setProgress(90);

          if (rawRows.length === 0) {
            throw new Error("Uploaded file is empty.");
          }

          // Trigger backend endpoint to register the file and get columns/previews
          const fileResult = await api.uploadFileMock(userId, userName, {
            fileName: file.name,
            fileType: file.name.endsWith('.xlsx') ? 'Excel' : 'CSV',
            sourceType,
            rowCount: rawRows.length,
            previewRows: rawRows.slice(0, 10) // Send first 10 rows for mapping preview
          });

          setProgress(100);
          setTimeout(() => {
            setUploading(false);
            setSuccess(`Successfully parsed ${file.name} with ${rawRows.length.toLocaleString()} rows!`);
            onUploadSuccess(fileResult.file, fileResult.columns, fileResult.preview);
          }, 400);

        } catch (err: any) {
          setError(err.message || "Failed to parse CSV/Excel structure.");
          setUploading(false);
        }
      };

      reader.onerror = () => {
        setError("File reading error occurred.");
        setUploading(false);
      };

      // Read as binary string for XLSX compatibility
      reader.readAsBinaryString(file);

    } catch (err: any) {
      setError("An unexpected upload error occurred.");
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const name = file.name.toLowerCase();
      if (name.endsWith('.csv') || name.endsWith('.xlsx') || name.endsWith('.xls')) {
        processFile(file);
      } else {
        setError("Unsupported file format. Please upload .xlsx, .xls, or .csv files.");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".csv, .xlsx, .xls"
        onChange={handleChange}
        id={`file-upload-input-${sourceType}`}
      />

      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`relative group cursor-pointer border border-dashed rounded-xl p-5 flex flex-col items-center justify-center transition-all ${
          dragActive
            ? 'border-[#00C9A7] bg-[#00C9A7]/5'
            : isDarkMode
            ? 'border-slate-800 hover:border-[#00C9A7] hover:bg-[#00C9A7]/5 bg-[#09141f]'
            : 'border-slate-200 hover:border-[#00C9A7] hover:bg-[#00C9A7]/2 bg-slate-50'
        }`}
        id={`upload-box-${sourceType.replace(/\s+/g, '-')}`}
      >
        {uploading ? (
          <div className="flex flex-col items-center py-4 w-full max-w-xs">
            <Loader className="h-8 w-8 text-[#00C9A7] animate-spin mb-3" />
            <p className={`text-xs font-semibold mb-2 text-center ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              Parsing and mapping database elements...
            </p>
            <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00C9A7] to-emerald-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1.5 font-mono">{progress}% Complete</span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className={`p-3 rounded-xl mb-3 transition-all ${isDarkMode ? 'bg-[#162535] group-hover:bg-slate-800' : 'bg-white shadow-sm'}`}>
              <Upload className="h-6 w-6 text-[#00C9A7]" />
            </div>
            
            <p className={`font-bold text-xs ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              Drag & Drop your {sourceType} file here
            </p>
            <p className="text-[10px] text-slate-400 mt-1 max-w-xs">
              Supports CSV, Excel (.xlsx, .xls) files up to 100,000+ records
            </p>

            <button
              type="button"
              className="mt-3 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#00C9A7] text-[#0D1B2A] hover:bg-[#00C9A7]/90 active:scale-95 transition-all shadow-sm"
            >
              Browse Files
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 p-3 rounded-lg flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-3 p-3 rounded-lg flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-[#00C9A7] text-xs">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
}
