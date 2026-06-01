import { useState } from 'react';
import { AlertTriangle, HardDrive, Globe, Cpu } from 'lucide-react';
import { useFilteredResources } from '../hooks/useFilteredResources';
import { runAudit } from '../audit';
import type { CloudProvider } from '../providers/types';

const providerLabels: Record<CloudProvider, string> = {
  aws: 'AWS',
  aliyun: '阿里云',
  tencent: '腾讯云',
};

const providerBadgeColors: Record<CloudProvider, string> = {
  aws: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  aliyun: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  tencent: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
};

type TabKey = 'idle' | 'lowUtil' | 'disks' | 'eips';

export default function AuditPanel() {
  const [activeTab, setActiveTab] = useState<TabKey>('idle');
  const { compute, storage, network } = useFilteredResources();
  const auditResult = runAudit({ compute, storage, network });

  const tabs: { key: TabKey; label: string; icon: typeof Cpu; count: number; waste: number }[] = [
    { key: 'idle', label: '闲置实例', icon: Cpu, count: auditResult.summary.idleCount, waste: auditResult.summary.idleWaste },
    { key: 'lowUtil', label: '低利用率', icon: AlertTriangle, count: auditResult.summary.lowUtilCount, waste: auditResult.summary.lowUtilWaste },
    { key: 'disks', label: '未挂载磁盘', icon: HardDrive, count: auditResult.summary.unattachedDiskCount, waste: auditResult.summary.diskWaste },
    { key: 'eips', label: '未关联弹性IP', icon: Globe, count: auditResult.summary.unassociatedEipCount, waste: auditResult.summary.eipWaste },
  ];

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-700/50 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">成本审计</h2>
        <div className="flex items-center gap-3">
          {tabs.map((tab) => (
            <div key={tab.key} className="text-xs text-slate-500">
              <span className={tab.count > 0 ? 'text-amber-400 font-mono' : 'text-slate-600'}>{tab.count}</span> {tab.label}
            </div>
          ))}
        </div>
      </div>

      <div className="flex border-b border-slate-700/50">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 text-xs font-medium transition-all duration-200 border-b-2 ${
              activeTab === tab.key
                ? 'text-emerald-400 border-emerald-400 bg-emerald-500/5'
                : 'text-slate-400 border-transparent hover:text-slate-300'
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
            {tab.count > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                activeTab === tab.key ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-3 p-4 bg-slate-900/30">
        {tabs.map((tab) => (
          <div
            key={tab.key}
            className={`rounded-lg border p-3 transition-all duration-200 ${
              activeTab === tab.key
                ? 'border-emerald-500/30 bg-emerald-500/5'
                : 'border-slate-700/30 bg-slate-800/30'
            }`}
          >
            <p className="text-[10px] text-slate-500 mb-1">{tab.label}</p>
            <p className={`text-lg font-bold font-mono ${
              tab.count > 0 ? 'text-amber-400' : 'text-slate-500'
            }`}>{tab.count}</p>
            <p className="text-[10px] text-red-400/70 mt-0.5">浪费 ¥{tab.waste.toFixed(0)}/月</p>
          </div>
        ))}
      </div>

      <div className="max-h-[400px] overflow-auto">
        {activeTab === 'idle' && (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-800">
              <tr className="text-slate-500 text-left">
                <th className="px-4 py-2 font-medium">名称</th>
                <th className="px-4 py-2 font-medium">云厂商</th>
                <th className="px-4 py-2 font-medium">实例类型</th>
                <th className="px-4 py-2 font-medium">地域</th>
                <th className="px-4 py-2 font-medium">CPU利用率</th>
                <th className="px-4 py-2 font-medium">月费用</th>
                <th className="px-4 py-2 font-medium">状态</th>
              </tr>
            </thead>
            <tbody>
              {auditResult.idleInstances.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-slate-600">无闲置实例</td></tr>
              ) : (
                auditResult.idleInstances.map((r) => (
                  <tr key={r.id} className="border-t border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-2.5 text-slate-300 font-mono">{r.name}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${providerBadgeColors[r.provider]}`}>
                        {providerLabels[r.provider]}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400 font-mono">{r.instanceType}</td>
                    <td className="px-4 py-2.5 text-slate-400">{r.region}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-red-400 font-mono">{r.cpuUtilization}%</span>
                    </td>
                    <td className="px-4 py-2.5 text-amber-400 font-mono">¥{r.monthlyCost}</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-500/10 text-red-400 border border-red-500/30">
                        闲置
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'lowUtil' && (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-800">
              <tr className="text-slate-500 text-left">
                <th className="px-4 py-2 font-medium">名称</th>
                <th className="px-4 py-2 font-medium">云厂商</th>
                <th className="px-4 py-2 font-medium">实例类型</th>
                <th className="px-4 py-2 font-medium">CPU利用率</th>
                <th className="px-4 py-2 font-medium">月费用</th>
              </tr>
            </thead>
            <tbody>
              {auditResult.lowUtilInstances.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-600">无低利用率实例</td></tr>
              ) : (
                auditResult.lowUtilInstances.map((r) => (
                  <tr key={r.id} className="border-t border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-2.5 text-slate-300 font-mono">{r.name}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${providerBadgeColors[r.provider]}`}>
                        {providerLabels[r.provider]}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400 font-mono">{r.instanceType}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-amber-400 font-mono">{r.cpuUtilization}%</span>
                    </td>
                    <td className="px-4 py-2.5 text-amber-400 font-mono">¥{r.monthlyCost}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'disks' && (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-800">
              <tr className="text-slate-500 text-left">
                <th className="px-4 py-2 font-medium">名称</th>
                <th className="px-4 py-2 font-medium">云厂商</th>
                <th className="px-4 py-2 font-medium">磁盘类型</th>
                <th className="px-4 py-2 font-medium">容量</th>
                <th className="px-4 py-2 font-medium">月费用</th>
              </tr>
            </thead>
            <tbody>
              {auditResult.unattachedDisks.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-600">无未挂载磁盘</td></tr>
              ) : (
                auditResult.unattachedDisks.map((r) => (
                  <tr key={r.id} className="border-t border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-2.5 text-slate-300 font-mono">{r.name}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${providerBadgeColors[r.provider]}`}>
                        {providerLabels[r.provider]}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400">{r.diskType}</td>
                    <td className="px-4 py-2.5 text-slate-400 font-mono">{r.capacityGB}GB</td>
                    <td className="px-4 py-2.5 text-amber-400 font-mono">¥{r.monthlyCost}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'eips' && (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-800">
              <tr className="text-slate-500 text-left">
                <th className="px-4 py-2 font-medium">名称</th>
                <th className="px-4 py-2 font-medium">云厂商</th>
                <th className="px-4 py-2 font-medium">地域</th>
                <th className="px-4 py-2 font-medium">月费用</th>
              </tr>
            </thead>
            <tbody>
              {auditResult.unassociatedEips.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-8 text-slate-600">无未关联弹性IP</td></tr>
              ) : (
                auditResult.unassociatedEips.map((r) => (
                  <tr key={r.id} className="border-t border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-2.5 text-slate-300 font-mono">{r.name}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${providerBadgeColors[r.provider]}`}>
                        {providerLabels[r.provider]}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400">{r.region}</td>
                    <td className="px-4 py-2.5 text-amber-400 font-mono">¥{r.monthlyCost}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
