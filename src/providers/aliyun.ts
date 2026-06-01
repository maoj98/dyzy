import { faker } from '@faker-js/faker';
import type { ComputeResource, StorageResource, NetworkResource } from './types';

const ALIYUN_REGIONS = ['cn-hangzhou', 'cn-shanghai', 'cn-beijing', 'cn-shenzhen', 'ap-southeast-1'];
const ALIYUN_INSTANCE_TYPES = [
  { type: 'ecs.t6-c1m1.small', cores: 1, mem: 1 },
  { type: 'ecs.t6-c1m2.large', cores: 2, mem: 4 },
  { type: 'ecs.g6.large', cores: 2, mem: 8 },
  { type: 'ecs.g6.xlarge', cores: 4, mem: 16 },
  { type: 'ecs.g6.2xlarge', cores: 8, mem: 32 },
  { type: 'ecs.c6.large', cores: 2, mem: 4 },
  { type: 'ecs.c6.xlarge', cores: 4, mem: 8 },
  { type: 'ecs.r6.large', cores: 2, mem: 16 },
  { type: 'ecs.r6.xlarge', cores: 4, mem: 32 },
  { type: 'ecs.g7.xlarge', cores: 4, mem: 16 },
  { type: 'ecs.g7.2xlarge', cores: 8, mem: 32 },
];
const ALIYUN_DISK_TYPES = ['cloud_efficiency', 'cloud_ssd', 'cloud_essd', 'cloud_auto'];

function generateId(): string {
  return faker.string.alphanumeric(17);
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getComputeResources(): ComputeResource[] {
  const count = 16 + Math.floor(Math.random() * 5);
  const resources: ComputeResource[] = [];
  for (let i = 0; i < count; i++) {
    const spec = randomItem(ALIYUN_INSTANCE_TYPES);
    const isRunning = Math.random() > 0.12;
    const cpuUtil = isRunning
      ? Math.random() < 0.3
        ? Math.random() * 10
        : 10 + Math.random() * 75
      : 0;
    resources.push({
      id: `i-${generateId()}`,
      provider: 'aliyun',
      instanceType: spec.type,
      region: randomItem(ALIYUN_REGIONS),
      runningHours: isRunning ? Math.floor(Math.random() * 720) + 24 : 0,
      monthlyCost: Math.round((spec.cores * 12 + spec.mem * 2.5 + Math.random() * 40) * 100) / 100,
      cpuUtilization: Math.round(cpuUtil * 10) / 10,
      status: isRunning ? 'running' : 'stopped',
      name: `aliyun-ecs-${faker.word.adjective()}-${i + 1}`,
      cpuCores: spec.cores,
      memoryGB: spec.mem,
    });
  }
  return resources;
}

export function getStorageResources(): StorageResource[] {
  const count = 8 + Math.floor(Math.random() * 4);
  const resources: StorageResource[] = [];
  for (let i = 0; i < count; i++) {
    const capacity = randomItem([40, 100, 200, 500, 1000, 2000]);
    const diskType = randomItem(ALIYUN_DISK_TYPES);
    const isInUse = Math.random() > 0.25;
    resources.push({
      id: `d-${generateId()}`,
      provider: 'aliyun',
      diskType,
      region: randomItem(ALIYUN_REGIONS),
      capacityGB: capacity,
      monthlyCost: Math.round((capacity * 0.06 + (diskType === 'cloud_essd' ? capacity * 0.1 : 0) + Math.random() * 15) * 100) / 100,
      attachedInstanceId: isInUse ? `i-${generateId()}` : null,
      status: isInUse ? 'in-use' : 'available',
      name: `aliyun-disk-${faker.word.adjective()}-${i + 1}`,
      iops: diskType === 'cloud_essd' ? 5000 + Math.floor(Math.random() * 20000) : 2000,
      throughputMBps: diskType === 'cloud_essd' ? 150 + Math.floor(Math.random() * 350) : 200,
    });
  }
  return resources;
}

export function getNetworkResources(): NetworkResource[] {
  const count = 5 + Math.floor(Math.random() * 3);
  const resources: NetworkResource[] = [];
  for (let i = 0; i < count; i++) {
    const resType = randomItem(['elastic-ip', 'load-balancer', 'nat-gateway'] as const);
    const isAssociated = Math.random() > 0.3;
    const costMap = { 'elastic-ip': 3.2 + Math.random() * 2, 'load-balancer': 14 + Math.random() * 25, 'nat-gateway': 28 + Math.random() * 18 };
    resources.push({
      id: `${resType === 'elastic-ip' ? 'eip' : resType === 'load-balancer' ? 'slb' : 'nat'}-${generateId()}`,
      provider: 'aliyun',
      resourceType: resType,
      region: randomItem(ALIYUN_REGIONS),
      monthlyCost: Math.round(costMap[resType] * 100) / 100,
      associatedInstanceId: isAssociated ? `i-${generateId()}` : null,
      status: isAssociated ? 'associated' : 'unassociated',
      name: `aliyun-${resType}-${faker.word.adjective()}-${i + 1}`,
      bandwidthMbps: resType === 'elastic-ip' ? 0 : randomItem([100, 500, 1000, 2000]),
    });
  }
  return resources;
}
