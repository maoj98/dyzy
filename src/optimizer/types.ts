import type { CloudProvider, ResourceType } from '../providers/types';

export type SuggestionType = 'downgrade' | 'release' | 'consolidate';

export interface OptimizationSuggestion {
  id: string;
  type: SuggestionType;
  resourceId: string;
  resourceType: ResourceType;
  provider: CloudProvider;
  currentConfig: string;
  suggestedConfig: string;
  monthlySavings: number;
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface FunnelData {
  stage: string;
  value: number;
  count: number;
  color: string;
}

export interface OptimizationSummary {
  totalSavings: number;
  suggestionCount: number;
  byType: Record<SuggestionType, { count: number; savings: number }>;
  funnelData: FunnelData[];
}
