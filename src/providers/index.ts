import type { ComputeResource, StorageResource, NetworkResource, CloudProvider } from './types';
import * as aws from './aws';
import * as aliyun from './aliyun';
import * as tencent from './tencent';

const providerMap: Record<CloudProvider, {
  getComputeResources: () => ComputeResource[];
  getStorageResources: () => StorageResource[];
  getNetworkResources: () => NetworkResource[];
}> = {
  aws,
  aliyun,
  tencent,
};

export function getComputeResources(provider?: CloudProvider): ComputeResource[] {
  if (provider) return providerMap[provider].getComputeResources();
  return [...aws.getComputeResources(), ...aliyun.getComputeResources(), ...tencent.getComputeResources()];
}

export function getStorageResources(provider?: CloudProvider): StorageResource[] {
  if (provider) return providerMap[provider].getStorageResources();
  return [...aws.getStorageResources(), ...aliyun.getStorageResources(), ...tencent.getStorageResources()];
}

export function getNetworkResources(provider?: CloudProvider): NetworkResource[] {
  if (provider) return providerMap[provider].getNetworkResources();
  return [...aws.getNetworkResources(), ...aliyun.getNetworkResources(), ...tencent.getNetworkResources()];
}

export function getAllResources(): {
  compute: ComputeResource[];
  storage: StorageResource[];
  network: NetworkResource[];
} {
  return {
    compute: getComputeResources(),
    storage: getStorageResources(),
    network: getNetworkResources(),
  };
}

export type { CloudProvider, ComputeResource, StorageResource, NetworkResource, ResourceType } from './types';
