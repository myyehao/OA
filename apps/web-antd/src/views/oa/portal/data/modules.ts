/**
 * 门户自己的业务模块配置。
 * 每个模块是门户内部的一个页面（vue-router 路由），数据由门户自己请求 yudao 后端接口并渲染，
 * 不跳转到 apps/web-antd 的页面。
 */
import dayjs from 'dayjs';

import { formatDate } from '../api/portal';
import { processDetailPath } from './links';

export interface ColumnDef {
  key: string;
  label: string;
  width?: string;
}

export interface TabDef {
  key: string;
  label: string;
  endpoint: string;
  columns: ColumnDef[];
  /** 把后端原始行映射成表格列键值 */
  map: (row: any) => Record<string, string>;
  /** 额外查询参数 */
  params?: Record<string, number | string>;
  /** 已由对应后端分页接口支持的关键词字段 */
  search?: { field: string; label: string };
}

export interface ModuleDef {
  key: string;
  path: string;
  title: string;
  icon: string;
  desc: string;
  tabs: TabDef[];
}

const text = (v: unknown, fallback = '—') =>
  v === null || v === undefined || v === '' ? fallback : String(v);
const date = (v: unknown) => (typeof v === 'number' ? formatDate(v) : text(v));
const dateTime = (v: unknown) => typeof v === 'number' && dayjs(v).isValid()
  ? dayjs(v).format('YYYY-MM-DD HH:mm')
  : text(v);

const docColumns: ColumnDef[] = [
  { key: 'title', label: '标题' },
  { key: 'no', label: '文号', width: '150px' },
  { key: 'dept', label: '部门', width: '140px' },
  { key: 'date', label: '日期', width: '120px' },
  { key: 'status', label: '状态', width: '110px' },
];

const approvalColumns: ColumnDef[] = [
  { key: 'title', label: '标题' },
  { key: 'owner', label: '发起人', width: '130px' },
  { key: 'date', label: '日期', width: '120px' },
  { key: 'step', label: '审批环节', width: '140px' },
];

const myProcessColumns: ColumnDef[] = [
  { key: 'title', label: '流程名称' },
  { key: 'category', label: '流程分类', width: '150px' },
  { key: 'date', label: '发起时间', width: '150px' },
  { key: 'status', label: '流程状态', width: '120px' },
];

const instructionColumns: ColumnDef[] = [
  { key: 'title', label: '批示内容' },
  { key: 'owner', label: '批示人', width: '140px' },
  { key: 'date', label: '批示时间', width: '170px' },
  { key: 'step', label: '批示方式', width: '120px' },
];

const archiveColumns: ColumnDef[] = [
  { key: 'title', label: '标题' },
  { key: 'no', label: '文号', width: '150px' },
  { key: 'owner', label: '归档人', width: '120px' },
  { key: 'date', label: '归档时间', width: '150px' },
  { key: 'step', label: '类型', width: '100px' },
];

const noticeColumns: ColumnDef[] = [
  { key: 'title', label: '标题' },
  { key: 'owner', label: '发布人 / 来源', width: '170px' },
  { key: 'date', label: '日期', width: '120px' },
  { key: 'step', label: '状态 / 类型', width: '110px' },
];

const scheduleColumns: ColumnDef[] = [
  { key: 'title', label: '标题' },
  { key: 'owner', label: '创建人', width: '140px' },
  { key: 'date', label: '开始时间', width: '170px' },
  { key: 'step', label: '优先级', width: '110px' },
];

const meetingRoomColumns: ColumnDef[] = [
  { key: 'title', label: '会议室' },
  { key: 'location', label: '位置', width: '200px' },
  { key: 'seats', label: '座位数', width: '100px' },
  { key: 'owner', label: '管理员', width: '140px' },
];

const bookingColumns: ColumnDef[] = [
  { key: 'title', label: '会议主题' },
  { key: 'room', label: '会议室', width: '160px' },
  { key: 'owner', label: '申请人', width: '140px' },
  { key: 'date', label: '开始时间', width: '170px' },
];

const mapDoc = (row: any) => ({
  title: text(row.title),
  no: text(row.documentNo ?? row.officialDocNo ?? row.docNo ?? row.no),
  dept: text(row.sendDeptName ?? row.receiveDeptName ?? row.deptName ?? row.mainDeptName),
  date: date(row.receiveTime ?? row.issueTime ?? row.createTime),
  status: text(
    row.statusName ??
      (row.archiveStatus === 1
        ? '已归档'
        : row.issueStatus === 1
          ? '已印发'
          : row.status === -1
            ? '草稿'
          : ({ '1': '审批中', '2': '审批通过', '3': '审批不通过', '4': '已取消' } as Record<string, string>)[String(row.status)] ?? row.status),
  ),
});

