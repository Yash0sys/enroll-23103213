import axios from 'axios';
import { logger } from './loggingAdapter';
import { Notification } from '../types/notification';

const API = process.env.NEXT_PUBLIC_NOTIF_API || 'http://4.224.186.213/evaluation-service/notifications';
const TIMEOUT = Number(process.env.NEXT_PUBLIC_API_TIMEOUT || 15000);

export async function fetchNotifications(params = {}): Promise<Notification[]> {
  logger.info('fetchNotifications start', params);
  try {
    const res = await axios.get(API, { params, timeout: TIMEOUT });
    logger.info('fetchNotifications success', { status: res.status, count: res.data.notifications?.length ?? 0 });
    return res.data.notifications ?? [];
  } catch (err: any) {
    logger.error('fetchNotifications error', err?.response?.data || err.message);
    throw err;
  }
}
