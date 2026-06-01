import { faker } from '@faker-js/faker';
import type { ComputeResource, StorageResource, NetworkResource } from './types';

const TENCENT_REGIONS = ['ap-guangzhou', 'ap-shanghai', 'ap-beijing', 'ap-chengdu', 'ap-singapore'];
const TENCENT_INSTANCE_TYPES = [
  { type: 'S5.SMALL2', cores: 1, mem: 2 },
  { type: 'S5.MEDIUM4', cores: 2, mem: 4 },
  { type: 'S5.LARGE8', cores: 4, mem: 8 },
  { type: 'S5.2XLARGE16', cores: 8, mem: 16 },
  { type: 'S6.LARGE8', cores: 4, mem: 8 },
  { type: 'S6.2XLARGE16', cores: 8, mem: 16 },
  { type: 'M5.LARGE8', cores: 2, mem: 8 },
  { type: 'M5.2XLARGE16', cores: 4, mem: 16 },
  { type: 'C5.LARGE4', cores: 2, mem: 4 },
  { type: 'C5.2XLARGE8', cores: 4, mem: 8 },
  { type: 'R5.LARGE16', cores: 2, mem: 16 },
];
const TENCENT_DISK_TYPES = ['CLOUD_PREMIUM', 'CLOUD_SSD', 'CLOUD_HSSD', 'CLOUD_BASIC'];

function generateId(): string {
  return faker.string.alphanumeric(17);
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getComputeResources(): ComputeResource[] {
  const count = 15 + Math.floor(Math.random() * 5);
  const resources: ComputeResource[] = [];
  for (let i = 0; i < count; i++) {
    const spec = randomItem(TENCENT_INSTANCE_TYPES);
    const isRunning = Math.random() > 0.18;
    const cpuUtil = isRunning
      ? Math.random() < 0.28
        ? Math.random() * 10
        : 10 + Math.random() * 70
      : 0;
    resources.push({
      id: `ins-${generateId()}`,
      provider: 'tencent',
      instanceType: spec.type,
      region: randomItem(TENCENT_REGIONS),
      runningHours: isRunning ? Math.floor(Math.random() * 720) + 36 : 0,
      monthlyCost: Math.round((spec.cores * 13 + spec.mem * 2.8 + Math.random() * 35) * 100) / 100,
      cpuUtilization: Math.round(cpuUtil * 10) / 10,
      status: isRunning ? 'running' : 'stopped',
      name: `tencent-cvm-${faker.word.adjective()}-${i + 1}`,
      cpuCores: spec.cores,
      memoryGB: spec.mem,
    });
  }
  return resources;
}

export function getStorageResources(): StorageResource[] {
  const count = 7 + Math.floor(Math.random() * 4);
  const resources: StorageResource[] = [];
  for (let i = 0; i < count; i++) {
    const capacity = randomItem([50, 100, 200, 500, 1000, 2000]);
    const diskType = randomItem(TENCENT_DISK_TYPES);
    const isInUse = Math.random() > 0.22;
    resources.push({
      id: `disk-${generateId()}`,
      provider: 'tencent',
      diskType,
      region: randomItem(TENCENT_REGIONS),
      capacityGB: capacity,
      monthlyCost: Math.round((capacity * 0.07 + (diskType === 'CLOUD_HSSD' ? capacity * 0.12 : 0) + Math.random() * 18) * 100) / 100,
      attachedInstanceId: isInUse ? `ins-${generateId()}` : null,
      status: isInUse ? 'in-use' : 'available',
      name: `tencent-cbs-${faker.word.adjective()}-${i + 1}`,
      iops: diskType === 'CLOUD_HSSD' ? 8000 + Math.floor(Math.random() * 17000) : 2500,
      throughputMBps: diskType === 'CLOUD_HSSD' ? 200 + Math.floor(Math.random() * 300) : 180,
    });
  }
  return resources;
}

export function getNetworkResources(): NetworkResource[] {
  const count = 4 + Math.floor(Math.random() * 4);
  const resources: NetworkResource[] = [];
  for (let i = 0; i < count; i++) {
    const resType = randomItem(['elastic-ip', 'load-balancer', 'nat-gateway'] as const);
    const isAssociated = Math.random() > 0.28;
    const costMap = { 'elastic-ip': 3.5 + Math.random() * 2, 'load-balancer': 15 + Math.random() * 28, 'nat-gateway': 30 + Math.random() * 16 };
    resources.push({
      id: `${resType === 'elastic-ip' ? 'eip' : resType === 'load-balancer' ? 'clb' : 'nat'}-${generateId()}`,
      provider: 'tencent',
      resourceType: resType,
      region: randomItem(TENCENT_REGIONS),
      monthlyCost: Math.round(costMap[resType] * 100) / 100,
      associatedInstanceId: isAssociated ? `ins-${generateId()}` : null,
      status: isAssociated ? 'associated' : 'unassociated',
      name: `tencent-${resType}-${faker.word.adjective()}-${i + 1}`,
      bandwidthMbps: resType === 'elastic-ip' ? 0 : randomItem([100, 500, 1000, 3000]),
    });
  }
  return resources;
}
