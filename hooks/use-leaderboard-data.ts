import { useState, useEffect, useCallback, useMemo } from 'react';
import { CFUser } from '@/lib/cp/types';
import { getCachedData, setCachedData } from '@/lib/cp/cache';

interface ApiResponse {
  users: CFUser[];
  cached: boolean;
  stale?: boolean;
  error?: string;
  cacheAge: number;
  nextRefreshIn: number;
  isFallback?: boolean;
  source?: string;
}

// Constants
export const STALE_CACHE_THRESHOLD_MINUTES = 5;
export const BACKGROUND_REFRESH_CHECK_MINUTES = 10;
const REFRESH_FAILED = 'Couldn’t refresh from Codeforces. Showing the last saved ratings.';
export const BACKGROUND_REFRESH_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes

/** `place` is the position in the current view, before searching, so a search never renumbers anyone. */
export type RankedUser = CFUser & { place: number };

interface UseLeaderboardDataOptions {
  activeOnly: boolean;
  query: string;
}

const isActive = (user: CFUser) => (user.recentSolvedCount ?? 0) > 0;

export function useLeaderboardData({ activeOnly, query }: UseLeaderboardDataOptions) {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>('');

  const fetchData = useCallback(async (forceRefresh = false) => {
    try {
      setRefreshing(forceRefresh);

      const params = new URLSearchParams();
      params.set('submissions', 'true');
      if (forceRefresh) {
        params.set('refresh', 'true');
      }

      const response = await fetch(`/api/cp/users?${params.toString()}`);

      if (!response.ok) {
        throw new Error('We couldn’t reach Codeforces. Try again in a moment.');
      }

      const apiData: ApiResponse = await response.json();
      setData(apiData);
      // the API answers 200 with its last saved copy when Codeforces is down
      setError(forceRefresh && apiData.error ? REFRESH_FAILED : '');

      setCachedData({
        users: apiData.users,
        timestamp: Date.now(),
        cached: apiData.cached,
        cacheAge: apiData.cacheAge
      });

    } catch (err) {
      setError(
        forceRefresh ? REFRESH_FAILED : err instanceof Error ? err.message : 'Something went wrong.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      const cachedData = getCachedData();
      if (cachedData) {
        setData({
          users: cachedData.users,
          cached: true,
          // the data was already this old when it was saved here
          cacheAge: cachedData.cacheAge + Math.floor((Date.now() - cachedData.timestamp) / 1000),
          nextRefreshIn: 0
        });
        setLoading(false);

        const cacheAgeMinutes = Math.floor((Date.now() - cachedData.timestamp) / (1000 * 60));
        if (cacheAgeMinutes > STALE_CACHE_THRESHOLD_MINUTES) {
          fetch('/api/cp/users?refresh=true&submissions=true').catch(console.error);
        }
        return;
      }

      await fetchData();
    };

    loadData();

    const backgroundRefresh = async () => {
      try {
        await fetch('/api/cp/users?refresh=true&submissions=true');
      } catch (error) {
        console.error('Background refresh failed:', error);
      }
    };

    const interval = setInterval(backgroundRefresh, BACKGROUND_REFRESH_INTERVAL_MS);

    const handleVisibilityChange = async () => {
      if (!document.hidden) {
        const cachedData = getCachedData();
        if (cachedData) {
          const cacheAgeMinutes = Math.floor((Date.now() - cachedData.timestamp) / (1000 * 60));
          if (cacheAgeMinutes > BACKGROUND_REFRESH_CHECK_MINUTES) {
            await backgroundRefresh();
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchData]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError('');

      await fetch('/api/cp/refresh', { method: 'POST' });
      await fetchData(true);

    } catch (error) {
      console.error('Error during refresh:', error);
      setError(REFRESH_FAILED);
    } finally {
      setRefreshing(false);
    }
  };

  const retry = () => {
    setLoading(true);
    fetchData();
  };

  const users = useMemo<RankedUser[]>(() => {
    const needle = query.trim().toLowerCase();
    return (data?.users ?? [])
      .filter((user) => !activeOnly || isActive(user))
      .map((user, i) => ({ ...user, place: i + 1 }))
      .filter((user) => user.handle.toLowerCase().includes(needle));
  }, [data?.users, activeOnly, query]);

  const activeCount = useMemo(() => data?.users.filter(isActive).length ?? 0, [data?.users]);

  return { data, loading, refreshing, error, users, activeCount, handleRefresh, retry };
}
