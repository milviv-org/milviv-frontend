export interface PointsReader {
  balance(signal?: AbortSignal): Promise<number>
}
