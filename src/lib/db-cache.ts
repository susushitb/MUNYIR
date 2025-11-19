import { db } from './db';

// Simple in-memory cache for frequent queries
const cache = new Map<string, { data: any; timestamp: number }>();

const CACHE_TTL = 30000; // 30 seconds

function getCachedKey(query: string, params: any = {}) {
  const paramString = new URLSearchParams(params).toString();
  return `${query}:${paramString}`;
}

export async function cachedQuery<T>(
  query: string,
  params: Record<string, any> = {},
  queryFn: () => Promise<T>,
  cacheKey?: string
) {
  const key = cacheKey || getCachedKey(query, params);
  const cached = cache.get(key);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  try {
    const result = await queryFn();
    cache.set(key, { data: result, timestamp: Date.now() });
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Clear cache periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      cache.delete(key);
    }
  }
}, CACHE_TTL);

// Simple in-memory cache for frequent queries
const cache = new Map<string, { data: any; timestamp: number }>();

const CACHE_TTL = 30000; // 30 seconds

function getCachedKey(query: string, params: Record<string, any> = {}) {
  const paramString = new URLSearchParams(params).toString();
  return `${query}:${paramString}`;
}

// Clear cache periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      cache.delete(key);
    }
  }
}, CACHE_TTL);

export function cachedQuery<T>(
  query: string,
  params: Record<string, any> = {},
  queryFn: () => Promise<T>,
  cacheKey?: string
) {
  const key = cacheKey || getCachedKey(query, params);
  const cached = cache.get(key);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  try {
    const result = await queryFn();
    cache.set(key, { data: result, timestamp: Date.now() });
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export { db, cachedQuery };