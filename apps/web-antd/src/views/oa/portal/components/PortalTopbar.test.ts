/* eslint-disable vue/one-component-per-file -- Each test mounts the same component independently. */
import { createApp, nextTick, ref } from 'vue';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { getUnreadNotifyCount } from '../api/portal';

vi.mock('vue-router', async (importOriginal) => ({
  ...await importOriginal<typeof import('vue-router')>(),
  useRoute: () => ({ path: '/portal/home' }),
}));
vi.mock('../api/portal', () => ({ getUnreadNotifyCount: vi.fn().mockResolvedValue(0) }));
vi.mock('../composables/usePortalSession', () => ({
  usePortalSession: () => ({ isRealSession: ref(true), user: ref({ nickname: '小李' }), logout: vi.fn() }),
}));
vi.mock('./AppIcon.vue', () => ({ default: { template: '<span />' } }));
vi.mock('./BrandMark.vue', () => ({ default: { template: '<span />' } }));

import PortalTopbar from './PortalTopbar.vue';

let app: ReturnType<typeof createApp> | undefined;
afterEach(() => { app?.unmount(); app = undefined; document.body.innerHTML = ''; });

describe('门户导航', () => {
  it('窄屏导航可展开所有入口并支持 Escape 关闭', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(PortalTopbar, { nav: [
      { label: '门户', href: '/portal/home', icon: 'home' },
      { label: '督查督办', href: '/portal/supervise', icon: 'check' },
    ] });
    app.mount(container);
    const toggle = container.querySelector<HTMLButtonElement>('#portalNavToggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    await nextTick();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector('#portalNavMenu a[href="/portal/supervise"]')?.textContent).toContain('督查督办');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(container.querySelector('#portalNavMenu')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('未读数量刷新时不会被较早返回的请求覆盖', async () => {
    let resolveFirst!: (value: number) => void;
    const first = new Promise<number>((resolve) => { resolveFirst = resolve; });
    vi.mocked(getUnreadNotifyCount).mockReturnValueOnce(first).mockResolvedValueOnce(1);
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(PortalTopbar, { nav: [] });
    app.mount(container);
    window.dispatchEvent(new Event('portal-notification-read'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.querySelector('.tool-badge')?.textContent).toBe('1');
    resolveFirst(5);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.querySelector('.tool-badge')?.textContent).toBe('1');
  });
});
