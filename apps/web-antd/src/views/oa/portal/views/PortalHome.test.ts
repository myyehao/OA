import { createApp, defineComponent, h, nextTick, ref } from 'vue';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { push, api, modalOpen, hasAccess } = vi.hoisted(() => ({
  push: vi.fn(),
  hasAccess: vi.fn((codes: string[]) => codes.length > 0),
  api: {
    getTodoTaskPage: vi.fn(),
    getDoneTaskPage: vi.fn(),
    getProcessInstanceCopyPage: vi.fn(),
    getAvailableProcessDefinitionList: vi.fn(),
    getReceivedAnnouncementPage: vi.fn(),
    getMyNotifyMessagePage: vi.fn(),
    getMailAccountList: vi.fn(),
    getMailMessagePage: vi.fn(),
    getPortalSchedules: vi.fn(),
  },
  modalOpen: vi.fn(),
}));

vi.mock('vue-router', async (importOriginal) => ({
  ...await importOriginal<typeof import('vue-router')>(),
  useRouter: () => ({ hasRoute: () => true, push }),
}));
vi.mock('../api/portal', () => ({
  ...api,
  flowCategory: () => '办公流程',
  formatDate: () => '2026-01-01',
}));
vi.mock('../composables/usePortalSession', () => ({
  usePortalSession: () => ({ isRealSession: ref(true) }),
}));
vi.mock('../composables/useToast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@vben/access', () => ({ useAccess: () => ({ hasAccessByCodes: hasAccess }) }));
vi.mock('@vben/common-ui', () => ({ useVbenModal: () => [
  { template: '<div />' },
  { setData: (data: unknown) => ({ open: () => modalOpen(data) }) },
] }));
vi.mock('#/views/oa/schedule/list/modules/detail.vue', () => ({ default: {} }));
vi.mock('#/views/oa/schedule/list/modules/form.vue', () => ({ default: {} }));
vi.mock('../components/PortalTopbar.vue', () => ({ default: { template: '<div />' } }));
vi.mock('../components/AppIcon.vue', () => ({ default: { template: '<span />' } }));

import PortalHome from './PortalHome.vue';

const apps: ReturnType<typeof createApp>[] = [];
const RouterLinkStub = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  setup: (props, { slots }) => () => h('a', { href: typeof props.to === 'string' ? props.to : '#' }, slots.default?.()),
});

beforeEach(() => {
  hasAccess.mockReturnValue(true);
  api.getPortalSchedules.mockResolvedValue([]);
  api.getMyNotifyMessagePage.mockResolvedValue({ total: 0, list: [] });
});

afterEach(() => {
  apps.splice(0).forEach((app) => app.unmount());
  document.body.innerHTML = '';
  vi.resetAllMocks();
});

