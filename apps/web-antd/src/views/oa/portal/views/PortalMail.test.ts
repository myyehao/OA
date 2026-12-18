import { createApp, nextTick } from 'vue';

import { afterEach, describe, expect, it, vi } from 'vitest';

const { allowed } = vi.hoisted(() => ({ allowed: { value: false } }));
vi.mock('@vben/access', () => ({ useAccess: () => ({ hasAccessByCodes: () => allowed.value }) }));
vi.mock('#/views/oa/mail/inbox/index.vue', () => ({ default: { template: '<div>完整收件箱</div>' } }));
vi.mock('../components/PortalTopbar.vue', () => ({ default: { template: '<div />' } }));

import PortalMail from './PortalMail.vue';

let app: ReturnType<typeof createApp> | undefined;
afterEach(() => { app?.unmount(); app = undefined; document.body.innerHTML = ''; });

describe('门户邮件权限', () => {
  it('未开通时不挂载收件箱，有权限时恢复入口', async () => {
    allowed.value = false;
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(PortalMail);
    app.mount(container);
    expect(container.textContent).toContain('当前账号未开通邮件');
    expect(container.textContent).not.toContain('完整收件箱');
    app.unmount();
    allowed.value = true;
    app = createApp(PortalMail);
    app.mount(container);
    await nextTick();
    expect(container.textContent).toContain('完整收件箱');
  });
});
