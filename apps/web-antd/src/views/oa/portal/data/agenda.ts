import dayjs from 'dayjs';

export interface AgendaSchedule {
  endTime: number | string;
  id?: number;
  startTime: number | string;
  title: string;
}

/** 与日历页一致，使用本地时间查询相交的日程。 */
export function agendaRange(now = dayjs()): [string, string] {
  return [
    now.startOf('day').format('YYYY-MM-DD HH:mm:ss'),
    now.add(6, 'day').endOf('day').format('YYYY-MM-DD HH:mm:ss'),
  ];
}

export function agendaItems(schedules: AgendaSchedule[], limit = 5) {
  return schedules
    .filter((item) => item.id && dayjs(item.startTime).isValid())
    .slice()
    .sort((a, b) => dayjs(a.startTime).valueOf() - dayjs(b.startTime).valueOf())
    .slice(0, limit)
    .map((item) => ({
      id: item.id!,
      title: item.title || '未命名日程',
      time: dayjs(item.startTime).format('MM-DD HH:mm'),
    }));
}
