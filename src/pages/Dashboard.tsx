import React, { useState, useEffect } from 'react';
import { Database, Percent, TrendingDown, Landmark, Search, Calendar, LandmarkIcon, RefreshCw, AlertTriangle, ArrowRightLeft, CreditCard } from 'lucide-react';
import { api } from '../services/api';
import Charts from '../components/Charts';

interface DashboardProps {
  isDarkMode: boolean;
}

export default function Dashboard({ isDarkMode }: DashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [issueTypes, setIssueTypes] = useState<any>({});
  const [marketplaceStats, setMarketplaceStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.getDashboardStats();
      setStats(res.stats);
      setIssueTypes(res.issueTypes);
      setMarketplaceStats(res.marketplaceStats);
    } catch (e) {
      console.error("Failed to load dashboard metrics", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <RefreshCw className="h-8 w-8 text-[#00C9A7] animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-400">Loading portfolio analytics...</p>
      </div>
    );
  }

  // Cards layout configurations
  const metrics = [
    {
      title: 'Total Records Processed',
      value: stats.totalRecordsProcessed.toLocaleString(),
      icon: Database,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10'
    },
    {
      title: 'Matched Records',
      value: `${stats.matchedCount.toLocaleString()} (${stats.matchedPct}%)`,
      icon: Percent,
      color: 'text-[#00C9A7]',
      bg: 'bg-[#00C9A7]/10'
    },
    {
      title: 'Discrepancy Records',
      value: `${stats.mismatchedCount.toLocaleString()} (${stats.mismatchedPct}%)`,
      icon: TrendingDown,
      color: 'text-red-400',
      bg: 'bg-red-500/10'
    },
    {
      title: 'Missing Settlements',
      value: stats.missingCount.toLocaleString(),
      icon: AlertTriangle,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10'
    },
    {
      title: 'Duplicate Credit Transactions',
      value: stats.duplicateCount.toLocaleString(),
      icon: ArrowRightLeft,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10'
    },
    {
      title: 'Expected Receivable Amount',
      value: `₹${stats.totalExpectedReceivable.toLocaleString('en-IN')}`,
      icon: LandmarkIcon,
      color: 'text-[#00C9A7]',
      bg: 'bg-[#00C9A7]/10'
    },
    {
      title: 'Actual Marketplace Credit',
      value: `₹${stats.totalActualSettlement.toLocaleString('en-IN')}`,
      icon: Landmark,
      color: 'text-[#00C9A7]',
      bg: 'bg-[#00C9A7]/10'
    },
    {
      title: 'Net Audit Variance',
      value: `₹${stats.totalVariance.toLocaleString('en-IN')}`,
      icon: CreditCard,
      color: stats.totalVariance < 0 ? 'text-red-400' : 'text-[#00C9A7]',
      bg: stats.totalVariance < 0 ? 'bg-red-500/10' : 'bg-[#00C9A7]/10'
    }
  ];

  return (
    <div>
      {/* Header section with KPIs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Financial Reconciliation Overview
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            ReckonIQ monitors continuous ledger variance, platform commission slabs, and dispute recovery pools.
          </p>
        </div>

        {/* Date Filter & Actions */}
        <div className="flex items-center gap-2">
          <div className={`px-2.5 py-1 rounded-lg border flex items-center gap-2 text-xs font-semibold ${
            isDarkMode ? 'bg-[#09141f] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600 shadow-sm'
          }`}>
            <Calendar className="h-3.5 w-3.5 text-[#00C9A7]" />
            <span>June 2026 (Active Billing)</span>
          </div>
          
          <button
            onClick={fetchStats}
            className="p-2 bg-[#00C9A7]/10 text-[#00C9A7] border border-[#00C9A7]/20 rounded-lg hover:bg-[#00C9A7] hover:text-[#0D1B2A] active:scale-95 transition-all"
            title="Refresh statistics"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Recovery potential alert banner */}
      {stats.recoveryPotential > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-red-500/15 via-orange-500/5 to-transparent border border-red-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-500/10 text-red-400 rounded-lg border border-red-500/20 shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Detected Revenue Leakages Found
              </h4>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
                We discovered a total of <span className="text-red-400 font-bold">₹{stats.recoveryPotential.toLocaleString('en-IN')}</span> in uncollected, overcharged commission services, incorrect sponsored promotions, and missing marketplace payments.
              </p>
            </div>
          </div>
          
          <div className="text-left md:text-right shrink-0">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 block">Recovery Potential</span>
            <span className="text-xl font-black text-[#00C9A7]">₹{stats.recoveryPotential.toLocaleString('en-IN')}</span>
          </div>
        </div>
      )}

      {/* Grid of KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className={`p-4 rounded-xl border flex items-center gap-3.5 transition-all hover:scale-[1.01] ${
                isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className={`p-2.5 rounded-lg border ${card.bg} border-current/10 shrink-0`}>
                <Icon className={`h-4.5 w-4.5 ${card.color}`} />
              </div>
              
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">{card.title}</span>
                <span className={`text-base font-black mt-0.5 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{card.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Charts section */}
      <Charts
        stats={stats}
        issueTypes={issueTypes}
        marketplaceStats={marketplaceStats}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
