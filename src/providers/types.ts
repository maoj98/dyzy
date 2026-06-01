export type CloudProvider = 'aws' | 'aliyun' | 'tencent';

export interface ComputeResource {
  id: string;
  provider: CloudProvider;
  instanceType: string;
  region: string;
  runningHours: number;
  monthlyCost: number;
  cpuUtilization: number;
  status: 'running' | 'stopped';
  name: string;
  cpuCores: number;
  memoryGB: number;
}

export interface StorageResource {
  id: string;
  provider: CloudProvider;
  diskType: string;
  region: string;
  capacityGB: number;
  monthlyCost: number;
  attachedInstanceId: string | null;
  status: 'in-use' | 'available';
  name: string;
  iops: number;
  throughputMBps: number;
}

export interface NetworkResource {
  id: string;
  provider: CloudProvider;
  resourceType: 'elastic-ip' | 'load-balancer' | 'nat-gateway';
  region: string;
  monthlyCost: number;
  associatedInstanceId: string | null;
  status: 'associated' | 'unassociated';
  name: string;
  bandwidthMbps: number;
}

export type ResourceType = 'compute' | 'storage' | 'network';

export interface CloudResource {
  id: string;
  provider: CloudProvider;
  resourceType: ResourceType;
  region: string;
  monthlyCost: number;
  name: string;
  status: string;
}

export interface ProviderAdapter {
  getComputeResources(): ComputeResource[];
  getStorageResources(): StorageResource[];
  getNetworkResources(): NetworkResource[];
}
