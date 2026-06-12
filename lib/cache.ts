'use client';

class FetchCache {
  private cache: Record<string, { data: any; timestamp: number }> = {};
  private ttl = 60000; // 1 minute default TTL

  set(key: string, data: any) {
    if (typeof window === 'undefined') return;
    this.cache[key] = {
      data,
      timestamp: Date.now(),
    };
  }

  get(key: string): any | null {
    if (typeof window === 'undefined') return null;
    const entry = this.cache[key];
    if (!entry) return null;
    const isExpired = Date.now() - entry.timestamp > this.ttl;
    if (isExpired) {
      delete this.cache[key];
      return null;
    }
    return entry.data;
  }

  invalidate(key: string) {
    delete this.cache[key];
  }

  clear() {
    this.cache = {};
  }
}

export const apiCache = new FetchCache();
