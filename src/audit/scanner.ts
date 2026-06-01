import type { ComputeResource, StorageResource, NetworkResource } from '../providers/types';
import type { AuditResult, RiskLevel } from './types';

const IDLE_CPU_THRESHOLD = 10;
const LOW_UTIL_CPU_THRESHOLD = 30;

export function scanIdleInstances(compute: ComputeResource[]): ComputeResource[] {
  return compute.filter(
    (r) => r.status === 'running' && r.cpuUtilization < IDLE_CPU_THRESHOLD
  );
}

export function scanLowUtilInstances(compute: ComputeResource[]): ComputeResource[] {
  return compute.filter(
    (r) =>
      r.status === 'running' &&
      r.cpuUtilization >= IDLE_CPU_THRESHOLD &&
      r.cpuUtilization < LOW_UTIL_CPU_THRESHOLD
  );
}

export function scanUnattachedDisks(storage: StorageResource[]): StorageResource[] {
  return storage.filter((r) => r.status === 'available' && r.attachedInstanceId === null);
}

export function scanUnassociatedEips(network: NetworkResource[]): NetworkResource[] {
  return network.filter(
    (r) => r.resourceType === 'elastic-ip' && r.status === 'unassociated' && r.associatedInstanceId === null
  );
}

function calculateRiskLevel(wasteAmount: number, issueCount: number): RiskLevel {
  if (wasteAmount > 5000 || issueCount > 15) return 'critical';
  if (wasteAmount > 2000 || issueCount > 8) return 'high';
  if (wasteAmount > 500 || issueCount > 3) return 'medium';
  return 'low';
}

export function runAudit(input: {
  compute: ComputeResource[];
  storage: StorageResource[];
  network: NetworkResource[];
}): AuditResult {
  const idleInstances = scanIdleInstances(input.compute);
  const lowUtilInstances = scanLowUtilInstances(input.compute);
  const unattachedDisks = scanUnattachedDisks(input.storage);
  const unassociatedEips = scanUnassociatedEips(input.network);

  const idleWaste = idleInstances.reduce((sum, r) => sum + r.monthlyCost, 0);
  const lowUtilWaste = lowUtilInstances.reduce((sum, r) => sum + r.monthlyCost * 0.4, 0);
  const diskWaste = unattachedDisks.reduce((sum, r) => sum + r.monthlyCost, 0);
  const eipWaste = unassociatedEips.reduce((sum, r) => sum + r.monthlyCost, 0);

  const totalWasteAmount = Math.round((idleWaste + lowUtilWaste + diskWaste + eipWaste) * 100) / 100;
  const totalIssueCount = idleInstances.length + lowUtilInstances.length + unattachedDisks.length + unassociatedEips.length;
  const riskLevel = calculateRiskLevel(totalWasteAmount, totalIssueCount);

  return {
    idleInstances,
    lowUtilInstances,
    unattachedDisks,
    unassociatedEips,
    totalWasteAmount,
    riskLevel,
    summary: {
      idleCount: idleInstances.length,
      lowUtilCount: lowUtilInstances.length,
      unattachedDiskCount: unattachedDisks.length,
      unassociatedEipCount: unassociatedEips.length,
      idleWaste: Math.round(idleWaste * 100) / 100,
      lowUtilWaste: Math.round(lowUtilWaste * 100) / 100,
      diskWaste: Math.round(diskWaste * 100) / 100,
      eipWaste: Math.round(eipWaste * 100) / 100,
    },
  };
}
