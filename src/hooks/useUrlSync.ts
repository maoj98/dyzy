import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDashboardStore } from '../store';
import type { CloudProvider, ResourceType } from '../providers/types';

export function useUrlSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { setFilters } = useDashboardStore();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const providers = searchParams.get('provider');
    const resourceType = searchParams.get('resourceType');
    const costMin = searchParams.get('costMin');
    const costMax = searchParams.get('costMax');

    const filters: Record<string, unknown> = {};
    if (providers) {
      filters.providers = providers.split(',').filter((p): p is CloudProvider => ['aws', 'aliyun', 'tencent'].includes(p));
    }
    if (resourceType && ['compute', 'storage', 'network', 'all'].includes(resourceType)) {
      filters.resourceType = resourceType as ResourceType | 'all';
    }
    if (costMin) {
      filters.costMin = Number(costMin);
    }
    if (costMax) {
      filters.costMax = Number(costMax);
    }
    if (Object.keys(filters).length > 0) {
      setFilters(filters as Partial<import('../store').FilterState>);
    }
  }, []);

  const syncToUrl = () => {
    const { filters } = useDashboardStore.getState();
    const params = new URLSearchParams();
    if (filters.providers.length > 0) {
      params.set('provider', filters.providers.join(','));
    }
    if (filters.resourceType !== 'all') {
      params.set('resourceType', filters.resourceType);
    }
    if (filters.costMin !== null) {
      params.set('costMin', String(filters.costMin));
    }
    if (filters.costMax !== null) {
      params.set('costMax', String(filters.costMax));
    }
    setSearchParams(params, { replace: true });
  };

  return { syncToUrl };
}
