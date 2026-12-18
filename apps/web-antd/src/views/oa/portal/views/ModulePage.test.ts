/* eslint-disable vue/one-component-per-file -- The component stubs and mounted app live in this test file. */
import { createApp, defineComponent, h, nextTick, reactive, ref } from 'vue';

import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getPage: vi.fn(),
  markRead: vi.fn(),
  modalOpen: vi.fn(),
  replace: vi.fn(), submitSend: vi.fn(), submitReceive: vi.fn(), submitBooking: vi.fn(), confirm: vi.fn(),
  hasAccess: vi.fn((codes: string[]) => codes.length > 0),
}));

const route = reactive({ query: { tab: 'message', id: '42' } as Record<string, string> });
vi.mock('vue-router', async (importOriginal) => ({
  ...await importOriginal<typeof import('vue-router')>(),
  useRoute: () => route,
  useRouter: () => ({ replace: mocks.replace }),
}));
vi.mock('@vben/common-ui', () => ({
  confirm: mocks.confirm,
  useVbenModal: () => [
    defineComponent({ setup: () => () => h('div') }),
    { setData: (data: unknown) => ({ open: () => mocks.modalOpen(data) }) },
  ],
}));
vi.mock('@vben/access', () => ({ useAccess: () => ({ hasAccessByCodes: mocks.hasAccess }) }));
vi.mock('ant-design-vue', () => ({
  message: { warning: vi.fn(), error: vi.fn(), success: vi.fn() },
  Modal: defineComponent({ setup: () => () => h('div') }),
}));
vi.mock('#/api/system/notice', () => ({ getNotice: vi.fn() }));
vi.mock('#/api/system/notify/message', () => ({ updateNotifyMessageRead: mocks.markRead }));
vi.mock('#/api/oa/officialdoc/send', () => ({ submitOfficialDocSend: mocks.submitSend }));
vi.mock('#/api/oa/officialdoc/receive', () => ({ submitOfficialDocReceive: mocks.submitReceive }));
vi.mock('#/api/oa/meetingroom/booking', () => ({ submitMeetingRoomBooking: mocks.submitBooking }));
vi.mock('#/views/oa/announcement/list/modules/detail.vue', () => ({ default: {} }));
vi.mock('#/views/oa/officialdoc/send/modules/detail.vue', () => ({ default: {} }));
vi.mock('#/views/oa/officialdoc/send/modules/form.vue', () => ({ default: {} }));
vi.mock('#/views/oa/officialdoc/receive/modules/detail.vue', () => ({ default: {} }));
vi.mock('#/views/oa/officialdoc/receive/modules/form.vue', () => ({ default: {} }));
vi.mock('#/views/oa/meetingroom/booking/modules/detail.vue', () => ({ default: {} }));
vi.mock('#/views/oa/meetingroom/booking/modules/form.vue', () => ({ default: {} }));
vi.mock('#/views/oa/schedule/list/modules/detail.vue', () => ({ default: {} }));
vi.mock('#/views/oa/schedule/list/modules/form.vue', () => ({ default: {} }));
vi.mock('#/views/system/notify/my/modules/detail.vue', () => ({ default: {} }));
vi.mock('../api/modules', () => ({ getModulePage: mocks.getPage }));
vi.mock('../api/portal', () => ({ getMailAccountList: vi.fn(), formatDate: () => '2026-01-01' }));
vi.mock('../composables/usePortalSession', () => ({ usePortalSession: () => ({ isRealSession: ref(true), user: ref({ id: 5 }) }) }));
vi.mock('../components/PortalTopbar.vue', () => ({ default: { template: '<div />' } }));
vi.mock('../components/AppIcon.vue', () => ({ default: { template: '<span />' } }));

import ModulePage from './ModulePage.vue';

let app: ReturnType<typeof createApp> | undefined;
afterEach(() => {
  app?.unmount();
  app = undefined;
  document.body.innerHTML = '';
  vi.clearAllMocks();
  mocks.hasAccess.mockReturnValue(true);
});

