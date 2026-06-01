import { RefreshCw, Download, Filter, X } from 'lucide-react';
import { useDashboardStore } from '../store';
import { useUrlSync } from '../hooks/useUrlSync';
import { downloadAuditReport } from '../report';
import { runAudit } from '../audit';
import { generateSuggestions, buildOptimizationSummary } from '../optimizer';
import type { CloudProvider, ResourceType } from '../providers/types';

const PROVIDER_OPTIONS: { value: CloudProvider; label: string; color: string }[] = [
  { value: 'aws', label: 'AWS', color: '#FF9900' },
  { value: 'aliyun', label: '阿里云', color: '#FF6A00' },
  { value: 'tencent', label: '腾讯云', color: '#006EFF' },
];

const RESOURCE_TYPE_OPTIONS: { value: ResourceType | 'all'; label: string }[] = [
  { value: 'all', label: '全部类型' },
  { value: 'compute', label: '计算资源' },
  { value: 'storage', label: '存储资源' },
  { value: 'network', label: '网络资源' },
];

const COST_RANGES = [
  { label: '全部', min: null, max: null },
  { label: '0-100', min: 0, max: 100 },
  { label: '100-500', min: 100, max: 500 },
  { label: '500-1000', min: 500, max: 1000 },
  { label: '1000+', min: 1000, max: null },
];

export default function Toolbar() {
  const { filters, setFilters, resetFilters, refreshData, compute, storage, network } = useDashboardStore();
  const { syncToUrl } = useUrlSync();

  const handleProviderToggle = (provider: CloudProvider) => {
    const current = filters.providers;
    const next = current.includes(provider)
      ? current.filter((p) => p !== provider)
      : [...current, provider];
    setFilters({ providers: next });
    setTimeout(syncToUrl, 0);
  };

  const handleResourceTypeChange = (value: ResourceType | 'all') => {
    setFilters({ resourceType: value });
    setTimeout(syncToUrl, 0);
  };

  const handleCostRangeChange = (min: number | null, max: number | null) => {
    setFilters({ costMin: min, costMax: max });
    setTimeout(syncToUrl, 0);
  };

  const handleRefresh = () => {
    refreshData();
  };

  const handleExport = () => {
    const auditResult = runAudit({ compute, storage, network });
    const suggestions = generateSuggestions(auditResult);
    const optimizationSummary = buildOptimizationSummary(suggestions);
    downloadAuditReport({
      generatedAt: new Date().toISOString(),
      version: '1.0.0',
      resources: { compute, storage, network },
      audit: auditResult,
      suggestions,
      summary: optimizationSummary,
    });
  };

  const hasActiveFilters = filters.providers.length > 0 || filters.resourceType !== 'all' || filters.costMin !== null || filters.costMax !== null;

  return (
    <div className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-700/50 px-6 py-3">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Filter size={16} />
          <span>筛选</span>
        </div>

        <div className="flex items-center gap-1.5">
          {PROVIDER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleProviderToggle(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border ${
                filters.providers.includes(opt.value)
                  ? 'border-transparent text-white shadow-lg'
                  : 'border-slate-600 text-slate-400 hover:border-slate-500 hover:text-slate-300'
              }`}
              style={
                filters.providers.includes(opt.value)
                  ? { backgroundColor: opt.color + '30', borderColor: opt.color, color: opt.color }
                  : undefined
              }
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="h-6 w-px bg-slate-700" />

        <select
          value={filters.resourceType}
          onChange={(e) => handleResourceTypeChange(e.target.value as ResourceType | 'all')}
          className="bg-slate-800 border border-slate-600 text-slate-300 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500 transition-colors"
        >
          {RESOURCE_TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="h-6 w-px bg-slate-700" />

        <div className="flex items-center gap-1.5">
          {COST_RANGES.map((range, idx) => {
            const isActive =
              filters.costMin === range.min && filters.costMax === range.max;
            return (
              <button
                key={idx}
                onClick={() => handleCostRangeChange(range.min, range.max)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                    : 'text-slate-400 border border-slate-600 hover:border-slate-500 hover:text-slate-300'
                }`}
              >
                ¥{range.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={() => {
                resetFilters();
                setTimeout(syncToUrl, 0);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors"
            >
              <X size={12} />
              清除筛选
            </button>
          )}

          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 border border-slate-600 hover:border-emerald-500/50 hover:text-emerald-400 transition-all duration-200"
          >
            <RefreshCw size={13} />
            刷新数据
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-900 bg-emerald-500 hover:bg-emerald-400 transition-all duration-200 shadow-lg shadow-emerald-500/20"
          >
            <Download size={13} />
            导出报告
          </button>
        </div>
      </div>
    </div>
  );
}
