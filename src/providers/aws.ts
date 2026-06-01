import { faker } from '@faker-js/faker';
import type { ComputeResource, StorageResource, NetworkResource } from './types';

const AWS_REGIONS = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1', 'ap-northeast-1'];
const AWS_INSTANCE_TYPES = [
  { type: 't3.micro', cores: 2, mem: 1 },
  { type: 't3.small', cores: 2, mem: 2 },
  { type: 't3.medium', cores: 2, mem: 4 },
  { type: 't3.large', cores: 2, mem: 8 },
  { type: 'm5.large', cores: 2, mem: 8 },
  { type: 'm5.xlarge', cores: 4, mem: 16 },
  { type: 'm5.2xlarge', cores: 8, mem: 32 },
  { type: 'c5.large', cores: 2, mem: 4 },
  { type: 'c5.xlarge', cores: 4, mem: 8 },
  { type: 'r5.large', cores: 2, mem: 16 },
  { type: 'r5.xlarge', cores: 4, mem: 32 },
];
const AWS_DISK_TYPES = ['gp3', 'gp2', 'io2', 'st1', 'sc1'];

function generateId(): string {
  return faker.string.alphanumeric(17);
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getComputeResources(): ComputeResource[] {
  const count = 18 + Math.floor(Math.random() * 5);
  const resources: ComputeResource[] = [];
  for (let i = 0; i < count; i++) {
    const spec = randomItem(AWS_INSTANCE_TYPES);
    const isRunning = Math.random() > 0.15;
    const cpuUtil = isRunning
      ? Math.random() < 0.25
        ? Math.random() * 10
        : 10 + Math.random() * 80
      : 0;
    resources.push({
      id: `i-${generateId()}`,
      provider: 'aws',
      instanceType: spec.type,
      region: randomItem(AWS_REGIONS),
      runningHours: isRunning ? Math.floor(Math.random() * 720) + 48 : 0,
      monthlyCost: Math.round((spec.cores * 15 + spec.mem * 3 + Math.random() * 50) * 100) / 100,
      cpuUtilization: Math.round(cpuUtil * 10) / 10,
      status: isRunning ? 'running' : 'stopped',
      name: `aws-ec2-${faker.word.adjective()}-${i + 1}`,
      cpuCores: spec.cores,
      memoryGB: spec.mem,
    });
  }
  return resources;
}

export function getStorageResources(): StorageResource[] {
  const count = 10 + Math.floor(Math.random() * 4);
  const resources: StorageResource[] = [];
  for (let i = 0; i < count; i++) {
    const capacity = randomItem([50, 100, 200, 500, 1000, 2000]);
    const diskType = randomItem(AWS_DISK_TYPES);
    const isInUse = Math.random() > 0.2;
    resources.push({
      id: `vol-${generateId()}`,
      provider: 'aws',
      diskType,
      region: randomItem(AWS_REGIONS),
      capacityGB: capacity,
      monthlyCost: Math.round((capacity * 0.08 + (diskType === 'io2' ? capacity * 0.125 : 0) + Math.random() * 20) * 100) / 100,
      attachedInstanceId: isInUse ? `i-${generateId()}` : null,
      status: isInUse ? 'in-use' : 'available',
      name: `aws-ebs-${faker.word.adjective()}-${i + 1}`,
      iops: diskType === 'io2' ? 3000 + Math.floor(Math.random() * 16000) : 3000,
      throughputMBps: diskType === 'gp3' ? 125 + Math.floor(Math.random() * 375) : 250,
    });
  }
  return resources;
}

export function getNetworkResources(): NetworkResource[] {
  const count = 6 + Math.floor(Math.random() * 4);
  const resources: NetworkResource[] = [];
  for (let i = 0; i < count; i++) {
    const resType = randomItem(['elastic-ip', 'load-balancer', 'nat-gateway'] as const);
    const isAssociated = Math.random() > 0.25;
    const costMap = { 'elastic-ip': 3.6 + Math.random() * 2, 'load-balancer': 16.2 + Math.random() * 30, 'nat-gateway': 32 + Math.random() * 20 };
    resources.push({
      id: `${resType === 'elastic-ip' ? 'eip' : resType === 'load-balancer' ? 'elb' : 'nat'}-${generateId()}`,
      provider: 'aws',
      resourceType: resType,
      region: randomItem(AWS_REGIONS),
      monthlyCost: Math.round(costMap[resType] * 100) / 100,
      associatedInstanceId: isAssociated ? `i-${generateId()}` : null,
      status: isAssociated ? 'associated' : 'unassociated',
      name: `aws-${resType}-${faker.word.adjective()}-${i + 1}`,
      bandwidthMbps: resType === 'elastic-ip' ? 0 : randomItem([100, 500, 1000, 5000]),
    });
  }
  return resources;
}
