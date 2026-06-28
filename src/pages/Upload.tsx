import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, ArrowRight, Table, Loader, Sparkles, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import FileUpload from '../components/FileUpload';
import ColumnMapper from '../components/ColumnMapper';

interface UploadProps {
  isDarkMode: boolean;
}

export default function UploadPage({ isDarkMode }: UploadProps) {
  const [user, setUser] = useState<any>(null);
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState<'Client Sales' | 'Marketplace Settlement' | 'Bank Statement'>('Client Sales');

  // Interactive mapping flow state
  const [mappingFile, setMappingFile] = useState<any | null>(null);
  const [mappingColumns, setMappingColumns] = useState<string[]>([]);
  const [mappingPreview, setMappingPreview] = useState<any[]>([]);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await api.getFiles();
      setFiles(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUser(api.getCurrentUser());
    fetchFiles();
  }, []);

  const handleUploadSuccess = (file: any, columns: string[], preview: any[]) => {
    // Open mapping editor for the newly uploaded file!
    setMappingFile(file);
    setMappingColumns(columns);
    setMappingPreview(preview);
    fetchFiles();
  };

  const handleMappingConfirmed = () => {
    setMappingFile(null);
    setMappingColumns([]);
    setMappingPreview([]);
    fetchFiles();
  };

  if (loading || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader className="h-8 w-8 text-[#00C9A7] animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-400">Syncing server storage...</p>
      </div>
    );
  }

  const steps = [
    { value: 'Client Sales', label: '1. Expected Client Sales Ledger', desc: 'Invoices, rates, agreements' },
    { value: 'Marketplace Settlement', label: '2. Marketplace Settlement Report', desc: 'Actual credits and deductions' },
    { value: 'Bank Statement', label: '3. HDFC/ICICI Bank Statement', desc: 'Direct credit records' }
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
          File Upload & Extraction Module
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Upload commercial sales ledgers, e-commerce settlements, and bank credits. ReckonIQ maps columns intelligently using generative intelligence.
        </p>
      </div>

      {mappingFile ? (
        // Render Intelligent Column Mapper if a file is uploaded
        <div>
          <button
            onClick={() => setMappingFile(null)}
            className="mb-4 text-xs font-semibold text-[#00C9A7] hover:underline"
          >
            ← Cancel and back to upload zones
          </button>
          
          <ColumnMapper
            fileId={mappingFile.id}
            fileName={mappingFile.fileName}
            sourceType={mappingFile.sourceType}
            columns={mappingColumns}
            previewRows={mappingPreview}
            onMappingConfirmed={handleMappingConfirmed}
            isDarkMode={isDarkMode}
          />
        </div>
      ) : (
        // Standard Upload Area
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Col 1: Action Zones */}
          <div className="lg:col-span-2 space-y-4">
            {/* Step navigation */}
            <div className={`p-1 rounded-xl flex flex-col sm:flex-row gap-1 border ${
              isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-slate-100 border-slate-200'
            }`}>
              {steps.map(step => (
                <button
                  key={step.value}
                  onClick={() => setActiveStep(step.value as any)}
                  className={`flex-1 p-2 rounded-lg text-left transition-all ${
                    activeStep === step.value
                      ? 'bg-[#00C9A7] text-[#0D1B2A] font-bold shadow-sm'
                      : isDarkMode
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-semibold">{step.label}</div>
                  <div className={`text-[10px] mt-0.5 ${activeStep === step.value ? 'text-[#0D1B2A]/70' : 'text-slate-500'}`}>
                    {step.desc}
                  </div>
                </button>
              ))}
            </div>

            {/* Render selected Upload Component */}
            <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
              <h3 className={`text-sm font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Upload Zone — {activeStep}
              </h3>
              
              <FileUpload
                userId={user.id}
                userName={user.name}
                sourceType={activeStep}
                onUploadSuccess={handleUploadSuccess}
                isDarkMode={isDarkMode}
              />
            </div>
          </div>

          {/* Col 2: Upload Log Registry */}
          <div>
            <div className={`p-4 rounded-xl border h-full ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-700/30">
                <h4 className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  File Log History
                </h4>
                <button onClick={fetchFiles} className="p-1 hover:text-[#00C9A7] text-slate-400 hover:text-white transition-colors">
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {files.length > 0 ? (
                  files.map((f, i) => (
                    <div
                      key={f.id}
                      className={`p-2.5 rounded-lg border flex items-center justify-between gap-2.5 ${
                        isDarkMode ? 'bg-[#162535] border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className="p-2 bg-[#00C9A7]/10 text-[#00C9A7] rounded-lg border border-[#00C9A7]/20 shrink-0">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="truncate">
                          <span className={`text-xs font-bold block truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                            {f.fileName}
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {f.sourceType} • {f.rowCount.toLocaleString()} rows
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold block w-fit ml-auto uppercase tracking-wide border ${
                          f.status === 'Completed'
                            ? 'bg-emerald-500/15 text-[#00C9A7] border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        }`}>
                          {f.status === 'Completed' ? 'Mapped' : f.status}
                        </span>
                        <span className="text-[9px] text-slate-500 block mt-1">
                          {new Date(f.uploadDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-slate-500 text-xs">
                    No files uploaded yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
