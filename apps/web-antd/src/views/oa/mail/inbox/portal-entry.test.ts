/* eslint-disable vue/one-component-per-file -- Test stubs are defined alongside the mounted app. */
import { createApp, defineComponent, h, nextTick, reactive } from 'vue';

import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  accounts: vi.fn(), folders: vi.fn(), page: vi.fn(), detail: vi.fn(),
  markRead: vi.fn(), replace: vi.fn(), warning: vi.fn(),
}));
const route = reactive({ name: 'PortalModule_mail', query: {} as Record<string, string> });
vi.mock('vue-router', async (importOriginal) => ({
  ...await importOriginal<typeof import('vue-router')>(),
  useRoute: () => route,
  useRouter: () => ({ replace: mocks.replace, push: vi.fn() }),
}));
vi.mock('@vben/common-ui', () => ({
  Page: defineComponent({ setup: (_, { slots }) => () => h('div', slots.default?.()) }),
  DocAlert: defineComponent({ setup: () => () => h('div') }),
  confirm: vi.fn(),
}));
vi.mock('ant-design-vue', () => ({
  Spin: defineComponent({ setup: (_, { slots }) => () => h('div', slots.default?.()) }),
  message: { warning: mocks.warning, error: vi.fn(), success: vi.fn() },
}));
vi.mock('#/api/oa/mail/account', () => ({ getMailAccountList: mocks.accounts }));
vi.mock('#/api/oa/mail/folder', () => ({ getMailFolderList: mocks.folders }));
vi.mock('#/api/oa/mail/message', () => ({
  getMailMessagePage: mocks.page, getMailMessage: mocks.detail,
  updateMailMessageRead: mocks.markRead, getMailMessageCompose: vi.fn(),
  deleteMailMessage: vi.fn(), restoreMailMessage: vi.fn(), syncMailMessageList: vi.fn(),
}));
vi.mock('./modules/folder-list.vue', () => ({ default: { template: '<div />' } }));
vi.mock('./modules/message-list.vue', () => ({ default: { template: '<div />' } }));
vi.mock('./modules/message-form.vue', () => ({ default: { template: '<div />' } }));
vi.mock('./modules/message-detail.vue', () => ({ default: { props: ['detail'], template: '<div>{{ detail?.subject }}</div>' } }));

import Inbox from './index.vue';

let app: ReturnType<typeof createApp> | undefined;
afterEach(() => {
  app?.unmount();
  app = undefined;
  document.body.innerHTML = '';
  vi.resetAllMocks();
});

describe('门户邮件入口', () => {
  it('在已启用账号的收件箱中打开指定邮件并标记已读', async () => {
    route.query = { from: 'portal', accountId: '8', messageId: '42' };
    mocks.accounts.mockResolvedValue([{ id: 8, defaultStatus: true }]);
    mocks.folders.mockResolvedValue([]);
    mocks.page.mockResolvedValue({ list: [{ id: 42, accountId: 8 }], total: 1 });
    mocks.detail.mockResolvedValue({ id: 42, accountId: 8, subject: '工作邮件', readStatus: false });
    mocks.markRead.mockResolvedValue(true);
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(Inbox);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    expect(mocks.detail).toHaveBeenCalledWith(42);
    expect(mocks.markRead).toHaveBeenCalledWith(42, true);
    expect(container.textContent).toContain('工作邮件');
    expect(mocks.replace).toHaveBeenCalledWith({ query: {} });
  });

  it('不通过门户参数打开不属于已启用账号的邮件', async () => {
    route.query = { from: 'portal', accountId: '99', messageId: '42' };
    mocks.accounts.mockResolvedValue([{ id: 8, defaultStatus: true }]);
    mocks.folders.mockResolvedValue([]);
    mocks.page.mockResolvedValue({ list: [], total: 0 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(Inbox);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mocks.detail).not.toHaveBeenCalled();
    expect(mocks.warning).toHaveBeenCalled();
  });
});
