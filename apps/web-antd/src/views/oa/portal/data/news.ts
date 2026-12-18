import type { NotifyMessage, ReceivedAnnouncement } from '../api/portal';

import dayjs from 'dayjs';

import { PORTAL_ROUTES } from './routes';

export interface NewsItem {
  date: string;
  key: string;
  label: string;
  path: string;
  text: string;
  timestamp: number;
  unread: boolean;
}

function dateInfo(value: number | string | undefined) {
  if (value == null || value === '') return { date: '', timestamp: 0 };
  const time = dayjs(typeof value === 'string' && /^\d{13}$/.test(value) ? Number(value) : value);
  return time.isValid()
    ? { date: time.format('YYYY-MM-DD'), timestamp: time.valueOf() }
    : { date: '', timestamp: 0 };
}

export function announcementNews(notice: ReceivedAnnouncement): NewsItem {
  return {
    ...dateInfo(notice.createTime),
    key: `announcement-${notice.id}`,
    label: '公告',
    path: `${PORTAL_ROUTES.notice}?tab=received&id=${encodeURIComponent(notice.id)}`,
    text: notice.title,
    unread: notice.readStatus === false,
  };
}

export function messageNews(message: NotifyMessage): NewsItem {
  return {
    ...dateInfo(message.createTime),
    key: `message-${message.id}`,
    label: '站内信',
    path: `${PORTAL_ROUTES.notice}?tab=message&id=${encodeURIComponent(message.id)}`,
    text: message.templateContent,
    unread: message.readStatus === false,
  };
}

export function mergeNews(announcements: NewsItem[], messages: NewsItem[], limit = 4): NewsItem[] {
  return [...announcements, ...messages]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}
