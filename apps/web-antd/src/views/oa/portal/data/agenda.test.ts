import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';

import { agendaItems, agendaRange } from './agenda';

describe('工作台日程', () => {
  it('覆盖今天到第七天的本地时间', () => {
    expect(agendaRange(dayjs('2026-01-28 16:30:00'))).toEqual([
      '2026-01-28 00:00:00', '2026-02-03 23:59:59',
    ]);
  });

  it('过滤无效日期和编号，按开始时间排序并限制数量', () => {
    const rows = [
      { id: 2, title: '下午', startTime: '2026-01-28 14:00:00', endTime: '2026-01-28 15:00:00' },
      { id: 1, title: '上午', startTime: '2026-01-28 09:00:00', endTime: '2026-01-28 10:00:00' },
      { id: 3, title: '错误', startTime: 'invalid', endTime: 'invalid' },
      { title: '无编号', startTime: '2026-01-28 08:00:00', endTime: '2026-01-28 09:00:00' },
    ];
    expect(agendaItems(rows, 1)).toEqual([{ id: 1, title: '上午', time: '01-28 09:00' }]);
  });
});
