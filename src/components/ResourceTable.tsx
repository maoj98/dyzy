import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useFilteredResources } from '../hooks/useFilteredResources';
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

const resourceTypeLabels: Record<string, string> = {
  compute: '计算',
  storage: '存储',
  network: '网络',
};

const resourceTypeColors: Record<string, string> = {
  compute: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  storage: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  network: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
};

const PAGE_SIZE = 15;

interface FlatResource {
  id: string;
  name: string;
  provider: CloudProvider;
  resourceType: string;
  region: string;
  detail: string;
  monthlyCost: number;
  status: string;
}

export default function ResourceTable() {
  const [page, setPage] = useState(0);
  const { compute, storage, network } = useFilteredResources();

  const flatResources = useMemo<FlatResource[]>(() => {
    const items: FlatResource[] = [];
    compute.forEach((r) => {
      items.push({
        id: r.id,
        name: r.name,
        provider: r.provider,
        resourceType: 'compute',
        region: r.region,
        detail: `${r.instanceType} | ${r.cpuCores}vCPU | ${r.memoryGB}GB`,
        monthlyCost: r.monthlyCost,
        status: r.status,
      });
    });
    storage.forEach((r) => {
      items.push({
        id: r.id,
        name: r.name,
        provider: r.provider,
        resourceType: 'storage',
        region: r.region,
        detail: `${r.diskType} | ${r.capacityGB}GB | ${r.iops} IOPS`,
        monthlyCost: r.monthlyCost,
        status: r.status,
      });
    });
    network.forEach((r) => {
      items.push({
        id: r.id,
        name: r.name,
        provider: r.provider,
        resourceType: 'network',
        region: r.region,
        detail: `${r.resourceType} | ${r.bandwidthMbps}Mbps`,
        monthlyCost: r.monthlyCost,
        status: r.status,
      });
    });
    return items;
  }, [compute, storage, network]);

  const totalPages = Math.ceil(flatResources.length / PAGE_SIZE);
  const pagedResources = flatResources.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalCost = Math.round(flatResources.reduce((s, r) => s + r.monthlyCost, 0) * 100) / 100;

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      running: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      stopped: 'bg-slate-600/30 text-slate-400 border-slate-600/30',
      'in-use': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      available: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      associated: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      unassociated: 'bg-red-500/15 text-red-400 border-red-500/30',
    };
    const labels: Record<string, string> = {
      running: '运行中',
      stopped: '已停止',
      'in-use': '使用中',
      available: '可用',
      associated: '已关联',
      unassociated: '未关联',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] border ${colors[status] || 'bg-slate-600/30 text-slate-400 border-slate-600/30'}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-700/50 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">资源总览</h2>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>共 <span className="text-slate-300 font-mono">{flatResources.length}</span> 条资源</span>
          <span className="h-3 w-px bg-slate-700" />
          <span>总月费 <span className="text-emerald-400 font-mono font-bold">¥{totalCost.toLocaleString()}</span></span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-800/80">
            <tr className="text-slate-500 text-left">
              <th className="px-4 py-2.5 font-medium">名称</th>
              <th className="px-4 py-2.5 font-medium">云厂商</th>
              <th className="px-4 py-2.5 font-medium">类型</th>
              <th className="px-4 py-2.5 font-medium">详情</th>
              <th className="px-4 py-2.5 font-medium">地域</th>
              <th className="px-4 py-2.5 font-medium">月费用</th>
              <th className="px-4 py-2.5 font-medium">状态</th>
            </tr>
          </thead>
          <tbody>
            {pagedResources.map((r) => (
              <tr key={r.id} className="border-t border-slate-700/20 hover:bg-slate-700/15 transition-colors">
                <td className="px-4 py-2.5 text-slate-300 font-mono whitespace-nowrap">{r.name}</td>
                <td className="px-4 py-2.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] border ${providerBadgeColors[r.provider]}`}>
                    {providerLabels[r.provider]}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] border ${resourceTypeColors[r.resourceType]}`}>
                    {resourceTypeLabels[r.resourceType]}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-slate-400 font-mono whitespace-nowrap max-w-[250px] truncate">{r.detail}</td>
                <td className="px-4 py-2.5 text-slate-400 whitespace-nowrap">{r.region}</td>
                <td className="px-4 py-2.5 text-slate-300 font-mono whitespace-nowrap">¥{r.monthlyCost}</td>
                <td className="px-4 py-2.5">{statusBadge(r.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-700/30">
          <span className="text-xs text-slate-500">
            第 {page + 1}/{totalPages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="p-1.5 rounded border border-slate-600 text-slate-400 hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page >= totalPages - 1}
              className="p-1.5 rounded border border-slate-600 text-slate-400 hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
