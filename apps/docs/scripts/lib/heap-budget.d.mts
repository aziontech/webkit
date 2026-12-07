export declare const HEAP_BUDGET_MB: number
export declare function heapBudgetMb(env?: Record<string, string | undefined>): number
export declare function heapVerdict(
  peakBytes: number,
  budgetMb?: number
): { ok: boolean; peakMb: number; message: string }
export declare function peakTracker(): { record(bytes: number): void; readonly peak: number }
export declare function liveAfterFullGc(
  report:
    | {
        statistics?: {
          gcType: string
          afterGC?: { heapStatistics?: { usedHeapSize?: number } }
        }[]
      }
    | undefined
): number[]