const mapApproval = (row: any, isCopy = false) => ({
  title: text(row.processInstance?.name ?? row.processInstanceName ?? row.name),
  owner: text(row.processInstance?.startUser?.nickname ?? row.startUser?.nickname ?? row.creatorName),
  date: date(row.createTime),
  step: text(row.name ?? row.activityName),
  detailPath: processDetailPath(
    row.processInstance?.id ?? row.processInstanceId,
    isCopy ? undefined : row.id,
    row.activityId,
  ) ?? '',
});

const mapMyProcess = (row: any) => ({
  title: text(row.name),
  category: text(row.categoryName),
  date: dateTime(row.startTime ?? row.createTime),
  status: ({ '-1': '未开始', '1': '审批中', '2': '审批通过', '3': '审批不通过', '4': '已取消' } as Record<string, string>)[String(row.status)] ?? text(row.status),
  detailPath: row.id == null ? '' : (processDetailPath(String(row.id)) ?? ''),
});

const mapNotice = (row: any) => ({
  title: text(row.title ?? row.templateContent),
  owner: text(row.publisherUserName ?? row.templateNickname ?? row.creator),
  date: date(row.createTime),
  step: typeof row.readStatus === 'boolean' ? (row.readStatus ? '已读' : '未读') : '公告',
});

const mapSchedule = (row: any) => ({
  title: text(row.title),
  owner: text(row.creatorName ?? row.creator),
  date: date(row.startTime ?? row.createTime),
  step: ({ '1': '普通', '2': '重要', '3': '紧急' } as Record<string, string>)[String(row.priority)] ?? '—',
});

const mapInstruction = (row: any) => ({
  title: text(row.instruction), owner: text(row.instructionUserName), date: dateTime(row.instructionTime),
  step: ({ '0': '流程中批示', '1': '独立批阅', '2': '退回补充' } as Record<string, string>)[String(row.way)] ?? '—',
});

const mapArchive = (row: any) => ({
  title: text(row.title), no: text(row.documentNo), owner: text(row.archiveUserName), date: dateTime(row.archiveTime),
  step: ({ '1': '发文', '2': '收文' } as Record<string, string>)[String(row.businessType)] ?? '—',
});

