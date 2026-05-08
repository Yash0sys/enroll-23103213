import { useState, useEffect, useCallback, useMemo } from 'react';
import { Heap } from 'heap-js';
import dayjs from 'dayjs';
import { fetchNotifications } from '../lib/api';
import { Notification } from '../types/notification';
import { logger } from '../lib/loggingAdapter';

const weightOf = (t: string) => ({ Placement: 3, Result: 2, Event: 1 }[t] ?? 0);

type HeapItem = { score: number; notif: Notification };

export function topNFromStream(notifs: Notification[], k = 10, typeFilter?: string, unreadOnly = false, viewedIDs = new Set<string>()) {
  const heap = new Heap<HeapItem>((a, b) => a.score - b.score);
  
  for (const n of notifs) {
    if (typeFilter && n.Type !== typeFilter) continue;
    if (unreadOnly && viewedIDs.has(n.ID)) continue;

    const ts = dayjs(n.Timestamp, 'YYYY-MM-DD HH:mm:ss').unix();
    const score = weightOf(n.Type) * 1e12 + ts;
    const item = { score, notif: n };
    
    if (heap.size() < k) {
      heap.push(item);
    } else if (score > heap.peek()!.score) {
      heap.replace(item);
    }
  }
  
  return heap.toArray().sort((a, b) => b.score - a.score).map(i => ({ ...i.notif, priorityScore: i.score }));
}

const STORAGE_KEY = 'notif_viewed_ids_enroll_23103213';

export function useNotifications() {
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [viewedIDs, setViewedIDs] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setViewedIDs(new Set(JSON.parse(stored)));
      }
    } catch (e) {
      logger.error('Error reading localStorage', e);
    }
  }, []);

  const saveViewedIDs = (newSet: Set<string>) => {
    setViewedIDs(newSet);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(newSet)));
    } catch (e) {
      logger.error('Error writing to localStorage', e);
    }
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications();
      setAllNotifications(data);
    } catch (err: any) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError('Authentication required. Please check your token.');
      } else {
        setError('Failed to fetch notifications.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const processStream = useCallback((newNotifs: Notification[]) => {
    logger.info('processStream adding', newNotifs.length, 'notifications');
    setAllNotifications(prev => {
      const existingIds = new Set(prev.map(n => n.ID));
      const filteredNew = newNotifs.filter(n => !existingIds.has(n.ID));
      return [...prev, ...filteredNew];
    });
  }, []);

  const markAsViewed = useCallback((id: string) => {
    logger.info(`Marking ${id} as viewed`);
    const newSet = new Set(viewedIDs);
    newSet.add(id);
    saveViewedIDs(newSet);
  }, [viewedIDs]);

  const markAllAsViewed = useCallback(() => {
    logger.info('Marking all as viewed');
    const newSet = new Set(allNotifications.map(n => n.ID));
    saveViewedIDs(newSet);
  }, [allNotifications]);

  const getTopN = useCallback((n: number, typeFilter?: string, unreadOnly = false) => {
    return topNFromStream(allNotifications, n, typeFilter, unreadOnly, viewedIDs);
  }, [allNotifications, viewedIDs]);

  return {
    allNotifications,
    viewedIDs,
    error,
    loading,
    refresh,
    processStream,
    markAsViewed,
    markAllAsViewed,
    getTopN
  };
}
