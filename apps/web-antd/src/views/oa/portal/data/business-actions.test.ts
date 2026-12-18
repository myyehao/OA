import { describe, expect, it } from 'vitest';

import { businessKind, canEditBusiness } from './business-actions';

describe('公文和会议操作', () => {
  it('收文仅允许创建者编辑本人登记的草稿', () => {
    const row = { status: -1, receiveType: 0, creator: '5' };
    expect(canEditBusiness('receive', row, 5)).toBe(true);
    expect(canEditBusiness('receive', row, 6)).toBe(false);
    expect(canEditBusiness('receive', { ...row, receiveType: 2 }, 5)).toBe(false);
    expect(canEditBusiness('receive', { ...row, status: 1 }, 5)).toBe(false);
  });

  it('仅支持有实际详情和表单的栏目', () => {
    expect(businessKind('exchange', 'receive')).toBe('receive');
    expect(businessKind('doc', 'archive')).toBeUndefined();
    expect(canEditBusiness('booking', { status: 1 }, 5)).toBe(false);
  });
});
