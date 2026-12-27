import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { type AcademicEvent, FALLBACK_DATA } from './events';

const API_URL =
  process.env.NEXT_PUBLIC_ACADEMIC_CALENDAR_URL || 'https://proxy.rsbmr.com/data.json';
const CACHE_KEY = 'academic-calendar-cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT = 8000;
const REFRESH_TIMEOUT = 30000;
const MAX_RETRIES = 2;
const NO_EVENTS: AcademicEvent[] = [];

function readCache(): AcademicEvent[] | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const { data, timestamp }: { data: AcademicEvent[]; timestamp: number } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_DURATION) return data?.length > 0 ? data : null;
    localStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error('Error reading cache:', error);
  }
  return null;
}

function writeCache(data: AcademicEvent[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch (error) {
    console.error('Error saving to cache:', error);
  }
}

async function fetchEvents(): Promise<AcademicEvent[] | null> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
    try {
      const response = await fetch(API_URL, {
        // The retries send no extra headers, in case the server rejects them.
        ...(attempt === 0 && { headers: { Accept: 'application/json' } }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) throw new Error('Invalid or empty data');
      return data;
    } catch (error) {
      console.error(`Academic calendar attempt ${attempt + 1} failed:`, error);
    } finally {
      clearTimeout(timeout);
    }
  }
  return null;
}

interface Loaded {
  events: AcademicEvent[];
  isSample: boolean;
  /** False when the API failed and saved or sample dates are showing. */
  ok: boolean;
}

async function load(cacheFirst: boolean): Promise<Loaded> {
  const cached = cacheFirst && readCache();
  if (cached) return { events: cached, isSample: false, ok: true };
  const fresh = await fetchEvents();
  if (fresh) writeCache(fresh);
  const events = fresh ?? readCache();
  return { events: events ?? FALLBACK_DATA, isSample: !events, ok: fresh !== null };
}

/** Loads the calendar from the 24 hour cache, then the API, then the old sample dates. */
export function useAcademicCalendar() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const loading = loaded === null;

  useEffect(() => {
    void load(true).then(setLoaded);
  }, []);

  const refresh = useCallback(async () => {
    if (refreshing || loading) return;
    setRefreshing(true);
    const safety = setTimeout(() => {
      setRefreshing(false);
      toast.error('That took too long', { description: 'Try refreshing again in a moment.' });
    }, REFRESH_TIMEOUT);
    const result = await load(false);
    setLoaded(result);
    if (result.ok) toast.success('The calendar is up to date');
    else
      toast.error('Couldn’t refresh the calendar', {
        description: 'Check your connection and try again.',
      });
    clearTimeout(safety);
    setRefreshing(false);
  }, [loading, refreshing]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
        event.preventDefault();
        void refresh();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [refresh]);

  return {
    events: loaded?.events ?? NO_EVENTS,
    isSample: loaded?.isSample ?? false,
    loading,
    refreshing,
    refresh,
  };
}