describe('门户站内信', () => {
  it('没有关键词接口的站内信明确只筛选本页', async () => {
    route.query = { tab: 'message' };
    mocks.getPage.mockReset();
    mocks.getPage.mockResolvedValue({ list: [
      { id: 1, templateContent: '会议提醒', readStatus: true },
      { id: 2, templateContent: '审批提醒', readStatus: true },
    ], total: 20 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'notice' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const input = container.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(input.placeholder).toBe('筛选本页结果');
    input.value = '会议'; input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(container.textContent).toContain('会议提醒');
    expect(container.textContent).not.toContain('审批提醒');
    expect(container.textContent).toContain('本页匹配 1 条');
    expect(mocks.getPage).toHaveBeenCalledTimes(1);
  });

  it('首页链接打开指定消息，并在成功标记已读后刷新角标', async () => {
    route.query = { tab: 'message', id: '42' };
    const record = { id: 42, templateContent: '会议提醒', templateNickname: '系统', readStatus: false, createTime: 1 };
    mocks.getPage.mockResolvedValue({ list: [record], total: 1 });
    mocks.markRead.mockResolvedValue(true);
    const onRead = vi.fn();
    window.addEventListener('portal-notification-read', onRead, { once: true });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'notice' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    expect(mocks.markRead).toHaveBeenCalledWith([42]);
    expect(mocks.modalOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 42, readStatus: true }));
    expect(mocks.replace).toHaveBeenCalledWith({ query: { tab: 'message' } });
    expect(onRead).toHaveBeenCalledOnce();
  });

  it('已读请求失败时仍显示消息，但保留未读状态', async () => {
    route.query = { tab: 'message', id: '42' };
    const record = { id: 42, templateContent: '会议提醒', readStatus: false, createTime: 1 };
    mocks.getPage.mockResolvedValue({ list: [record], total: 1 });
    mocks.markRead.mockRejectedValue(new Error('offline'));
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'notice' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    expect(mocks.modalOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 42, readStatus: false }));
  });

  it('首页公告链接打开当前用户收到的具体公告', async () => {
    route.query = { tab: 'received', id: '7' };
    mocks.getPage.mockResolvedValue({ list: [{ id: 7, title: '办公通知', readStatus: false }], total: 1 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'notice' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    expect(mocks.modalOpen).toHaveBeenCalledWith({ id: 7, markAsRead: true });
    expect(mocks.markRead).not.toHaveBeenCalled();
  });
});

