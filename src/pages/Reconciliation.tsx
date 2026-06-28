import React, { useState, useEffect } from 'react';
import { AlertCircle, FileText, Mail, Sparkles, X, Check, Copy, ArrowUpRight, ShieldAlert, Loader } from 'lucide-react';
import { api } from '../services/api';
import ReconciliationTable from '../components/ReconciliationTable';
import { ReconciliationResult } from '../types';

interface ReconciliationPageProps {
  isDarkMode: boolean;
}

export default function ReconciliationPage({ isDarkMode }: ReconciliationPageProps) {
  const [results, setResults] = useState<ReconciliationResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // AI Diagnostics modal state
  const [selectedRecord, setSelectedRecord] = useState<ReconciliationResult | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explanationData, setExplanationData] = useState<any | null>(null);
  const [copiedType, setCopiedType] = useState<'email' | 'letter' | null>(null);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await api.getResults({});
      setResults(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUser(api.getCurrentUser());
    fetchResults();
  }, []);

  const handleExplainClick = async (record: ReconciliationResult) => {
    setSelectedRecord(record);
    setExplainLoading(true);
    setExplanationData(null);
    try {
      const res = await api.explainMismatch(record.id);
      setExplanationData(res);
    } catch (e) {
      console.error("AI diagnostics failed to generate", e);
    } finally {
      setExplainLoading(false);
    }
  };

  const handleCopyToClipboard = (text: string, type: 'email' | 'letter') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1500);
  };

  const handleTriggerReconciliation = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await api.runReconciliation(user.id, user.name);
      await fetchResults();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading && results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader className="h-8 w-8 text-[#00C9A7] animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-400">Loading invoice registers...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Discrepancy Audit & Diagnostics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Analyze, filter, and audit ledger reconciliation gaps. Use Gemini AI models to diagnose overcharges and compile letters.
          </p>
        </div>

        {user?.role !== 'Auditor' && (
          <button
            onClick={handleTriggerReconciliation}
            className="px-4 py-2 bg-[#00C9A7] text-[#0D1B2A] rounded-lg text-xs font-bold shadow-sm hover:bg-[#00C9A7]/95 active:scale-95 transition-all flex items-center gap-2 border border-[#00C9A7]/20"
            id="run-reconciliation-btn"
          >
            <Sparkles className="h-3.5 w-3.5 animate-bounce" />
            Run Match Reconciliation
          </button>
        )}
      </div>

      <ReconciliationTable
        results={results}
        onExplainClick={handleExplainClick}
        onRefresh={fetchResults}
        isDarkMode={isDarkMode}
      />

      {/* --- AI DIAGNOSTICS SLIDE OVER / MODAL PANEL --- */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-end" id="ai-diagnostics-modal">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setSelectedRecord(null)} />

          {/* Drawer Body */}
          <div className={`relative w-full max-w-3xl h-full flex flex-col shadow-2xl z-10 overflow-hidden ${
            isDarkMode ? 'bg-[#09141f]' : 'bg-white text-slate-800'
          }`}>
            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-[#09141f] text-white">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#00C9A7] animate-pulse" />
                <div>
                  <h3 className="text-sm font-bold">ReckonIQ AI Discrepancy Diagnostics</h3>
                  <p className="text-[10px] text-[#00C9A7] font-semibold uppercase tracking-wider">
                    Invoice: {selectedRecord.invoiceNo} • Portal: {selectedRecord.marketplace}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {explainLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Loader className="h-8 w-8 text-[#00C9A7] animate-spin mb-3" />
                  <p className="text-xs font-semibold">Gemini Auditor reading commercial contract files...</p>
                  <p className="text-[10px] text-slate-500 mt-1 max-w-xs">
                    Re-calculating Commission Rates, customer sponsored campaigns, VAT / GST thresholds, and shipping logistics.
                  </p>
                </div>
              ) : explanationData ? (
                <>
                  {/* Variance Cards */}
                  <div>
                    <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-2">Detected Variances</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {explanationData.variances.map((v: any, index: number) => (
                        <div
                          key={index}
                          className={`p-3 rounded-lg border ${
                            isDarkMode ? 'bg-[#162535] border-slate-800' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block">{v.fieldName}</span>
                          <div className="flex justify-between items-end mt-1.5">
                            <div>
                              <span className="text-[10px] block text-slate-400">Exp: {v.expectedValue}</span>
                              <span className="text-[10px] block text-slate-400">Act: {v.actualValue}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-bold text-red-400 font-mono">
                                -₹{Math.abs(v.differenceAmount).toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Explanation of mismatch */}
                  <div className={`p-4 rounded-xl border ${
                    explanationData.aiExplanation.suspiciousDeductionsFlag
                      ? 'bg-red-500/5 border-red-500/20'
                      : 'bg-[#00C9A7]/5 border-[#00C9A7]/20'
                  }`}>
                    <h4 className="text-xs font-bold flex items-center gap-2 mb-1.5">
                      <ShieldAlert className={explanationData.aiExplanation.suspiciousDeductionsFlag ? 'text-red-400 h-4 w-4' : 'text-[#00C9A7] h-4 w-4'} />
                      Analytical Diagnostics Summary
                    </h4>
                    
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {explanationData.aiExplanation.explanation}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-800">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Audit Diagnosis</p>
                      <p className="text-xs font-semibold text-slate-200 mt-1 leading-relaxed">
                        {explanationData.aiExplanation.predictedReason}
                      </p>
                    </div>

                    <div className="mt-3">
                      <p className="text-[10px] font-bold text-[#00C9A7] uppercase tracking-wider">Corrective Action Suggested</p>
                      <p className="text-xs font-semibold text-[#00C9A7] mt-1 leading-relaxed">
                        {explanationData.aiExplanation.suggestedAction}
                      </p>
                    </div>
                  </div>

                  {/* Partner dispute letter templates & email templates */}
                  <div className="space-y-3">
                    {/* Template 1: Email */}
                    <div className={`border rounded-lg overflow-hidden ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                      <div className="p-2.5 bg-[#162535] border-b border-slate-800 flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-[#00C9A7]" />
                          Partner Operations Email Draft
                        </span>
                        <button
                          onClick={() => handleCopyToClipboard(explanationData.aiExplanation.emailDraft, 'email')}
                          className="px-2 py-0.5 rounded bg-[#00C9A7]/10 text-[#00C9A7] hover:bg-[#00C9A7] hover:text-[#0D1B2A] text-[10px] font-semibold flex items-center gap-1 transition-all border border-[#00C9A7]/20"
                        >
                          {copiedType === 'email' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedType === 'email' ? 'Copied!' : 'Copy Draft'}
                        </button>
                      </div>
                      <pre className="p-3 text-[11px] font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto bg-[#09141f]/80 text-slate-300">
                        {explanationData.aiExplanation.emailDraft}
                      </pre>
                    </div>

                    {/* Template 2: Dispute Letter */}
                    <div className={`border rounded-lg overflow-hidden ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                      <div className="p-2.5 bg-[#162535] border-b border-slate-800 flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-[#00C9A7]" />
                          Formal Commercial Dispute Letter
                        </span>
                        <button
                          onClick={() => handleCopyToClipboard(explanationData.aiExplanation.disputeLetter, 'letter')}
                          className="px-2 py-0.5 rounded bg-[#00C9A7]/10 text-[#00C9A7] hover:bg-[#00C9A7] hover:text-[#0D1B2A] text-[10px] font-semibold flex items-center gap-1 transition-all border border-[#00C9A7]/20"
                        >
                          {copiedType === 'letter' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedType === 'letter' ? 'Copied!' : 'Copy Document'}
                        </button>
                      </div>
                      <pre className="p-3 text-[11px] font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto bg-[#09141f]/80 text-slate-300">
                        {explanationData.aiExplanation.disputeLetter}
                      </pre>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">Failed to generate intelligence details.</div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#09141f] border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-[#00C9A7] text-white hover:bg-[#00b294]"
              >
                Finished Audit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
