import { Server, DollarSign, AlertTriangle, TrendingDown, Shield } from 'lucide-react';
import { useFilteredResources } from '../hooks/useFilteredResources';
import { runAudit } from '../audit';

const riskColors: Record<string, { bg: string; text: string; border: string }> = {
  low: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  medium: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  high: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
  critical: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30' },
};

const riskLabels: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  critical: '严重',
};

export default function StatCards() {
  const { compute, storage, network } = useFilteredResources();

  const filteredAudit = runAudit({ compute, storage, network });
  const totalResources = compute.length + storage.length + network.length;
  const totalCost = Math.round(
    [...compute, ...storage, ...network].reduce((s, r) => s + r.monthlyCost, 0) * 100
  ) / 100;
  const idleCount = filteredAudit.summary.idleCount + filteredAudit.summary.unattachedDiskCount + filteredAudit.summary.unassociatedEipCount;
  const wasteAmount = filteredAudit.totalWasteAmount;
  const riskLevel = filteredAudit.riskLevel;
  const riskStyle = riskColors[riskLevel] || riskColors.low;

  const cards = [
    {
      label: '总资源数',
      value: totalResources,
      icon: Server,
      color: 'text-blue-400',
      borderColor: 'border-blue-500/30',
      bgColor: 'bg-blue-500/5',
    },
    {
      label: '总月费用',
      value: `¥${totalCost.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-violet-400',
      borderColor: 'border-violet-500/30',
      bgColor: 'bg-violet-500/5',
    },
    {
      label: '闲置资源',
      value: idleCount,
      icon: AlertTriangle,
      color: 'text-amber-400',
      borderColor: 'border-amber-500/30',
      bgColor: 'bg-amber-500/5',
    },
    {
      label: '预计浪费',
      value: `¥${wasteAmount.toLocaleString()}`,
      icon: TrendingDown,
      color: 'text-red-400',
      borderColor: 'border-red-500/30',
      bgColor: 'bg-red-500/5',
    },
    {
      label: '风险等级',
      value: riskLabels[riskLevel],
      icon: Shield,
      color: riskStyle.text,
      borderColor: riskStyle.border,
      bgColor: riskStyle.bg,
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-4">
      {cards.map((card, i) => (
        <div
          key={card.label}
          className={`relative overflow-hidden rounded-xl border ${card.borderColor} ${card.bgColor} p-4 transition-all duration-500 hover:scale-[1.02] hover:shadow-lg`}
          style={{ animationDelay: `${i * 80}ms`, animation: 'fadeInUp 0.5s ease forwards', opacity: 0 }}
        >
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${card.color.replace('text-', 'bg-')}`} />
          <div className="flex items-start justify-between pl-3">
            <div>
              <p className="text-xs text-slate-500 mb-1">{card.label}</p>
              <p className={`text-2xl font-bold ${card.color} font-mono`}>{card.value}</p>
            </div>
            <card.icon size={20} className={card.color} style={{ opacity: 0.6 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
