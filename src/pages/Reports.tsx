import React, { useState, useEffect } from 'react';
import { FileText, ShieldAlert, AlertTriangle, FileSpreadsheet, Eye, Loader } from 'lucide-react';
import { api } from '../services/api';
import ExportButton from '../components/ExportButton';
import ExceptionReport from '../components/ExceptionReport';

interface ReportsProps {
  isDarkMode: boolean;
}

export default function ReportsPage({ isDarkMode }: ReportsProps) {
  const [results, setResults] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'detailed' | 'exceptions' | 'missing' | 'executive'>('detailed');

  const fetchData = async () => {
    setLoading(true);
    try {
      const resResults = await api.getResults({});
      const resAgreements = await api.getAgreements();
      setResults(resResults);
      setAgreements(resAgreements);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader className="h-8 w-8 text-[#00C9A7] animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-400">Compiling monthly report sheets...</p>
      </div>
    );
  }

  // Generate customized export data structures based on report types
  const getDetailedReportData = () => {
    return results.map(r => ({
      'Invoice Number': r.invoiceNo,
      'Order ID': r.orderId,
      'Settlement ID': r.settlementId || 'N/A',
      'Marketplace': r.marketplace,
      'Invoice Amount (Gross)': r.invoiceAmount,
      'Variance Amount': r.varianceAmount,
      'Status': r.status,
      'Audit Explanation': r.aiReason || 'Cleared',
      'Audit Date': new Date(r.createdAt).toLocaleDateString()
    }));
  };

  const getExceptionReportData = () => {
    return results
      .filter(r => r.status === 'Mismatch' || r.status === 'Missing')
      .map(r => ({
        'Invoice Number': r.invoiceNo,
        'Marketplace': r.marketplace,
        'Variance Amount': r.varianceAmount,
        'Variance %': `${r.variancePct}%`,
        'Category': r.issueType || 'General Error',
        'Suggested Action': r.aiSuggestion || 'Check contracts'
      }));
  };

  const getMissingReportData = () => {
    return results
      .filter(r => r.status === 'Missing')
      .map(r => ({
        'Invoice ID': r.invoiceNo,
        'Order ID': r.orderId,
        'Platform': r.marketplace,
        'Lost Net Receivable': r.varianceAmount,
        'Reasoning': r.aiReason
      }));
  };

  const tabs = [
    { value: 'detailed', label: 'Detailed Reconciliation', icon: FileSpreadsheet },
    { value: 'exceptions', label: 'Exceptions Report', icon: ShieldAlert },
    { value: 'missing', label: 'Missing Transactions', icon: AlertTriangle },
    { value: 'executive', label: 'Executive Summary', icon: FileText }
  ];

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Financial Audits & Reports
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Export and analyze detailed multi-marketplace spreadsheets, executive briefs, and discrepancy lists.
          </p>
        </div>

        {/* Dynamic Export Button targeting the active tab dataset */}
        <ExportButton
          data={
            activeTab === 'detailed' ? getDetailedReportData() :
            activeTab === 'exceptions' ? getExceptionReportData() :
            activeTab === 'missing' ? getMissingReportData() :
            getDetailedReportData() // Fallback
          }
          fileName={`reckoniq_${activeTab}_report_june2026`}
          sheetName={activeTab.toUpperCase()}
          isDarkMode={isDarkMode}
        />
      </div>

      {/* Tabs navigation */}
      <div className={`p-1 rounded-xl flex flex-wrap gap-1 mb-5 border ${
        isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-slate-100 border-slate-200'
      }`}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === tab.value
                  ? 'bg-[#00C9A7] text-[#0D1B2A] shadow-sm font-bold'
                  : isDarkMode
                  ? 'text-slate-400 hover:text-white hover:bg-slate-800/30'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* RENDER DETAILED TABLE */}
      {activeTab === 'detailed' && (
        <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="overflow-x-auto rounded-lg border border-slate-700/30">
            <table className="w-full text-left border-collapse min-w-[1200px] text-xs">
              <thead>
                <tr className={`border-b ${isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'} font-bold uppercase`}>
                  <th className="py-2 px-3">Invoice</th>
                  <th className="py-2 px-3">Order ID</th>
                  <th className="py-2 px-3">Marketplace</th>
                  <th className="py-2 px-3 text-right">Invoice Amt</th>
                  <th className="py-2 px-3 text-right">Expected Rec</th>
                  <th className="py-2 px-3 text-right">Actual Settle</th>
                  <th className="py-2 px-3 text-right">Variance</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">AI Audit Explanation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/20">
                {results.map((r, idx) => (
                  <tr key={idx} className={`hover:bg-slate-700/10 ${isDarkMode ? 'text-slate-300 border-b border-slate-800/50' : 'text-slate-700 border-b border-slate-100'}`}>
                    <td className="py-1.5 px-3 font-mono font-semibold text-slate-400">{r.invoiceNo}</td>
                    <td className="py-1.5 px-3 font-mono text-slate-500">{r.orderId}</td>
                    <td className="py-1.5 px-3 font-semibold">{r.marketplace}</td>
                    <td className="py-1.5 px-3 text-right font-medium">₹{r.invoiceAmount.toLocaleString()}</td>
                    <td className="py-1.5 px-3 text-right">₹{(r.invoiceAmount * 0.85).toFixed(0)}</td>
                    <td className="py-1.5 px-3 text-right">
                      ₹{r.status === 'Missing' ? '0' : (r.invoiceAmount * 0.85 + r.varianceAmount).toFixed(0)}
                    </td>
                    <td className={`py-1.5 px-3 text-right font-mono font-semibold ${
                      r.varianceAmount < 0 ? 'text-red-400' : r.varianceAmount > 0 ? 'text-emerald-400' : 'text-slate-500'
                    }`}>
                      ₹{r.varianceAmount.toLocaleString()}
                    </td>
                    <td className="py-1.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                        r.status === 'Matched' ? 'bg-emerald-500/10 text-[#00C9A7]' :
                        r.status === 'Mismatch' ? 'bg-red-500/10 text-red-400' :
                        'bg-orange-500/10 text-orange-400'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-1.5 px-3 text-slate-400 max-w-sm truncate" title={r.aiReason}>
                      {r.aiReason || 'Approved'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER EXCEPTIONS REPORT */}
      {activeTab === 'exceptions' && (
        <ExceptionReport
          results={results}
          onExplainClick={() => {}}
          isDarkMode={isDarkMode}
        />
      )}

      {/* RENDER MISSING TRANSACTIONS */}
      {activeTab === 'missing' && (
        <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="mb-3">
            <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              Missing Platform Credit Ledger
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Identified invoices raised by the client sales team where no matching settlement reports are found.
            </p>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-700/30">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className={`border-b ${isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'} font-bold uppercase`}>
                  <th className="py-2 px-3">Invoice No</th>
                  <th className="py-2 px-3">Order ID</th>
                  <th className="py-2 px-3">Marketplace</th>
                  <th className="py-2 px-3 text-right">Invoice Amount</th>
                  <th className="py-2 px-3 text-right">Lost Expected Receivable</th>
                  <th className="py-2 px-3">Diagnostic Action Suggested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/20">
                {results.filter(r => r.status === 'Missing').map((r, idx) => (
                  <tr key={idx} className={`hover:bg-slate-700/10 ${isDarkMode ? 'text-slate-300 border-b border-slate-800/50' : 'text-slate-700 border-b border-slate-100'}`}>
                    <td className="py-1.5 px-3 font-mono font-semibold text-slate-400">{r.invoiceNo}</td>
                    <td className="py-1.5 px-3 font-mono text-slate-500">{r.orderId}</td>
                    <td className="py-1.5 px-3 font-bold">{r.marketplace}</td>
                    <td className="py-1.5 px-3 text-right font-medium">₹{r.invoiceAmount.toLocaleString()}</td>
                    <td className="py-1.5 px-3 text-right font-bold text-orange-400">
                      ₹{Math.abs(r.varianceAmount).toLocaleString()}
                    </td>
                    <td className="py-1.5 px-3 text-slate-400">{r.aiSuggestion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER EXECUTIVE SUMMARY */}
      {activeTab === 'executive' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Executive Column 1: Marketplace wise Performance Aggregates */}
          <div className={`md:col-span-2 p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
            <h3 className={`text-sm font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              Marketplace Commercial Slabs Summary
            </h3>
            <div className="overflow-x-auto rounded-lg border border-slate-700/30">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className={`border-b ${isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'} font-bold uppercase`}>
                    <th className="py-2 px-3">Marketplace Name</th>
                    <th className="py-2 px-3 text-center">Agreed Commission</th>
                    <th className="py-2 px-3 text-center">Agreed Discount</th>
                    <th className="py-2 px-3 text-right">Audit Leakage Detected</th>
                    <th className="py-2 px-3 text-center">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/20">
                  {agreements.map((a, i) => {
                    // calculate sum of variance for this marketplace
                    const vSum = results
                      .filter(r => r.marketplace === a.marketplaceName)
                      .reduce((acc, r) => acc + r.varianceAmount, 0);

                    return (
                      <tr key={i} className={`hover:bg-slate-700/10 ${isDarkMode ? 'text-slate-300 border-b border-slate-800/50' : 'text-slate-700 border-b border-slate-100'}`}>
                        <td className="py-1.5 px-3 font-bold">{a.marketplaceName}</td>
                        <td className="py-1.5 px-3 text-center">{a.commissionPct}%</td>
                        <td className="py-1.5 px-3 text-center">{a.discountPct}%</td>
                        <td className="py-1.5 px-3 text-right font-mono font-bold text-red-400">
                          -₹{Math.abs(vSum).toLocaleString()}
                        </td>
                        <td className="py-1.5 px-3 text-center">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            vSum < -500 ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-[#00C9A7]'
                          }`}>
                            {vSum < -500 ? 'Variance High' : 'Variance Low'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Executive Column 2: Audit Recovery Priority List */}
          <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
            <h3 className={`text-sm font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              Recovery Priorities (Action Tracker)
            </h3>
            
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider block">Priority 1: High Leakage</span>
                <p className="text-xs font-semibold text-slate-200 mt-1">Amazon Overcharged Auditing</p>
                <p className="text-[10px] text-slate-500 mt-1">Excessive commissions applied on 15 records. Total leak: ₹14,500.</p>
              </div>

              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Priority 2: Medium Leakage</span>
                <p className="text-xs font-semibold text-slate-200 mt-1">Myntra Promotional Slashes</p>
                <p className="text-[10px] text-slate-500 mt-1">Unapproved sponsored discounts logged on 10 records. Leak: ₹8,400.</p>
              </div>

              <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/10">
                <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block">Priority 3: Missing Credits</span>
                <p className="text-xs font-semibold text-slate-200 mt-1">Jiomart Missing Settlements</p>
                <p className="text-[10px] text-slate-500 mt-1">8 client invoices are not reported in settlement books. Leak: ₹12,000.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
