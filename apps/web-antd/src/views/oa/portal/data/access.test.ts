import { describe, expect, it, vi } from 'vitest';

vi.mock('../api/portal', () => ({ formatDate: () => '' }));

import { canReadPage } from './access';
import { MODULES } from './modules';

describe('门户栏目权限', () => {
  it('按照接口所需权限判断访问', () => {
    const hasAccess = vi.fn((codes: string[]) => codes.includes('bpm:task:query'));
    expect(canReadPage('/bpm/task/todo-page', hasAccess)).toBe(true);
    expect(canReadPage('/bpm/process-instance/copy/page', hasAccess)).toBe(false);
    expect(hasAccess).toHaveBeenLastCalledWith(['bpm:process-instance-cc:query']);
  });

  it('个人站内信接口不要求额外权限码', () => {
    const hasAccess = vi.fn(() => false);
    expect(canReadPage('/system/notify-message/my-page', hasAccess)).toBe(true);
    expect(hasAccess).not.toHaveBeenCalled();
  });

  it('所有门户栏目都有明确权限配置，未知接口不会自动开放', () => {
    const allow = () => true;
    for (const module of MODULES) {
      for (const tab of module.tabs) expect(canReadPage(tab.endpoint, allow)).toBe(true);
    }
    expect(canReadPage('/unconfigured/page', allow)).toBe(false);
  });
});
