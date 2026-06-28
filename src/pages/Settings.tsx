import React, { useState, useEffect } from 'react';
import { Settings, Shield, Plus, Edit3, Check, Loader, Clipboard, Landmark, Trash } from 'lucide-react';
import { api } from '../services/api';
import { MarketplaceAgreement, AuditLog } from '../types';

interface SettingsProps {
  isDarkMode: boolean;
}

export default function SettingsPage({ isDarkMode }: SettingsProps) {
  const [user, setUser] = useState<any>(null);
  const [agreements, setAgreements] = useState<MarketplaceAgreement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit agreement modal / drawer state
  const [editingAgreement, setEditingAgreement] = useState<MarketplaceAgreement | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const resAgreements = await api.getAgreements();
      const resLogs = await api.getAuditLogs();
      setAgreements(resAgreements);
      setAuditLogs(resLogs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUser(api.getCurrentUser());
    fetchData();
  }, []);

  const handleEditClick = (agree: MarketplaceAgreement) => {
    setEditingAgreement({ ...agree });
  };

  const handleInputChange = (field: keyof MarketplaceAgreement, val: any) => {
    if (!editingAgreement) return;
    setEditingAgreement({
      ...editingAgreement,
      [field]: val
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgreement || !user) return;

    setSaving(true);
    try {
      await api.saveAgreement(user.id, user.name, editingAgreement);
      setEditingAgreement(null);
      await fetchData();
    } catch (e) {
      console.error(e);
      alert("Failed to save marketplace agreement terms.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader className="h-8 w-8 text-[#00C9A7] animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-400">Loading system parameters...</p>
      </div>
    );
  }

  const isAdmin = user.role === 'Admin';

  return (
    <div className="space-y-6">
      <div>
        <h2 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
          Commercial Slabs & Audit Settings
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Configure marketplace commission, discount thresholds, and shipping policies. Review system audit trails.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* AGREEMENTS CONFIGURATION LIST */}
        <div className="lg:col-span-2 space-y-4">
          <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-700/30">
              <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'} flex items-center gap-1.5`}>
                <Landmark className="h-4 w-4 text-[#00C9A7]" />
                Marketplace Slabs Agreements
              </h3>
              {!isAdmin && (
                <span className="text-[10px] font-bold text-slate-500 uppercase">Read-Only Mode</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {agreements.map(agree => (
                <div
                  key={agree.id}
                  className={`p-3 rounded-lg border flex flex-col justify-between ${
                    isDarkMode ? 'bg-[#162535] border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                        {agree.marketplaceName}
                      </h4>
                      <p className="text-[10px] text-slate-500">Effective: {agree.effectiveFrom} to {agree.effectiveTo}</p>
                    </div>

                    {isAdmin && (
                      <button
                        onClick={() => handleEditClick(agree)}
                        className="p-1 text-slate-400 hover:text-[#00C9A7] hover:bg-slate-700/20 rounded transition-colors"
                        title="Edit Commercial Agreement"
                      >
                        <Edit3 className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 mt-3 pt-2.5 border-t border-slate-700/20 text-[10px]">
                    <div>
                      <span className="text-slate-500 block">Commission</span>
                      <span className={`font-bold font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>{agree.commissionPct}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Discount</span>
                      <span className={`font-bold font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>{agree.discountPct}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Shipping fee</span>
                      <span className={`font-bold font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>₹{agree.shippingRate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EDIT AGREEMENT DRAWER / OVERLAY FORM */}
          {editingAgreement && (
            <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm" onClick={() => setEditingAgreement(null)} />
              
              <form
                onSubmit={handleSave}
                className={`relative w-full max-w-md rounded-xl border shadow-2xl overflow-hidden ${
                  isDarkMode ? 'bg-[#09141f] border-slate-800 text-white' : 'bg-white text-slate-800 border-slate-200'
                }`}
                id="edit-agreement-form"
              >
                <div className="p-4 bg-[#09141f] text-white border-b border-slate-800">
                  <h3 className="text-xs font-black uppercase tracking-wide text-[#00C9A7]">
                    Edit Commercial Terms: {editingAgreement.marketplaceName}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">Configure valid commissions and promo rates matching contract parameters.</p>
                </div>

                <div className="p-4 space-y-3 max-h-[350px] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Platform Commission %</label>
                      <input
                        type="number"
                        step="0.1"
                        value={editingAgreement.commissionPct}
                        onChange={(e) => handleInputChange('commissionPct', parseFloat(e.target.value))}
                        className={`px-2.5 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                          isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Sponsored Discount %</label>
                      <input
                        type="number"
                        step="0.1"
                        value={editingAgreement.discountPct}
                        onChange={(e) => handleInputChange('discountPct', parseFloat(e.target.value))}
                        className={`px-2.5 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                          isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">GST Rate %</label>
                      <input
                        type="number"
                        value={editingAgreement.gstRate}
                        onChange={(e) => handleInputChange('gstRate', parseInt(e.target.value))}
                        className={`px-2.5 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                          isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Standard Shipping Fee (₹)</label>
                      <input
                        type="number"
                        value={editingAgreement.shippingRate}
                        onChange={(e) => handleInputChange('shippingRate', parseInt(e.target.value))}
                        className={`px-2.5 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                          isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Effective From</label>
                      <input
                        type="date"
                        value={editingAgreement.effectiveFrom}
                        onChange={(e) => handleInputChange('effectiveFrom', e.target.value)}
                        className={`px-2.5 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                          isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Effective To</label>
                      <input
                        type="date"
                        value={editingAgreement.effectiveTo}
                        onChange={(e) => handleInputChange('effectiveTo', e.target.value)}
                        className={`px-2.5 py-1.5 text-xs rounded-lg border w-full focus:outline-none focus:border-[#00C9A7] ${
                          isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-[#09141f] border-t border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingAgreement(null)}
                    className="px-3 py-1.5 border border-slate-800 text-slate-400 text-xs font-semibold rounded hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-3.5 py-1.5 bg-[#00C9A7] text-[#0D1B2A] text-xs font-bold rounded flex items-center gap-1 hover:bg-[#00C9A7]/90"
                    id="save-agreement-btn"
                  >
                    {saving ? <Loader className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                    Save Parameters
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* SYSTEM AUDIT LOG PANEL */}
        <div>
          <div className={`p-4 rounded-xl border h-full ${isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
            <h3 className={`text-sm font-bold mb-4 pb-3 border-b border-slate-700/30 flex items-center gap-1.5 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              <Clipboard className="h-4 w-4 text-[#00C9A7]" />
              System Audit Trails
            </h3>

            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
              {auditLogs.map(log => (
                <div
                  key={log.id}
                  className={`p-2.5 rounded-lg border ${
                    isDarkMode ? 'bg-[#162535] border-slate-800' : 'bg-slate-50 border-slate-200'
                  } text-[10px]`}
                >
                  <div className="flex justify-between items-center">
                    <span className={`font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                      {log.userName}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="mt-1 flex justify-between items-center text-slate-400 text-[9px]">
                    <div>
                      Action: <span className="font-semibold text-[#00C9A7]">{log.action}</span>
                    </div>
                    <div>
                      IP: <span className="font-mono">{log.ipAddress}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