describe('门户公文', () => {
  it('标题搜索交给后端并在翻页时保留条件，清除后恢复完整列表', async () => {
    route.query = { tab: 'send' };
    mocks.getPage.mockReset();
    mocks.getPage.mockResolvedValue({ list: [{ id: 13, title: '工作通知', status: 1 }], total: 25 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'doc' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const input = container.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(input.placeholder).toBe('搜索公文标题');
    input.value = '  工作  ';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    [...container.querySelectorAll('button')].find((button) => button.textContent?.trim() === '搜索')!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mocks.getPage).toHaveBeenLastCalledWith('/oa/officialdoc-send/page', { title: '工作', pageNo: 1, pageSize: 10 });
    [...container.querySelectorAll('button')].find((button) => button.textContent?.trim() === '下一页')!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mocks.getPage).toHaveBeenLastCalledWith('/oa/officialdoc-send/page', { title: '工作', pageNo: 2, pageSize: 10 });
    [...container.querySelectorAll('button')].find((button) => button.textContent?.trim() === '清除')!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mocks.getPage).toHaveBeenLastCalledWith('/oa/officialdoc-send/page', { pageNo: 1, pageSize: 10 });
  });

  it('搜索时晚返回的旧请求不会覆盖新结果', async () => {
    route.query = { tab: 'send' };
    let resolveOld!: (value: unknown) => void;
    const old = new Promise((resolve) => { resolveOld = resolve; });
    mocks.getPage.mockReset();
    mocks.getPage.mockResolvedValueOnce({ list: [], total: 0 })
      .mockReturnValueOnce(old)
      .mockResolvedValueOnce({ list: [{ id: 2, title: '新结果', status: 1 }], total: 1 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'doc' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const input = container.querySelector<HTMLInputElement>('input[type="search"]')!;
    const button = [...container.querySelectorAll('button')].find((item) => item.textContent?.trim() === '搜索')!;
    input.value = '旧'; input.dispatchEvent(new Event('input', { bubbles: true })); button.click();
    input.value = '新'; input.dispatchEvent(new Event('input', { bubbles: true })); button.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    resolveOld({ list: [{ id: 1, title: '旧结果', status: 1 }], total: 1 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.textContent).toContain('新结果');
    expect(container.textContent).not.toContain('旧结果');
  });

  it('切换栏目时同步地址', async () => {
    route.query = { tab: 'send' };
    mocks.getPage.mockResolvedValue({ list: [], total: 0 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'doc' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    [...container.querySelectorAll('button')].find((button) => button.textContent?.trim() === '收文')!.click();
    expect(mocks.replace).toHaveBeenCalledWith({ query: { tab: 'receive' } });
  });

  it('打开发文详情并在确认后提交草稿', async () => {
    route.query = { tab: 'send' };
    mocks.getPage.mockResolvedValue({ list: [{ id: 13, title: '工作通知', status: -1 }], total: 1 });
    mocks.confirm.mockResolvedValue(undefined);
    mocks.submitSend.mockResolvedValue(true);
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'doc' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const buttons = [...container.querySelectorAll('button')];
    expect(buttons.some((button) => button.textContent?.includes('新建发文'))).toBe(true);
    buttons.find((button) => button.textContent?.includes('工作通知'))!.click();
    expect(mocks.modalOpen).toHaveBeenCalledWith({ id: 13 });
    buttons.find((button) => button.textContent?.trim() === '提交')!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mocks.confirm).toHaveBeenCalled();
    expect(mocks.submitSend).toHaveBeenCalledWith(13);
    expect(mocks.getPage).toHaveBeenCalledTimes(2);
  });

  it('取消确认不会提交发文', async () => {
    route.query = { tab: 'send' };
    mocks.getPage.mockResolvedValue({ list: [{ id: 13, title: '工作通知', status: -1 }], total: 1 });
    mocks.confirm.mockRejectedValue(new Error('cancel'));
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'doc' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    [...container.querySelectorAll('button')].find((button) => button.textContent?.trim() === '提交')!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mocks.submitSend).not.toHaveBeenCalled();
  });

  it('缺少权限时不显示新增、编辑和提交入口', async () => {
    route.query = { tab: 'send' };
    mocks.hasAccess.mockReturnValue(false);
    mocks.getPage.mockResolvedValue({ list: [{ id: 13, title: '工作通知', status: -1 }], total: 1 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'doc' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const labels = [...container.querySelectorAll('button')].map((button) => button.textContent?.trim());
    expect(labels).not.toContain('新建发文');
    expect(labels).not.toContain('编辑');
    expect(labels).not.toContain('提交');
    expect(mocks.getPage).not.toHaveBeenCalled();
    expect(container.textContent).toContain('当前账号未开通此栏目');
  });
});

describe('抄送权限', () => {
  it('仅有抄送列表权限时显示列表但不显示流程详情链接', async () => {
    route.query = { tab: 'copy' };
    mocks.hasAccess.mockImplementation((codes) => codes.includes('bpm:process-instance-cc:query'));
    mocks.getPage.mockResolvedValue({ list: [{ id: 7, processInstanceId: 'p1', processInstanceName: '抄送事项' }], total: 1 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'approval' });
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.textContent).toContain('抄送事项');
    expect(container.textContent).toContain('查看流程详情需相应权限');
    expect(container.querySelector('a[href*="/bpm/process-instance/detail"]')).toBeNull();
  });
});

describe('项目入口', () => {
  it('项目查询权限不依赖流程详情权限', async () => {
    route.query = { tab: 'list' };
    mocks.hasAccess.mockImplementation((codes) => codes.includes('pms:pm:project:query'));
    mocks.getPage.mockResolvedValue({ list: [{ id: 25, name: '协同项目', status: 1 }], total: 1 });
    const container = document.createElement('div');
    document.body.append(container);
    app = createApp(ModulePage, { moduleKey: 'project' });
    app.component('RouterLink', defineComponent({ props: { to: { type: String, required: true } }, setup: (props, { slots }) => () => h('a', { href: props.to }, slots.default?.()) }));
    app.directive('dompurify-html', { mounted: () => {} });
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.querySelector('a[href="/pms/pm/project/detail/25"]')?.textContent).toBe('协同项目');
  });
});
