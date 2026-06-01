import { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, TrendingDown } from 'lucide-react';
import { useFilteredResources } from '../hooks/useFilteredResources';
import { runAudit } from '../audit';
import { generateSuggestions, buildOptimizationSummary } from '../optimizer';
import FunnelChart from './FunnelChart';
import ConfigComparison from './ConfigComparison';
import type { OptimizationSuggestion } from '../optimizer/types';

const typeIcons: Record<string, string> = {
  downgrade: '⬇️',
  release: '🗑️',
  consolidate: '📦',
};

const typeLabels: Record<string, string> = {
  downgrade: '降配',
  release: '释放',
  consolidate: '合并',
};

const typeColors: Record<string, string> = {
  downgrade: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  release: 'bg-red-500/15 text-red-400 border-red-500/30',
  consolidate: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
};

function SuggestionCard({ suggestion }: { suggestion: OptimizationSuggestion }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-slate-700/40 rounded-lg overflow-hidden bg-slate-800/30 hover:border-slate-600/60 transition-all duration-200">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
      >
        <span className="text-base">{typeIcons[suggestion.type]}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`px-1.5 py-0.5 rounded text-[10px] border ${typeColors[suggestion.type]}`}>
              {typeLabels[suggestion.type]}
            </span>
            <span className="text-xs text-slate-300 truncate font-mono">{suggestion.resourceId.slice(0, 20)}</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5 truncate">{suggestion.currentConfig}</p>
        </div>
        <span className="text-sm font-bold text-emerald-400 font-mono whitespace-nowrap">
          -¥{suggestion.monthlySavings}
        </span>
        {expanded ? (
          <ChevronUp size={14} className="text-slate-500" />
        ) : (
          <ChevronDown size={14} className="text-slate-500" />
        )}
      </button>
      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-700/30 pt-3">
          <ConfigComparison suggestion={suggestion} />
        </div>
      )}
    </div>
  );
}

export default function OptimizerPanel() {
  const { compute, storage, network } = useFilteredResources();
  const auditResult = runAudit({ compute, storage, network });
  const suggestions = generateSuggestions(auditResult);
  const summary = buildOptimizationSummary(suggestions);

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb size={16} className="text-emerald-400" />
          <h2 className="text-sm font-semibold text-slate-200">优化建议</h2>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <TrendingDown size={14} className="text-emerald-400" />
          <span className="text-slate-400">预计月节省</span>
          <span className="text-emerald-400 font-bold font-mono">¥{summary.totalSavings.toLocaleString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-0">
        <div className="col-span-2 border-r border-slate-700/40 p-4">
          <p className="text-xs text-slate-500 mb-3 text-center">优化潜力漏斗</p>
          <FunnelChart data={summary.funnelData} />
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(['release', 'downgrade', 'consolidate'] as const).map((type) => (
              <div key={type} className="text-center">
                <p className="text-xs font-bold text-slate-300 font-mono">{summary.byType[type]?.count ?? 0}</p>
                <p className="text-[10px] text-slate-500">{typeLabels[type]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-3 max-h-[500px] overflow-auto p-4">
          <div className="space-y-2">
            {suggestions.length === 0 ? (
              <div className="text-center py-12 text-slate-600 text-sm">暂无优化建议</div>
            ) : (
              suggestions.map((sug) => (
                <SuggestionCard key={sug.id} suggestion={sug} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
