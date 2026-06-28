import React, { useState, useEffect } from 'react';
import { Sparkles, Check, AlertTriangle, ArrowRight, Loader } from 'lucide-react';
import { api } from '../services/api';

interface ColumnMappingProposal {
  originalColumn: string;
  mappedField: string;
  confidenceScore: number;
}

interface ColumnMapperProps {
  fileId: string;
  fileName: string;
  sourceType: string;
  columns: string[];
  previewRows: any[];
  onMappingConfirmed: () => void;
  isDarkMode: boolean;
}

export default function ColumnMapper({
  fileId,
  fileName,
  sourceType,
  columns,
  previewRows,
  onMappingConfirmed,
  isDarkMode
}: ColumnMapperProps) {
  const [loading, setLoading] = useState(false);
  const [mappings, setMappings] = useState<ColumnMappingProposal[]>([]);
  const [saving, setSaving] = useState(false);

  // Schema options based on source
  const targetFields = [
    { value: '', label: '-- Ignore Column --' },
    { value: 'invoiceNo', label: 'Invoice Number' },
    { value: 'orderId', label: 'Order ID' },
    { value: 'sku', label: 'SKU' },
    { value: 'productName', label: 'Product Name' },
    { value: 'marketplace', label: 'Marketplace' },
    { value: 'invoiceDate', label: 'Invoice Date' },
    { value: 'grossAmount', label: 'Gross / Sale Amount' },
    { value: 'expectedDiscount', label: 'Expected Discount' },
    { value: 'expectedCommission', label: 'Expected Commission' },
    { value: 'expectedGst', label: 'Expected GST on Commission' },
    { value: 'expectedShipping', label: 'Expected Shipping Charges' },
    { value: 'expectedReceivable', label: 'Expected Receivable' },
    { value: 'actualDiscount', label: 'Actual Discount' },
    { value: 'actualCommission', label: 'Actual Commission' },
    { value: 'actualGst', label: 'Actual GST Deducted' },
    { value: 'actualShipping', label: 'Actual Shipping Charge' },
    { value: 'netSettlement', label: 'Marketplace Net Settlement' },
    { value: 'creditAmount', label: 'Bank Credit Amount' },
  ];

  // Request AI suggestions on load
  useEffect(() => {
    async function fetchMapping() {
      setLoading(true);
      try {
        const res = await api.mapColumns(fileId, columns);
        // Pre-fill mapping fields or construct matching lists
        const results = columns.map(col => {
          const matched = res.mappings.find((m: any) => m.originalColumn === col);
          return {
            originalColumn: col,
            mappedField: matched ? matched.mappedField : '',
            confidenceScore: matched ? matched.confidenceScore : 0
          };
        });
        setMappings(results);
      } catch (e) {
        console.error("AI mapping failed, setting blank mappings", e);
        setMappings(columns.map(col => ({ originalColumn: col, mappedField: '', confidenceScore: 0 })));
      } finally {
        setLoading(false);
      }
    }
    fetchMapping();
  }, [fileId, columns]);

  const handleFieldChange = (originalColumn: string, value: string) => {
    setMappings(prev =>
      prev.map(m => (m.originalColumn === originalColumn ? { ...m, mappedField: value, confidenceScore: 1.0 } : m))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const activeMappings = mappings.filter(m => m.mappedField !== '');
      const user = api.getCurrentUser();
      await api.confirmMapping(user?.id || 'demo-user', user?.name || 'User', fileId, activeMappings);
      onMappingConfirmed();
    } catch (e) {
      alert("Failed to confirm column mappings.");
    } finally {
      setSaving(false);
    }
  };

  const lowConfidenceCount = mappings.filter(m => m.mappedField !== '' && m.confidenceScore < 0.8).length;

  return (
    <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm mt-4`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-700/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00C9A7]/10 text-[#00C9A7] font-bold uppercase">{sourceType}</span>
            <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              AI Intelligent Column Mapping
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            File: <span className="font-mono text-[#00C9A7]">{fileName}</span> — Mappings are auto-detected via Gemini AI models.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="px-4 py-2 bg-[#00C9A7] text-[#0D1B2A] rounded-lg text-xs font-bold shadow-sm hover:bg-[#00C9A7]/90 active:scale-95 transition-all flex items-center gap-1.5 disabled:opacity-50"
          id="confirm-mapping-btn"
        >
          {saving ? <Loader className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Confirm & Parse Dataset
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-8">
          <Sparkles className="h-8 w-8 text-[#00C9A7] animate-pulse mb-2" />
          <p className={`text-xs font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
            Consulting Gemini API for optimal financial mappings...
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">Parsing headers, formats, and semantic structures</p>
        </div>
      ) : (
        <>
          {lowConfidenceCount > 0 && (
            <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-start gap-2.5 text-xs leading-relaxed">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs">Confirm Mapping Override Required</p>
                <p className="mt-0.5 text-[11px]">
                  Gemini mapped {lowConfidenceCount} columns with less than 80% confidence. Please review and adjust the fields below before finalizing.
                </p>
              </div>
            </div>
          )}

          {/* Table of column mappings */}
          <div className="overflow-x-auto rounded-lg border border-slate-700/30">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b ${isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'} text-xs font-bold uppercase`}>
                  <th className="py-2 px-3">Original CSV/Excel Header</th>
                  <th className="py-2 px-3">Sample Values</th>
                  <th className="py-2 px-3">Mapping Field Target</th>
                  <th className="py-2 px-3 text-right">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/20 text-xs">
                {mappings.map((m, index) => {
                  // Grab sample values for this column from the first few previewRows
                  const samples = previewRows.slice(0, 3).map(r => String(r[m.originalColumn] || '')).filter(Boolean).join(', ');
                  const isLowConf = m.mappedField !== '' && m.confidenceScore < 0.8;

                  return (
                    <tr key={index} className={`hover:bg-slate-700/5 ${isDarkMode ? 'text-slate-300 border-b border-slate-800/50' : 'text-slate-700 border-b border-slate-100'}`}>
                      <td className="py-1.5 px-3 font-mono text-[11px] font-semibold text-slate-400">{m.originalColumn}</td>
                      <td className="py-1.5 px-3 text-[11px] text-slate-400 truncate max-w-xs" title={samples}>
                        {samples || <span className="italic text-slate-600">Empty</span>}
                      </td>
                      <td className="py-1.5 px-3">
                        <div className="flex items-center gap-2">
                          <select
                            value={m.mappedField}
                            onChange={(e) => handleFieldChange(m.originalColumn, e.target.value)}
                            className={`px-2 py-1 text-xs rounded border focus:outline-none focus:border-[#00C9A7] ${
                              isDarkMode
                                ? 'bg-[#162535] border-slate-800 text-white'
                                : 'bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            {targetFields.map(opt => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-1.5 px-3 text-right">
                        {m.mappedField ? (
                          <div className="flex items-center justify-end gap-1">
                            {isLowConf ? (
                              <>
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                <span className="text-amber-500 font-bold font-mono text-xs">{(m.confidenceScore * 100).toFixed(0)}%</span>
                              </>
                            ) : (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#00C9A7]" />
                                <span className="text-[#00C9A7] font-bold font-mono text-xs">{(m.confidenceScore * 100).toFixed(0)}%</span>
                              </>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500 font-mono text-xs">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
