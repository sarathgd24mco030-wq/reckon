import React, { useState } from 'react';
import { Search, Filter, AlertCircle, RefreshCw, ChevronRight, CheckCircle2, Copy, FileText, ArrowUpDown } from 'lucide-react';
import { ReconciliationResult } from '../types';
import { api } from '../services/api';

interface ReconciliationTableProps {
  results: ReconciliationResult[];
  onExplainClick: (record: ReconciliationResult) => void;
  onRefresh: () => void;
  isDarkMode: boolean;
}

type SortField = 'invoiceNo' | 'invoiceAmount' | 'varianceAmount' | 'marketplace' | 'status';
type SortOrder = 'asc' | 'desc';

export default function ReconciliationTable({ results, onExplainClick, onRefresh, isDarkMode }: ReconciliationTableProps) {
  const [search, setSearch] = useState('');
  const [marketplace, setMarketplace] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortField, setSortField] = useState<SortField>('invoiceNo');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Multi-marketplaces
  const marketplaces = ['All', 'Amazon', 'Flipkart', 'Meesho', 'Myntra', 'Jiomart'];
  const statuses = ['All', 'Matched', 'Mismatch', 'Missing', 'Duplicate'];

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Filter items
  let filtered = results.filter(r => {
    const matchesSearch = r.invoiceNo.toLowerCase().includes(search.toLowerCase()) || r.orderId.toLowerCase().includes(search.toLowerCase());
    const matchesMarket = marketplace === 'All' || r.marketplace === marketplace;
    const matchesStatus = status === 'All' || r.status === status;
    return matchesSearch && matchesMarket && matchesStatus;
  });

  // Sort items
  filtered.sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    if (sortField === 'invoiceAmount' || sortField === 'varianceAmount') {
      aVal = Number(aVal) || 0;
      bVal = Number(bVal) || 0;
    } else {
      aVal = String(aVal || '').toLowerCase();
      bVal = String(bVal || '').toLowerCase();
    }

    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const getStatusBadge = (s: ReconciliationResult['status']) => {
    const styles = {
      Matched: 'bg-emerald-500/10 text-[#00C9A7] border-emerald-500/20',
      Mismatch: 'bg-red-500/10 text-red-400 border-red-500/20',
      Missing: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      Duplicate: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    }[s];

    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${styles}`}>
        {s}
      </span>
    );
  };

  return (
    <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm mt-4`}>
      <div className="flex flex-col gap-3 mb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              Transactional Reconciliation Records
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Showing {filtered.length} of {results.length} total entries matched in this billing period.
            </p>
          </div>
          
          <button
            onClick={onRefresh}
            className={`px-3 py-1.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-semibold transition-all ${
              isDarkMode
                ? 'bg-[#162535] border-slate-800 text-slate-300 hover:text-white'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <RefreshCw className="h-3 w-3" />
            Refresh Records
          </button>
        </div>

        {/* Filters Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search Invoice/Order..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`pl-8 pr-3 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            />
          </div>

          {/* Marketplace Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Platform:</span>
            <select
              value={marketplace}
              onChange={(e) => setMarketplace(e.target.value)}
              className={`px-2 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {marketplaces.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Status:</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`px-2 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {statuses.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Reconciliation Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-700/30">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className={`border-b ${isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'} text-xs font-bold uppercase`}>
              <th className="py-2 px-3 cursor-pointer hover:bg-slate-700/10" onClick={() => handleSort('invoiceNo')}>
                <div className="flex items-center gap-1">
                  Invoice Number <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="py-2 px-3">Order ID</th>
              <th className="py-2 px-3 cursor-pointer hover:bg-slate-700/10" onClick={() => handleSort('marketplace')}>
                <div className="flex items-center gap-1">
                  Marketplace <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="py-2 px-3 text-right cursor-pointer hover:bg-slate-700/10" onClick={() => handleSort('invoiceAmount')}>
                <div className="flex items-center gap-1 justify-end">
                  Invoice Amt <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="py-2 px-3 text-right cursor-pointer hover:bg-slate-700/10" onClick={() => handleSort('varianceAmount')}>
                <div className="flex items-center gap-1 justify-end">
                  Variance (₹) <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="py-2 px-3 text-center cursor-pointer hover:bg-slate-700/10" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1 justify-center">
                  Status <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="py-2 px-3 text-center">AI Diagnostics</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/20 text-xs">
            {filtered.length > 0 ? (
              filtered.map((r) => {
                const isMismatch = r.status === 'Mismatch' || r.status === 'Missing';
                return (
                  <tr
                    key={r.id}
                    className={`hover:bg-slate-700/10 transition-colors ${
                      isDarkMode ? 'text-slate-300 border-b border-slate-800/50' : 'text-slate-700 border-b border-slate-100'
                    }`}
                  >
                    <td className="py-1.5 px-3 font-mono font-semibold text-slate-400">{r.invoiceNo}</td>
                    <td className="py-1.5 px-3 font-mono text-slate-500">{r.orderId}</td>
                    <td className="py-1.5 px-3">
                      <span className="font-semibold">{r.marketplace}</span>
                    </td>
                    <td className="py-1.5 px-3 text-right font-medium">
                      ₹{r.invoiceAmount.toLocaleString('en-IN')}
                    </td>
                    <td className={`py-1.5 px-3 text-right font-mono font-semibold ${
                      r.varianceAmount < 0 ? 'text-red-400' : r.varianceAmount > 0 ? 'text-emerald-400' : 'text-slate-400'
                    }`}>
                      {r.varianceAmount !== 0 ? (r.varianceAmount < 0 ? '-' : '+') : ''}
                      ₹{Math.abs(r.varianceAmount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-1.5 px-3 text-center">
                      {getStatusBadge(r.status)}
                    </td>
                    <td className="py-1.5 px-3 text-center">
                      {isMismatch ? (
                        <button
                          onClick={() => onExplainClick(r)}
                          className="px-2 py-1 rounded text-xs font-semibold bg-[#00C9A7]/10 text-[#00C9A7] border border-[#00C9A7]/20 hover:bg-[#00C9A7] hover:text-[#0D1B2A] transition-all flex items-center gap-1 mx-auto shadow-sm"
                        >
                          <AlertCircle className="h-3 w-3" />
                          Explain
                        </button>
                      ) : (
                        <div className="flex items-center justify-center text-slate-500 gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-xs font-medium text-slate-400">Reconciled</span>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                  No transaction records match the specified filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
