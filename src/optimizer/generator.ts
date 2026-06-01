import { faker } from '@faker-js/faker';
import type { ComputeResource, StorageResource, NetworkResource } from '../providers/types';
import type { AuditResult } from '../audit/types';
import type { OptimizationSuggestion, OptimizationSummary, FunnelData, SuggestionType } from './types';

const DOWNGRADE_MAP: Record<string, { cores: number; mem: number; factor: number }> = {
  't3.large': { cores: 2, mem: 4, factor: 0.5 },
  't3.medium': { cores: 2, mem: 2, factor: 0.5 },
  'm5.xlarge': { cores: 2, mem: 8, factor: 0.5 },
  'm5.2xlarge': { cores: 4, mem: 16, factor: 0.5 },
  'c5.xlarge': { cores: 2, mem: 4, factor: 0.5 },
  'r5.xlarge': { cores: 2, mem: 16, factor: 0.5 },
  'ecs.g6.xlarge': { cores: 2, mem: 8, factor: 0.5 },
  'ecs.g6.2xlarge': { cores: 4, mem: 16, factor: 0.5 },
  'ecs.c6.xlarge': { cores: 2, mem: 4, factor: 0.5 },
  'ecs.r6.xlarge': { cores: 2, mem: 16, factor: 0.5 },
  'ecs.g7.xlarge': { cores: 2, mem: 8, factor: 0.5 },
  'ecs.g7.2xlarge': { cores: 4, mem: 16, factor: 0.5 },
  'S5.LARGE8': { cores: 2, mem: 4, factor: 0.5 },
  'S5.2XLARGE16': { cores: 4, mem: 8, factor: 0.5 },
  'S6.LARGE8': { cores: 2, mem: 4, factor: 0.5 },
  'S6.2XLARGE16': { cores: 4, mem: 8, factor: 0.5 },
  'M5.2XLARGE16': { cores: 2, mem: 8, factor: 0.5 },
  'C5.2XLARGE8': { cores: 2, mem: 4, factor: 0.5 },
  'R5.LARGE16': { cores: 2, mem: 8, factor: 0.5 },
};

function generateSuggestionId(): string {
  return `sug-${faker.string.alphanumeric(10)}`;
}

function generateIdleInstanceSuggestions(instances: ComputeResource[]): OptimizationSuggestion[] {
  return instances.map((inst) => ({
    id: generateSuggestionId(),
    type: 'release' as SuggestionType,
    resourceId: inst.id,
    resourceType: 'compute' as const,
    provider: inst.provider,
    currentConfig: `${inst.instanceType} | ${inst.cpuCores} vCPU | ${inst.memoryGB}GB | CPU ${inst.cpuUtilization}%`,
    suggestedConfig: '释放实例（CPU 利用率 < 10%，属于闲置资源）',
    monthlySavings: Math.round(inst.monthlyCost * 100) / 100,
    description: `实例 ${inst.name} 的 CPU 利用率仅 ${inst.cpuUtilization}%，持续运行 ${inst.runningHours} 小时，建议释放以节省 ¥${inst.monthlyCost}/月`,
    riskLevel: 'low' as const,
  }));
}

function generateLowUtilSuggestions(instances: ComputeResource[]): OptimizationSuggestion[] {
  return instances
    .filter((inst) => DOWNGRADE_MAP[inst.instanceType])
    .map((inst) => {
      const target = DOWNGRADE_MAP[inst.instanceType];
      const savings = Math.round(inst.monthlyCost * target.factor * 100) / 100;
      return {
        id: generateSuggestionId(),
        type: 'downgrade' as SuggestionType,
        resourceId: inst.id,
        resourceType: 'compute' as const,
        provider: inst.provider,
        currentConfig: `${inst.instanceType} | ${inst.cpuCores} vCPU | ${inst.memoryGB}GB | CPU ${inst.cpuUtilization}%`,
        suggestedConfig: `降配至 ${target.cores} vCPU / ${target.mem}GB（CPU 利用率 ${inst.cpuUtilization}%，规格过大）`,
        monthlySavings: savings,
        description: `实例 ${inst.name} CPU 利用率 ${inst.cpuUtilization}%，当前配置过大，建议降配以节省 ¥${savings}/月`,
        riskLevel: 'medium' as const,
      };
    });
}

function generateUnattachedDiskSuggestions(disks: StorageResource[]): OptimizationSuggestion[] {
  return disks.map((disk) => ({
    id: generateSuggestionId(),
    type: 'release' as SuggestionType,
    resourceId: disk.id,
    resourceType: 'storage' as const,
    provider: disk.provider,
    currentConfig: `${disk.diskType} | ${disk.capacityGB}GB | ${disk.iops} IOPS`,
    suggestedConfig: '释放磁盘（未挂载到任何实例）',
    monthlySavings: Math.round(disk.monthlyCost * 100) / 100,
    description: `磁盘 ${disk.name} 未挂载到任何实例，容量 ${disk.capacityGB}GB，建议释放以节省 ¥${disk.monthlyCost}/月`,
    riskLevel: 'low' as const,
  }));
}

