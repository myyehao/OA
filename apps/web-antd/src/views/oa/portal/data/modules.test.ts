import { describe, expect, it, vi } from 'vitest';

vi.mock('../api/portal', () => ({ formatDate: () => '2026-01-01' }));

import { findModule } from './modules';

describe('门户流程列表', () => {
  it('我发起的流程显示状态并链接到对应实例', () => {
    const tab = findModule('approval')?.tabs.find((item) => item.key === 'my');
    expect(tab?.endpoint).toBe('/bpm/process-instance/my-page');
    const row = tab!.map({ id: 'instance-1', name: '请假', status: 1, startTime: 1 });
    expect(row.status).toBe('审批中');
    const url = new URL(row.detailPath!, 'http://localhost');
    expect(url.searchParams.get('id')).toBe('instance-1');
    expect(url.searchParams.get('from')).toBe('portal');
    expect(url.searchParams.has('taskId')).toBe(false);
  });

  it('抄送记录使用活动编号而不是抄送记录编号作为任务编号', () => {
    const tab = findModule('approval')?.tabs.find((item) => item.key === 'copy');
    const row = tab!.map({ id: 22, processInstanceId: 'instance-1', activityId: 'activity-1' });
    const url = new URL(row.detailPath!, 'http://localhost');
    expect(url.searchParams.get('activityId')).toBe('activity-1');
    expect(url.searchParams.has('taskId')).toBe(false);
  });
});

describe('门户会议与日程', () => {
  it('我的日程使用个人接口并显示开始时间', () => {
    const tab = findModule('meeting')?.tabs.find((item) => item.key === 'schedule');
    expect(tab?.endpoint).toBe('/oa/schedule/my-page');
    expect(tab!.map({ title: '例会', startTime: '2026-01-02 09:00:00', createTime: '2026-01-01' }).date)
      .toBe('2026-01-02 09:00:00');
  });

  it('共享日程使用接收接口', () => {
    expect(findModule('meeting')?.tabs.find((item) => item.key === 'shared')?.endpoint).toBe('/oa/schedule/received-page');
  });

  it('日程优先级保留重要和紧急的区别', () => {
    const tab = findModule('meeting')?.tabs.find((item) => item.key === 'schedule');
    expect(tab!.map({ priority: 2 }).step).toBe('重要');
    expect(tab!.map({ priority: 3 }).step).toBe('紧急');
  });

  it('会议室显示名称、位置和座位数', () => {
    const tab = findModule('meeting')?.tabs.find((item) => item.key === 'room');
    expect(tab!.map({ name: '一号会议室', location: '三楼', seatCount: 12, managerName: '小李' }))
      .toMatchObject({ title: '一号会议室', location: '三楼', seats: '12', owner: '小李' });
  });
});

describe('门户公文', () => {
  it('使用公文文号、收文部门与实际收文时间', () => {
    const tab = findModule('doc')?.tabs.find((item) => item.key === 'receive');
    expect(tab!.map({
      title: '通知', documentNo: '黄办〔2026〕1号', no: '登记号',
      receiveDeptName: '综合部', receiveTime: '2026-01-03', issueTime: '2026-01-01', status: 1,
    })).toMatchObject({
      title: '通知', no: '黄办〔2026〕1号', dept: '综合部', date: '2026-01-03', status: '审批中',
    });
  });

  it('批示和归档台账显示自身字段', () => {
    const instruction = findModule('exchange')?.tabs.find((item) => item.key === 'instruction');
    expect(instruction!.map({ instruction: '请办理', instructionUserName: '张三', instructionTime: '2026-01-01', way: 1 }))
      .toMatchObject({ title: '请办理', owner: '张三', date: '2026-01-01', step: '独立批阅' });
    const archive = findModule('doc')?.tabs.find((item) => item.key === 'archive');
    expect(archive!.map({ title: '通知', documentNo: '办字1号', archiveUserName: '李四', archiveTime: '2026-01-02', businessType: 2 }))
      .toMatchObject({ title: '通知', no: '办字1号', owner: '李四', date: '2026-01-02', step: '收文' });
  });
});

describe('门户检索配置', () => {
  it('使用后端支持的查询字段，站内信保留本页筛选', () => {
    expect(findModule('doc')?.tabs.find((item) => item.key === 'send')?.search?.field).toBe('title');
    expect(findModule('approval')?.tabs.find((item) => item.key === 'todo')?.search?.field).toBe('name');
    expect(findModule('approval')?.tabs.find((item) => item.key === 'copy')?.search?.field).toBe('processInstanceName');
    expect(findModule('meeting')?.tabs.find((item) => item.key === 'schedule')?.search?.field).toBe('title');
    expect(findModule('notice')?.tabs.find((item) => item.key === 'message')?.search).toBeUndefined();
  });
});

describe('门户项目', () => {
  it('使用后端管理员和项目状态，并链接到正确的项目详情', () => {
    const tab = findModule('project')?.tabs[0];
    expect(tab!.map({ id: 25, name: '协同项目', adminNames: ['张三', '李四'], status: 1, type: 2 }))
      .toMatchObject({ title: '协同项目', owner: '张三、李四', step: '进行中', detailPath: '/pms/pm/project/detail/25?tabs=planning' });
    expect(tab!.map({ id: '../unsafe', name: '无效' }).detailPath).toBe('');
  });
});
