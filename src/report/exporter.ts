import type { AuditResult } from '../audit/types';
import type { OptimizationSuggestion, OptimizationSummary } from '../optimizer/types';
import type { ComputeResource, StorageResource, NetworkResource } from '../providers/types';

export interface AuditReport {
  generatedAt: string;
  version: string;
  resources: {
    compute: ComputeResource[];
    storage: StorageResource[];
    network: NetworkResource[];
  };
  audit: AuditResult;
  suggestions: OptimizationSuggestion[];
  summary: OptimizationSummary;
}

export function exportAuditReport(report: AuditReport): string {
  return JSON.stringify(report, null, 2);
}

export function downloadAuditReport(report: AuditReport): void {
  const json = exportAuditReport(report);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cloud-audit-report-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
