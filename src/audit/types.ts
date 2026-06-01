import type { ComputeResource, StorageResource, NetworkResource } from '../providers/types';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface AuditResult {
  idleInstances: ComputeResource[];
  lowUtilInstances: ComputeResource[];
  unattachedDisks: StorageResource[];
  unassociatedEips: NetworkResource[];
  totalWasteAmount: number;
  riskLevel: RiskLevel;
  summary: {
    idleCount: number;
    lowUtilCount: number;
    unattachedDiskCount: number;
    unassociatedEipCount: number;
    idleWaste: number;
    lowUtilWaste: number;
    diskWaste: number;
    eipWaste: number;
  };
}

export interface AuditInput {
  compute: ComputeResource[];
  storage: StorageResource[];
  network: NetworkResource[];
}
