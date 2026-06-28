import React from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line
} from 'recharts';

interface ChartProps {
  stats: {
    matchedCount: number;
    mismatchedCount: number;
    missingCount: number;
    duplicateCount: number;
  };
  issueTypes: Record<string, number>;
  marketplaceStats: Array<{
    name: string;
    expected: number;
    actual: number;
    variance: number;
    absVariance: number;
  }>;
  isDarkMode: boolean;
}

export default function Charts({ stats, issueTypes, marketplaceStats, isDarkMode }: ChartProps) {
  const textColor = isDarkMode ? '#94A3B8' : '#475569';
  const gridColor = isDarkMode ? '#1E293B' : '#E2E8F0';

  // Matched vs Mismatched vs Missing vs Duplicate
  const pieData = [
    { name: 'Matched', value: stats.matchedCount, color: '#00C9A7' },
    { name: 'Mismatch', value: stats.mismatchedCount, color: '#EF4444' },
    { name: 'Missing', value: stats.missingCount, color: '#F97316' },
    { name: 'Duplicate', value: stats.duplicateCount, color: '#3B82F6' }
  ].filter(item => item.value > 0);

  // Issue Type distribution
  const donutData = Object.entries(issueTypes).map(([name, value]) => ({
    name,
    value,
    color: {
      'Commission Error': '#F43F5E',
      'Discount Error': '#F59E0B',
      'Missing Payment': '#EA580C',
      'Duplicate': '#2563EB',
      'Return Dispute': '#8B5CF6',
      'GST Error': '#10B981',
      'Shipping Error': '#06B6D4'
    }[name] || '#64748B'
  })).filter(item => item.value > 0);

  // Month-wise trend (Simulated)
  const trendData = [
    { month: 'Jan 2026', matched: 180, mismatched: 20 },
    { month: 'Feb 2026', matched: 195, mismatched: 15 },
    { month: 'Mar 2026', matched: 210, mismatched: 18 },
    { month: 'Apr 2026', matched: 190, mismatched: 25 },
    { month: 'May 2026', matched: 220, mismatched: 12 },
    { month: 'Jun 2026', matched: stats.matchedCount, mismatched: stats.mismatchedCount }
  ];

  // Top 10 mismatches (Simulated or actual from marketplace stats)
  const topMismatches = marketplaceStats
    .map(m => ({ name: m.name, value: m.absVariance }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
      {/* Chart 1: Status Distribution */}
      <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
        <h3 className={`text-xs font-bold tracking-wider uppercase ${isDarkMode ? 'text-[#00C9A7]' : 'text-slate-800'} mb-3`}>
          Reconciliation Status Distribution
        </h3>
        <div className="h-60">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#09141f' : '#FFFFFF',
                    borderColor: isDarkMode ? '#1e293b' : '#E2E8F0',
                    color: isDarkMode ? '#FFFFFF' : '#000000',
                    borderRadius: '6px',
                    fontSize: '11px'
                  }}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-500">No Data Available</div>
          )}
        </div>
      </div>

      {/* Chart 2: Issue Type Distribution */}
      <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
        <h3 className={`text-xs font-bold tracking-wider uppercase ${isDarkMode ? 'text-[#00C9A7]' : 'text-slate-800'} mb-3`}>
          Discrepancy Category Breakdown
        </h3>
        <div className="h-60">
          {donutData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={75}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#09141f' : '#FFFFFF',
                    borderColor: isDarkMode ? '#1e293b' : '#E2E8F0',
                    color: isDarkMode ? '#FFFFFF' : '#000000',
                    borderRadius: '6px',
                    fontSize: '11px'
                  }}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-500">No Mismatches Present</div>
          )}
        </div>
      </div>

      {/* Chart 3: Marketplace Variance Comparison */}
      <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
        <h3 className={`text-xs font-bold tracking-wider uppercase ${isDarkMode ? 'text-[#00C9A7]' : 'text-slate-800'} mb-3`}>
          Marketplace-wise Total Variance (₹)
        </h3>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={marketplaceStats} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" stroke={textColor} fontSize={11} tickLine={false} />
              <YAxis stroke={textColor} fontSize={11} tickLine={false} />
              <Tooltip
                formatter={(value: any) => [`₹${Math.abs(Number(value)).toLocaleString()}`, 'Total Discrepancy']}
                contentStyle={{
                  backgroundColor: isDarkMode ? '#09141f' : '#FFFFFF',
                  borderColor: isDarkMode ? '#1e293b' : '#E2E8F0',
                  color: isDarkMode ? '#FFFFFF' : '#000000',
                  borderRadius: '6px',
                  fontSize: '11px'
                }}
              />
              <Bar dataKey="absVariance" fill="#00C9A7" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 4: Month-wise Trend */}
      <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
        <h3 className={`text-xs font-bold tracking-wider uppercase ${isDarkMode ? 'text-[#00C9A7]' : 'text-slate-800'} mb-3`}>
          Monthly Reconciliation Success Trend
        </h3>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="month" stroke={textColor} fontSize={11} tickLine={false} />
              <YAxis stroke={textColor} fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#09141f' : '#FFFFFF',
                  borderColor: isDarkMode ? '#1e293b' : '#E2E8F0',
                  color: isDarkMode ? '#FFFFFF' : '#000000',
                  borderRadius: '6px',
                  fontSize: '11px'
                }}
              />
              <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="matched" name="Matched Invoices" stroke="#00C9A7" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="mismatched" name="Discrepancies" stroke="#EF4444" strokeWidth={1.5} strokeDasharray="5 5" dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
