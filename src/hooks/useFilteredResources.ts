import { useMemo } from 'react';
import { useDashboardStore } from '../store';
import type { ComputeResource, StorageResource, NetworkResource } from '../providers/types';

export function useFilteredResources() {
  const { compute, storage, network, filters } = useDashboardStore();

  const filteredCompute = useMemo<ComputeResource[]>(() => {
    let result = compute;
    if (filters.providers.length > 0) {
      result = result.filter((r) => filters.providers.includes(r.provider));
    }
    if (filters.costMin !== null) {
      result = result.filter((r) => r.monthlyCost >= (filters.costMin ?? 0));
    }
    if (filters.costMax !== null) {
      result = result.filter((r) => r.monthlyCost <= (filters.costMax ?? Infinity));
    }
    return result;
  }, [compute, filters]);

  const filteredStorage = useMemo<StorageResource[]>(() => {
    let result = storage;
    if (filters.providers.length > 0) {
      result = result.filter((r) => filters.providers.includes(r.provider));
    }
    if (filters.costMin !== null) {
      result = result.filter((r) => r.monthlyCost >= (filters.costMin ?? 0));
    }
    if (filters.costMax !== null) {
      result = result.filter((r) => r.monthlyCost <= (filters.costMax ?? Infinity));
    }
    return result;
  }, [storage, filters]);

  const filteredNetwork = useMemo<NetworkResource[]>(() => {
    let result = network;
    if (filters.providers.length > 0) {
      result = result.filter((r) => filters.providers.includes(r.provider));
    }
    if (filters.costMin !== null) {
      result = result.filter((r) => r.monthlyCost >= (filters.costMin ?? 0));
    }
    if (filters.costMax !== null) {
      result = result.filter((r) => r.monthlyCost <= (filters.costMax ?? Infinity));
    }
    return result;
  }, [network, filters]);

  const showCompute = filters.resourceType === 'all' || filters.resourceType === 'compute';
  const showStorage = filters.resourceType === 'all' || filters.resourceType === 'storage';
  const showNetwork = filters.resourceType === 'all' || filters.resourceType === 'network';

  return {
    compute: showCompute ? filteredCompute : [],
    storage: showStorage ? filteredStorage : [],
    network: showNetwork ? filteredNetwork : [],
    allResources: [
      ...(showCompute ? filteredCompute.map((r) => ({ ...r, resourceType: 'compute' as const })) : []),
      ...(showStorage ? filteredStorage.map((r) => ({ ...r, resourceType: 'storage' as const })) : []),
      ...(showNetwork ? filteredNetwork.map((r) => ({ ...r, resourceType: 'network' as const })) : []),
    ],
  };
}