function generateUnassociatedEipSuggestions(eips: NetworkResource[]): OptimizationSuggestion[] {
  return eips.map((eip) => ({
    id: generateSuggestionId(),
    type: 'release' as SuggestionType,
    resourceId: eip.id,
    resourceType: 'network' as const,
    provider: eip.provider,
    currentConfig: `弹性 IP | ¥${eip.monthlyCost}/月`,
    suggestedConfig: '释放弹性 IP（未关联任何实例）',
    monthlySavings: Math.round(eip.monthlyCost * 100) / 100,
    description: `弹性 IP ${eip.name} 未关联任何实例，持续产生费用 ¥${eip.monthlyCost}/月，建议释放`,
    riskLevel: 'low' as const,
  }));
}

function generateConsolidationSuggestions(disks: StorageResource[]): OptimizationSuggestion[] {
  const byProvider = disks.reduce<Record<string, StorageResource[]>>((acc, d) => {
    const key = `${d.provider}-${d.region}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(d);
    return acc;
  }, {});

  const suggestions: OptimizationSuggestion[] = [];
  for (const [key, group] of Object.entries(byProvider)) {
    if (group.length < 3) continue;
    const totalCap = group.reduce((s, d) => s + d.capacityGB, 0);
    const totalCost = group.reduce((s, d) => s + d.monthlyCost, 0);
    const mergedCost = Math.round(totalCap * 0.055 * 100) / 100;
    const savings = Math.round((totalCost - mergedCost) * 100) / 100;
    if (savings > 0) {
      suggestions.push({
        id: generateSuggestionId(),
        type: 'consolidate',
        resourceId: group.map((d) => d.id).join(','),
        resourceType: 'storage',
        provider: group[0].provider,
        currentConfig: `${group.length} 块分散磁盘 | 总计 ${totalCap}GB | ¥${totalCost.toFixed(2)}/月`,
        suggestedConfig: `合并为 1 块大容量磁盘 | ${totalCap}GB | ¥${mergedCost.toFixed(2)}/月`,
        monthlySavings: savings,
        description: `区域 ${key} 有 ${group.length} 块分散的小磁盘，建议合并为单块大容量磁盘以节省 ¥${savings}/月`,
        riskLevel: 'medium',
      });
    }
  }
  return suggestions;
}

export function generateSuggestions(auditResult: AuditResult): OptimizationSuggestion[] {
  return [
    ...generateIdleInstanceSuggestions(auditResult.idleInstances),
    ...generateLowUtilSuggestions(auditResult.lowUtilInstances),
    ...generateUnattachedDiskSuggestions(auditResult.unattachedDisks),
    ...generateUnassociatedEipSuggestions(auditResult.unassociatedEips),
    ...generateConsolidationSuggestions(auditResult.unattachedDisks),
  ];
}

export function buildOptimizationSummary(suggestions: OptimizationSuggestion[]): OptimizationSummary {
  const totalSavings = Math.round(suggestions.reduce((s, sug) => s + sug.monthlySavings, 0) * 100) / 100;
  const byType = suggestions.reduce<Record<SuggestionType, { count: number; savings: number }>>(
    (acc, sug) => {
      if (!acc[sug.type]) acc[sug.type] = { count: 0, savings: 0 };
      acc[sug.type].count += 1;
      acc[sug.type].savings = Math.round((acc[sug.type].savings + sug.monthlySavings) * 100) / 100;
      return acc;
    },
    { release: { count: 0, savings: 0 }, downgrade: { count: 0, savings: 0 }, consolidate: { count: 0, savings: 0 } }
  );

  const funnelData: FunnelData[] = [
    {
      stage: '识别问题资源',
      value: totalSavings,
      count: suggestions.length,
      color: '#6366f1',
    },
    {
      stage: '可优化建议',
      value: Math.round(totalSavings * 0.85 * 100) / 100,
      count: Math.ceil(suggestions.length * 0.85),
      color: '#10b981',
    },
    {
      stage: '预计实施',
      value: Math.round(totalSavings * 0.65 * 100) / 100,
      count: Math.ceil(suggestions.length * 0.65),
      color: '#f59e0b',
    },
    {
      stage: '实际节省',
      value: Math.round(totalSavings * 0.5 * 100) / 100,
      count: Math.ceil(suggestions.length * 0.5),
      color: '#ef4444',
    },
  ];

  return { totalSavings, suggestionCount: suggestions.length, byType, funnelData };
}
