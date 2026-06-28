import React from 'react';
import { AlertCircle, ArrowUpRight, ShieldAlert, Sparkles, Download, CheckCircle } from 'lucide-react';
import { ReconciliationResult } from '../types';

interface ExceptionReportProps {
  results: ReconciliationResult[];
  onExplainClick: (record: ReconciliationResult) => void;
  isDarkMode: boolean;
}

export default function ExceptionReport({ results, onExplainClick, isDarkMode }: ExceptionReportProps) {
  // Extract mismatches and missing payments only
  const exceptions = results.filter(r => r.status === 'Mismatch' || r.status === 'Missing');

  const getPriorityBadge = (varianceAmount: number) => {
    const absVal = Math.abs(varianceAmount);
    let styles = 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    let label = 'Low';

    if (absVal >= 1000) {
      styles = 'bg-red-500/10 text-red-400 border-red-500/20';
      label = 'High';
    } else if (absVal >= 250) {
      styles = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      label = 'Medium';
    }

    return (
      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border ${styles}`}>
        {label}
      </span>
    );
  };

  return (
    <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm mt-4`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-4 border-b border-slate-700/30">
        <div>
          <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'} flex items-center gap-1.5`}>
            <ShieldAlert className="h-4 w-4 text-red-400" />
            Exception Report (Discrepancies Only)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Targeting un-reconciled items, overcharges, and billing leaks requiring disputes.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-700/30">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className={`border-b ${isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'} text-xs font-bold uppercase`}>
              <th className="py-2 px-3">Invoice</th>
              <th className="py-2 px-3">Marketplace</th>
              <th className="py-2 px-3 text-right">Variance Amount</th>
              <th className="py-2 px-3 text-center">Priority</th>
              <th className="py-2 px-3">Discrepancy Category</th>
              <th className="py-2 px-3">Suggested Auditor Action</th>
              <th className="py-2 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/20 text-xs">
            {exceptions.length > 0 ? (
              exceptions.map((r) => {
                const priority = getPriorityBadge(r.varianceAmount);
                return (
                  <tr
                    key={r.id}
                    className={`hover:bg-slate-700/10 transition-colors ${
                      isDarkMode ? 'text-slate-300 border-b border-slate-800/50' : 'text-slate-700 border-b border-slate-100'
                    }`}
                  >
                    <td className="py-1.5 px-3 font-mono font-semibold text-slate-400">{r.invoiceNo}</td>
                    <td className="py-1.5 px-3">
                      <span className="font-semibold">{r.marketplace}</span>
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono font-bold text-red-400">
                      -₹{Math.abs(r.varianceAmount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-1.5 px-3 text-center">{priority}</td>
                    <td className="py-1.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        r.issueType === 'Commission Error' ? 'bg-rose-500/10 text-rose-400' :
                        r.issueType === 'Discount Error' ? 'bg-amber-500/10 text-amber-400' :
                        r.issueType === 'GST Error' ? 'bg-emerald-500/10 text-emerald-400' :
                        r.issueType === 'Shipping Error' ? 'bg-cyan-500/10 text-cyan-400' :
                        'bg-slate-500/10 text-slate-400'
                      }`}>
                        {r.issueType || 'General Error'}
                      </span>
                    </td>
                    <td className="py-1.5 px-3 text-slate-400 max-w-xs truncate" title={r.aiSuggestion}>
                      {r.aiSuggestion || 'AI Analysis pending'}
                    </td>
                    <td className="py-1.5 px-3 text-center">
                      <button
                        onClick={() => onExplainClick(r)}
                        className="px-2 py-1 rounded text-xs font-semibold bg-[#00C9A7]/10 text-[#00C9A7] border border-[#00C9A7]/20 hover:bg-[#00C9A7] hover:text-[#0D1B2A] transition-all flex items-center gap-1 mx-auto shadow-sm"
                      >
                        <Sparkles className="h-3 w-3" />
                        Audit
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                  <CheckCircle className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
                  No exceptions detected! Your marketplace collections match expectations.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
