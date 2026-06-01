import { ArrowRight } from 'lucide-react';
import type { OptimizationSuggestion } from '../optimizer/types';

interface ConfigComparisonProps {
  suggestion: OptimizationSuggestion;
}

export default function ConfigComparison({ suggestion }: ConfigComparisonProps) {
  const typeLabels = {
    downgrade: '降配',
    release: '释放',
    consolidate: '合并',
  };

  const typeColors = {
    downgrade: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    release: 'bg-red-500/20 text-red-400 border-red-500/30',
    consolidate: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  };

  return (
    <div className="bg-slate-900/60 rounded-lg p-4 border border-slate-700/30">
      <div className="flex items-center gap-3 mb-3">
        <span className={`px-2 py-0.5 rounded text-[10px] border ${typeColors[suggestion.type]}`}>
          {typeLabels[suggestion.type]}
        </span>
        <span className="text-xs text-slate-400">{suggestion.resourceType}</span>
        <span className="flex-1" />
        <span className="text-sm font-bold text-emerald-400 font-mono">
          节省 ¥{suggestion.monthlySavings}/月
        </span>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 bg-red-500/5 border border-red-500/20 rounded-lg p-3">
          <p className="text-[10px] text-red-400/70 mb-1.5 font-medium">当前配置</p>
          <p className="text-xs text-slate-300 font-mono leading-relaxed">{suggestion.currentConfig}</p>
        </div>
        <ArrowRight size={16} className="text-slate-500 flex-shrink-0" />
        <div className="flex-1 bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
          <p className="text-[10px] text-emerald-400/70 mb-1.5 font-medium">建议配置</p>
          <p className="text-xs text-slate-300 font-mono leading-relaxed">{suggestion.suggestedConfig}</p>
        </div>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">{suggestion.description}</p>
    </div>
  );
}
