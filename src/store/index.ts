import { create } from 'zustand';
import type { CloudProvider, ResourceType, ComputeResource, StorageResource, NetworkResource } from '../providers/types';
import type { AuditResult } from '../audit/types';
import type { OptimizationSuggestion, OptimizationSummary } from '../optimizer/types';
import { getAllResources } from '../providers';
import { runAudit } from '../audit';
import { generateSuggestions, buildOptimizationSummary } from '../optimizer';

export interface FilterState {
  providers: CloudProvider[];
  resourceType: ResourceType | 'all';
  costMin: number | null;
  costMax: number | null;
}

export interface DashboardState {
  filters: FilterState;
  compute: ComputeResource[];
  storage: StorageResource[];
  network: NetworkResource[];
  auditResult: AuditResult | null;
  suggestions: OptimizationSuggestion[];
  optimizationSummary: OptimizationSummary | null;
  dataVersion: number;

  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  refreshData: () => void;
}

const defaultFilters: FilterState = {
  providers: [],
  resourceType: 'all',
  costMin: null,
  costMax: null,
};

function computeDashboardState(compute: ComputeResource[], storage: StorageResource[], network: NetworkResource[]) {
  const auditResult = runAudit({ compute, storage, network });
  const suggestions = generateSuggestions(auditResult);
  const optimizationSummary = buildOptimizationSummary(suggestions);
  return { auditResult, suggestions, optimizationSummary };
}

export const useDashboardStore = create<DashboardState>((set, get) => {
  const initialResources = getAllResources();
  const initialState = computeDashboardState(initialResources.compute, initialResources.storage, initialResources.network);

  return {
    filters: { ...defaultFilters },
    compute: initialResources.compute,
    storage: initialResources.storage,
    network: initialResources.network,
    auditResult: initialState.auditResult,
    suggestions: initialState.suggestions,
    optimizationSummary: initialState.optimizationSummary,
    dataVersion: 0,

    setFilters: (partial) => {
      set((state) => ({
        filters: { ...state.filters, ...partial },
      }));
    },

    resetFilters: () => {
      set({ filters: { ...defaultFilters } });
    },

    refreshData: () => {
      const newResources = getAllResources();
      const newState = computeDashboardState(newResources.compute, newResources.storage, newResources.network);
      set({
        compute: newResources.compute,
        storage: newResources.storage,
        network: newResources.network,
        auditResult: newState.auditResult,
        suggestions: newState.suggestions,
        optimizationSummary: newState.optimizationSummary,
        dataVersion: get().dataVersion + 1,
      });
    },
  };
});
