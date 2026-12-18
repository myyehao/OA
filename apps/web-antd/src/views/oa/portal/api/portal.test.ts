import { describe, expect, it, vi } from 'vitest';

const { getSchedulePage } = vi.hoisted(() => ({ getSchedulePage: vi.fn() }));
vi.mock('#/api/oa/schedule', () => ({ getSchedulePage }));
vi.mock('#/api/request', () => ({ requestClient: {} }));

import { getPortalSchedules } from './portal';

describe('首页日程查询', () => {
  it('查询本人和共享日程，并获取所有页后再排序展示', async () => {
    getSchedulePage
      .mockResolvedValueOnce({ list: Array.from({ length: 200 }, (_, id) => ({ id })), total: 201 })
      .mockResolvedValueOnce({ list: [{ id: 200 }], total: 201 });
    const range: [string, string] = ['2026-01-01 00:00:00', '2026-01-07 23:59:59'];
    const schedules = await getPortalSchedules(range);
    expect(schedules).toHaveLength(201);
    expect(getSchedulePage).toHaveBeenNthCalledWith(1, {
      includeMine: true, includeReceived: true, overlapTime: range, pageNo: 1, pageSize: 200,
    });
    expect(getSchedulePage).toHaveBeenNthCalledWith(2, {
      includeMine: true, includeReceived: true, overlapTime: range, pageNo: 2, pageSize: 200,
    });
  });
});