export const MODULES: ModuleDef[] = [
  {
    key: 'doc', path: '/portal/doc', title: '公文管理', icon: 'tabler-file-outline',
    desc: '公文起草、收发与归档台账',
    tabs: [
      { key: 'send', label: '发文', endpoint: '/oa/officialdoc-send/page', columns: docColumns, map: mapDoc, search: { field: 'title', label: '公文标题' } },
      { key: 'receive', label: '收文', endpoint: '/oa/officialdoc-receive/page', columns: docColumns, map: mapDoc, search: { field: 'title', label: '公文标题' } },
      { key: 'archive', label: '归档台账', endpoint: '/oa/officialdoc-archive/page', columns: archiveColumns, map: mapArchive, search: { field: 'title', label: '公文标题' } },
    ],
  },
  {
    key: 'approval', path: '/portal/approval', title: '事务审批', icon: 'tabler-clipboard-outline',
    desc: '查看待办、已办、抄送及我发起的流程',
    tabs: [
      { key: 'todo', label: '待办任务', endpoint: '/bpm/task/todo-page', columns: approvalColumns, map: mapApproval, search: { field: 'name', label: '任务名称' } },
      { key: 'done', label: '已办任务', endpoint: '/bpm/task/done-page', columns: approvalColumns, map: mapApproval, search: { field: 'name', label: '任务名称' } },
      { key: 'copy', label: '抄送我的', endpoint: '/bpm/process-instance/copy/page', columns: approvalColumns, map: (row) => mapApproval(row, true), search: { field: 'processInstanceName', label: '流程名称' } },
      { key: 'my', label: '我发起的', endpoint: '/bpm/process-instance/my-page', columns: myProcessColumns, map: mapMyProcess, search: { field: 'name', label: '流程名称' } },
    ],
  },
  {
    key: 'notice', path: '/portal/notice', title: '通知管理', icon: 'tabler-bell-outline',
    desc: '公告、通知与站内消息',
    tabs: [
      { key: 'received', label: '我收到的', endpoint: '/oa/announcement/received-page', columns: noticeColumns, map: mapNotice, search: { field: 'title', label: '公告标题' } },
      { key: 'board', label: '通知公告', endpoint: '/system/notice/page', columns: noticeColumns, map: mapNotice, search: { field: 'title', label: '公告标题' } },
      { key: 'message', label: '站内信', endpoint: '/system/notify-message/my-page', columns: noticeColumns, map: mapNotice },
    ],
  },
  {
    key: 'mail', path: '/portal/mail', title: '安全邮件', icon: 'tabler-shield-check-outline',
    desc: '邮件收件箱与本人邮箱账号',
    tabs: [
      {
        key: 'inbox', label: '收件箱', endpoint: '/oa/mail-message/page',
        params: { folderKey: 'INBOX' },
        columns: [
          { key: 'title', label: '主题' },
          { key: 'owner', label: '发件人', width: '180px' },
          { key: 'date', label: '接收时间', width: '170px' },
          { key: 'step', label: '状态', width: '110px' },
        ],
        map: (row) => ({
          title: text(row.subject), owner: text(row.sender),
          date: text(row.receiveTime), step: row.readStatus ? '已读' : '未读',
        }),
      },
    ],
  },
  {
    key: 'meeting', path: '/portal/meeting', title: '会议管理', icon: 'tabler-message-outline',
    desc: '会议室预定、会议室与我的日程',
    tabs: [
      { key: 'booking', label: '会议室预定', endpoint: '/oa/meeting-room-booking/page', columns: bookingColumns, map: (row) => ({ title: text(row.title), room: text(row.roomName), owner: text(row.creatorName), date: dateTime(row.startTime) }), search: { field: 'title', label: '会议主题' } },
      { key: 'room', label: '会议室', endpoint: '/oa/meeting-room/page', columns: meetingRoomColumns, map: (row) => ({ title: text(row.name), location: text(row.location), seats: text(row.seatCount), owner: text(row.managerName) }), search: { field: 'name', label: '会议室名称' } },
      { key: 'schedule', label: '我的日程', endpoint: '/oa/schedule/my-page', columns: scheduleColumns, map: mapSchedule, search: { field: 'title', label: '日程标题' } },
      { key: 'shared', label: '共享给我', endpoint: '/oa/schedule/received-page', columns: scheduleColumns, map: mapSchedule, search: { field: 'title', label: '日程标题' } },
    ],
  },
  {
    key: 'exchange', path: '/portal/exchange', title: '公文交换', icon: 'tabler-switch-horizontal-outline',
    desc: '来文交换与领导批示',
    tabs: [
      { key: 'receive', label: '来文', endpoint: '/oa/officialdoc-receive/page', columns: docColumns, map: mapDoc, search: { field: 'title', label: '公文标题' } },
      { key: 'instruction', label: '领导批示', endpoint: '/oa/officialdoc-instruction/page', columns: instructionColumns, map: mapInstruction, search: { field: 'instruction', label: '批示内容' } },
    ],
  },
  {
    key: 'supervise', path: '/portal/supervise', title: '督查督办', icon: 'tabler-check-outline',
    desc: '公文督办台账',
    tabs: [
      { key: 'overdue', label: '督办台账', endpoint: '/oa/officialdoc-supervise/overdue-page', columns: docColumns, map: mapDoc, search: { field: 'title', label: '公文标题' } },
    ],
  },
  {
    key: 'project', path: '/portal/project', title: '项目督查', icon: 'tabler-briefcase-outline',
    desc: '项目台账与进展',
    tabs: [
      {
        key: 'list', label: '项目', endpoint: '/pms/pm/project/page',
        search: { field: 'name', label: '项目名称' },
        columns: [
          { key: 'title', label: '项目名称' },
          { key: 'owner', label: '项目管理员', width: '150px' },
          { key: 'date', label: '创建时间', width: '130px' },
          { key: 'step', label: '状态', width: '110px' },
        ],
        map: (row) => ({
          title: text(row.name),
          owner: Array.isArray(row.adminNames) && row.adminNames.length ? row.adminNames.join('、') : '—',
          date: date(row.createTime),
          step: ({ '1': '进行中', '2': '已归档', '3': '回收站' } as Record<string, string>)[String(row.status)] ?? '—',
          detailPath: /^[1-9]\d*$/.test(String(row.id ?? ''))
            ? `/pms/pm/project/detail/${row.id}${row.type === 2 ? '?tabs=planning' : ''}` : '',
        }),
      },
    ],
  },
];

export function findModule(key: string): ModuleDef | undefined {
  return MODULES.find((item) => item.key === key);
}