describe('门户首页', () => {
  it('仅有抄送列表权限时不生成无法打开的流程详情链接', async () => {
    hasAccess.mockImplementation((codes) => codes.includes('bpm:process-instance-cc:query'));
    api.getProcessInstanceCopyPage.mockResolvedValue({ total: 1, list: [{ id: 7, processInstanceId: 'p1', processInstanceName: '抄送事项', createTime: 1 }] });
    api.getAvailableProcessDefinitionList.mockResolvedValue([]);
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(PortalHome);
    app.component('RouterLink', RouterLinkStub);
    apps.push(app);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    [...container.querySelectorAll('button')].find((button) => button.textContent?.includes('抄送我的('))!.click();
    await nextTick();
    expect(container.textContent).toContain('抄送事项');
    expect(container.querySelector('a[href*="/bpm/process-instance/detail"]')).toBeNull();
    expect(container.querySelector('[title="当前账号未开通流程详情权限"]')?.textContent).toContain('抄送事项');
  });

  it('未获授权时不请求受限栏目，仍显示个人站内信', async () => {
    hasAccess.mockReturnValue(false);
    api.getAvailableProcessDefinitionList.mockResolvedValue([{ id: 'definition-1', name: '请假申请' }]);
    api.getMyNotifyMessagePage.mockResolvedValue({ total: 1, list: [{ id: 9, templateContent: '消息提醒', readStatus: false, createTime: 1767355200000 }] });
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(PortalHome);
    app.component('RouterLink', RouterLinkStub);
    apps.push(app);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(api.getTodoTaskPage).not.toHaveBeenCalled();
    expect(api.getDoneTaskPage).not.toHaveBeenCalled();
    expect(api.getProcessInstanceCopyPage).not.toHaveBeenCalled();
    expect(api.getReceivedAnnouncementPage).not.toHaveBeenCalled();
    expect(api.getMailAccountList).not.toHaveBeenCalled();
    expect(api.getPortalSchedules).not.toHaveBeenCalled();
    expect(container.textContent).toContain('当前账号未开通此栏目');
    expect(container.textContent).toContain('消息提醒');
    expect(container.textContent).not.toContain('加载失败');
    const flow = [...container.querySelectorAll('button')].find((button) => button.textContent?.includes('请假申请'));
    expect(flow?.disabled).toBe(true);
  });

  it('显示成功加载的待办，并在单独栏目失败时仍可发起流程', async () => {
    api.getTodoTaskPage.mockResolvedValue({
      total: 1,
      list: [{ id: 'task-1', name: '审批', createTime: 1, processInstance: { id: 'process-1', name: '请假' } }],
    });
    api.getDoneTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getProcessInstanceCopyPage.mockResolvedValue({ total: 0, list: [] });
    api.getAvailableProcessDefinitionList.mockResolvedValue([{ id: 'definition-1', name: '请假申请' }]);
    api.getReceivedAnnouncementPage.mockRejectedValue(new Error('offline'));
    api.getMailAccountList.mockResolvedValue([]);

    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(PortalHome);
    app.component('RouterLink', RouterLinkStub);
    apps.push(app);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();

    expect(container.textContent).toContain('加载失败：公告');
    expect(container.textContent).toContain('待办事项(1)');
    expect(container.querySelector('a[href*="process-1"]')?.getAttribute('href')).toContain('taskId=task-1');
    expect(container.querySelector('a[href="/portal/approval?tab=todo"]')?.textContent).toBe('查看全部');
    [...container.querySelectorAll('button')].find((button) => button.textContent?.includes('抄送我的('))!.click();
    await nextTick();
    expect(container.querySelector('a[href="/portal/approval?tab=copy"]')?.textContent).toBe('查看全部');
    const flow = [...container.querySelectorAll('button')].find((button) => button.textContent?.includes('请假申请'));
    expect(flow).toBeDefined();
    flow!.click();
    expect(push).toHaveBeenCalledWith({ name: 'BpmProcessInstanceCreate', query: { definitionId: 'definition-1', from: 'portal' } });
  });

  it('最新公告链接包含具体公告编号', async () => {
    api.getTodoTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getDoneTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getProcessInstanceCopyPage.mockResolvedValue({ total: 0, list: [] });
    api.getAvailableProcessDefinitionList.mockResolvedValue([]);
    api.getReceivedAnnouncementPage.mockResolvedValue({ total: 1, list: [{ id: 42, title: '办公通知', createTime: '2026-01-02' }] });
    api.getMailAccountList.mockResolvedValue([]);
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(PortalHome);
    app.component('RouterLink', RouterLinkStub);
    apps.push(app);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    expect(container.querySelector('a[href="/portal/notice?tab=received&id=42"]')?.textContent).toBe('办公通知');
  });

  it('公告失败时仍显示站内信，并保留对应详情入口', async () => {
    api.getTodoTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getDoneTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getProcessInstanceCopyPage.mockResolvedValue({ total: 0, list: [] });
    api.getAvailableProcessDefinitionList.mockResolvedValue([]);
    api.getReceivedAnnouncementPage.mockRejectedValue(new Error('offline'));
    api.getMyNotifyMessagePage.mockResolvedValue({ total: 1, list: [{ id: 9, templateContent: '审批提醒', readStatus: false, createTime: 1767355200000 }] });
    api.getMailAccountList.mockResolvedValue([]);
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(PortalHome);
    app.component('RouterLink', RouterLinkStub);
    apps.push(app);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    expect(container.textContent).toContain('加载失败：公告');
    const link = container.querySelector('a[href="/portal/notice?tab=message&id=9"]');
    expect(link?.textContent).toBe('审批提醒');
    expect(link?.classList.contains('news-unread')).toBe(true);
  });

  it('收件箱链接包含已绑定账号和邮件编号', async () => {
    api.getTodoTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getDoneTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getProcessInstanceCopyPage.mockResolvedValue({ total: 0, list: [] });
    api.getAvailableProcessDefinitionList.mockResolvedValue([]);
    api.getReceivedAnnouncementPage.mockResolvedValue({ total: 0, list: [] });
    api.getMyNotifyMessagePage.mockResolvedValue({ total: 0, list: [] });
    api.getMailAccountList.mockResolvedValue([{ id: 8, mail: 'user@example.com', defaultStatus: true }]);
    api.getMailMessagePage.mockResolvedValue({ total: 1, list: [{ id: 42, subject: '工作邮件', readStatus: false, receiveTime: 1767355200000 }] });
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(PortalHome);
    app.component('RouterLink', RouterLinkStub);
    apps.push(app);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    expect(container.querySelector('a[href="/portal/mail?from=portal&accountId=8&messageId=42"]')?.textContent).toBe('工作邮件');
    expect(container.querySelector('a[href="/portal/mail?from=portal&accountId=8&messageId=42"]')?.closest('.list-row')?.querySelector('.date')?.textContent).toBe('2026-01-01');
    expect(api.getMailMessagePage).toHaveBeenCalledWith(expect.objectContaining({ accountId: 8, folderKey: 'INBOX' }));
  });

  it('展示按时间排序的日程并打开选中项', async () => {
    api.getTodoTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getDoneTaskPage.mockResolvedValue({ total: 0, list: [] });
    api.getProcessInstanceCopyPage.mockResolvedValue({ total: 0, list: [] });
    api.getAvailableProcessDefinitionList.mockResolvedValue([]);
    api.getReceivedAnnouncementPage.mockResolvedValue({ total: 0, list: [] });
    api.getMyNotifyMessagePage.mockResolvedValue({ total: 0, list: [] });
    api.getMailAccountList.mockResolvedValue([]);
    api.getPortalSchedules.mockResolvedValue([
      { id: 8, title: '下午会议', startTime: '2026-01-02 14:00:00', endTime: '2026-01-02 15:00:00' },
      { id: 7, title: '上午会议', startTime: '2026-01-02 09:00:00', endTime: '2026-01-02 10:00:00' },
    ]);
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(PortalHome);
    app.component('RouterLink', RouterLinkStub);
    apps.push(app);
    app.mount(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await nextTick();
    const items = [...container.querySelectorAll<HTMLButtonElement>('.agenda-item')];
    expect(items.map((item) => item.textContent)).toEqual([expect.stringContaining('上午会议'), expect.stringContaining('下午会议')]);
    items[0]!.click();
    expect(modalOpen).toHaveBeenCalledWith({ id: 7 });
    [...container.querySelectorAll('button')].find((button) => button.textContent?.trim() === '新建日程')!.click();
    expect(modalOpen).toHaveBeenCalledWith(null);
  });
});
