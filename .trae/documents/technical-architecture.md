## 1. 架构设计

```mermaid
graph TB
    "Frontend Layer" --> "providers 模块"
    "Frontend Layer" --> "audit 模块"
    "Frontend Layer" --> "optimizer 模块"
    "Frontend Layer" --> "report 模块"
    "Frontend Layer" --> "components 模块"
    "providers 模块" --> "Mock Data Layer"
    "Mock Data Layer" --> "AWS Provider"
    "Mock Data Layer" --> "阿里云 Provider"
    "Mock Data Layer" --> "腾讯云 Provider"
    "Mock Data Layer" --> "faker.js 数据生成"
    "audit 模块" --> "providers 模块"
    "optimizer 模块" --> "audit 模块"
    "report 模块" --> "audit 模块"
    "report 模块" --> "optimizer 模块"
    "components 模块" --> "zustand 状态管理"
    "zustand 状态管理" --> "URL 参数同步"
```

## 2. 技术说明

* 前端：React\@18 + TypeScript + Tailwind CSS\@3 + Vite

* 图表库：Recharts（漏斗图、柱状图、饼图）

* 状态管理：Zustand（全局筛选状态 + 数据缓存）

* 数据生成：faker.js（@faker-js/faker）生成 50+ 条模拟资源数据

* 路由：React Router DOM（单页 Dashboard，URL 参数同步筛选条件）

* 初始化工具：vite-init（react-ts 模板）

* 后端：无（纯前端，所有数据由 Mock API 提供）

## 3. 路由定义

| 路由                                       | 用途                                       |
| ---------------------------------------- | ---------------------------------------- |
| `/`                                      | Dashboard 主页，含所有面板，通过 URL query 参数同步筛选条件 |
| `/?provider=aws`                         | 筛选 AWS 云厂商资源                             |
| `/?resourceType=compute&costRange=0-500` | 按资源类型和成本区间筛选                             |

URL 参数定义：

* `provider`: 云厂商筛选，值为 `aws` | `aliyun` | `tencent`，可多选逗号分隔

* `resourceType`: 资源类型筛选，值为 `compute` | `storage` | `network`

* `costMin`: 成本区间下限

* `costMax`: 成本区间上限

## 4. API 定义（Mock 接口）

### 4.1 类型定义

```typescript
interface ComputeResource {
  id: string;
  provider: 'aws' | 'aliyun' | 'tencent';
  instanceType: string;
  region: string;
  runningHours: number;
  monthlyCost: number;
  cpuUtilization: number;
  status: 'running' | 'stopped';
  name: string;
}

interface StorageResource {
  id: string;
  provider: 'aws' | 'aliyun' | 'tencent';
  diskType: string;
  region: string;
  capacityGB: number;
  monthlyCost: number;
  attachedInstanceId: string | null;
  status: 'in-use' | 'available';
  name: string;
}

interface NetworkResource {
  id: string;
  provider: 'aws' | 'aliyun' | 'tencent';
  resourceType: 'elastic-ip' | 'load-balancer' | 'nat-gateway';
  region: string;
  monthlyCost: number;
  associatedInstanceId: string | null;
  status: 'associated' | 'unassociated';
  name: string;
}

interface AuditResult {
  idleInstances: ComputeResource[];
  unattachedDisks: StorageResource[];
  unassociatedEips: NetworkResource[];
  totalWasteAmount: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

interface OptimizationSuggestion {
  id: string;
  type: 'downgrade' | 'release' | 'consolidate';
  resourceId: string;
  resourceType: 'compute' | 'storage' | 'network';
  provider: 'aws' | 'aliyun' | 'tencent';
  currentConfig: string;
  suggestedConfig: string;
  monthlySavings: number;
  description: string;
}
```

### 4.2 Mock 接口

| 接口                                 | 返回类型                         | 描述       |
| ---------------------------------- | ---------------------------- | -------- |
| `getComputeResources()`            | `ComputeResource[]`          | 获取计算资源列表 |
| `getStorageResources()`            | `StorageResource[]`          | 获取存储资源列表 |
| `getNetworkResources()`            | `NetworkResource[]`          | 获取网络资源列表 |
| `getMonitoringData(resourceId)`    | `{ cpuUtilization: number }` | 获取资源监控数据 |
| `runAudit(resources)`              | `AuditResult`                | 执行成本审计   |
| `generateSuggestions(auditResult)` | `OptimizationSuggestion[]`   | 生成优化建议   |

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    "ComputeResource" {
        string id PK
        string provider
        string instanceType
        string region
        number runningHours
        number monthlyCost
        number cpuUtilization
        string status
        string name
    }
    "StorageResource" {
        string id PK
        string provider
        string diskType
        string region
        number capacityGB
        number monthlyCost
        string attachedInstanceId FK
        string status
        string name
    }
    "NetworkResource" {
        string id PK
        string provider
        string resourceType
        string region
        number monthlyCost
        string associatedInstanceId FK
        string status
        string name
    }
    "OptimizationSuggestion" {
        string id PK
        string type
        string resourceId FK
        string resourceType
        string provider
        string currentConfig
        string suggestedConfig
        number monthlySavings
        string description
    }
    "StorageResource" }o--o| "ComputeResource" : "attachedTo"
    "NetworkResource" }o--o| "ComputeResource" : "associatedWith"
    "OptimizationSuggestion" }o--|| "ComputeResource" : "targets"
    "OptimizationSuggestion" }o--|| "StorageResource" : "targets"
    "OptimizationSuggestion" }o--|| "NetworkResource" : "targets"
```

### 5.2 项目目录结构

```
src/
├── providers/          # 多云适配层
│   ├── types.ts        # 统一类型定义
│   ├── aws.ts          # AWS Provider mock
│   ├── aliyun.ts       # 阿里云 Provider mock
│   ├── tencent.ts      # 腾讯云 Provider mock
│   └── index.ts        # 统一导出 + 数据聚合
├── audit/              # 成本审计模块
│   ├── types.ts        # 审计类型定义
│   ├── scanner.ts      # 资源扫描逻辑
│   └── index.ts        # 审计入口
├── optimizer/          # 优化建议模块
│   ├── types.ts        # 建议类型定义
│   ├── generator.ts    # 建议生成逻辑
│   └── index.ts        # 优化器入口
├── report/             # 报告导出模块
│   ├── types.ts        # 报告类型定义
│   └── exporter.ts     # JSON 导出逻辑
├── components/         # UI 组件
│   ├── Toolbar.tsx     # 顶部工具栏
│   ├── StatCards.tsx   # 统计卡片
│   ├── AuditPanel.tsx  # 成本审计面板
│   ├── OptimizerPanel.tsx # 优化建议面板
│   ├── ResourceTable.tsx  # 资源总览表格
│   ├── FunnelChart.tsx    # 漏斗图
│   └── ConfigComparison.tsx # 配置对比组件
├── hooks/              # 自定义 Hooks
│   ├── useResources.ts # 资源数据 Hook
│   ├── useAudit.ts     # 审计逻辑 Hook
│   ├── useOptimizer.ts # 优化建议 Hook
│   └── useUrlSync.ts   # URL 参数同步 Hook
├── store/              # Zustand 状态管理
│   └── index.ts        # 全局状态
├── App.tsx             # 主应用
└── main.tsx            # 入口文件
```

