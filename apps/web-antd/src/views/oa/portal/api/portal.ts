/** 门户首页数据：复用 yudao 后端的 BPM 待办/已办、流程定义与系统公告接口 */
import { CommonStatusEnum } from '@vben/constants';
import { getAllPageItems } from '@vben/utils';

import { getSchedulePage, type OaScheduleApi } from '#/api/oa/schedule';
import { requestClient } from '#/api/request';

export interface ProcessInstance {
  id?: string;
  name?: string;
  startUser?: { nickname?: string };
}

export interface BpmTask {
  createTime: number;
  id: string;
  name: string;
  processInstance?: ProcessInstance;
  processInstanceId?: string;
  status?: number;
}

export interface PageResult<T> {
  list: T[];
  total: number;
}

/** 流程定义（simple-list 直接返回数组） */
export interface ProcessDefinition {
  category?: string;
  id: string;
  key?: string;
  name: string;
}

export interface Notice {
  createTime: number;
  id: number;
  title: string;
  type: number;
}

export interface ReceivedAnnouncement {
  createTime?: number | string;
  id: number;
  readStatus?: boolean;
  title: string;
}

/** 站内信（顶栏未读角标、最新信息、收件箱回退源） */
export interface NotifyMessage {
  createTime: number | string;
  id: number;
  readStatus: boolean;
  templateCode: string;
  templateContent: string;
  templateNickname: string;
  templateParams?: Record<string, string>;
}

/** 抄送给当前用户的流程实例（门户「待阅文件」） */
export interface ProcessInstanceCopy {
  activityId?: string;
  createTime: number;
  createUser?: { nickname?: string };
  id: number;
  processInstanceName: string;
  processInstanceId?: string;
  startUser?: { nickname?: string };
  summary?: { key: string; value: string }[];
}

/** 本人绑定的 OA 邮箱账号 */
export interface MailAccount {
  defaultStatus?: boolean;
  id?: number;
  mail: string;
}

/** OA 邮件索引 */
export interface MailMessage {
  id?: number;
  readStatus?: boolean;
  receiveTime?: number | string;
  sender?: string;
  subject: string;
}

/** 待办任务 */
export function getTodoTaskPage(pageNo: number, pageSize: number) {
  return requestClient.get<PageResult<BpmTask>>('/bpm/task/todo-page', {
    params: { pageNo, pageSize },
  });
}

/** 已办任务（门户「我的文件」） */
export function getDoneTaskPage(pageNo: number, pageSize: number) {
  return requestClient.get<PageResult<BpmTask>>('/bpm/task/done-page', {
    params: { pageNo, pageSize },
  });
}

/** 与流程发起页使用相同的启用流程列表。 */
export function getAvailableProcessDefinitionList() {
  return requestClient.get<ProcessDefinition[]>('/bpm/process-definition/list', {
    params: { suspensionState: 1 },
  });
}

/** 系统公告（门户「最新信息」） */
export function getNoticePage(pageNo: number, pageSize: number) {
  return requestClient.get<PageResult<Notice>>('/system/notice/page', {
    params: { pageNo, pageSize },
  });
}

/** 当前用户收到的 OA 公告。 */
export function getReceivedAnnouncementPage(pageNo: number, pageSize: number) {
  return requestClient.get<PageResult<ReceivedAnnouncement>>('/oa/announcement/received-page', {
    params: { pageNo, pageSize },
  });
}

/** 未读站内信数量 */
export function getUnreadNotifyCount() {
  return requestClient.get<number>('/system/notify-message/get-unread-count');
}

/** 我的站内信分页 */
export function getMyNotifyMessagePage(pageNo: number, pageSize: number) {
  return requestClient.get<PageResult<NotifyMessage>>(
    '/system/notify-message/my-page',
    { params: { pageNo, pageSize } },
  );
}

/** 抄送我的流程实例分页 */
export function getProcessInstanceCopyPage(pageNo: number, pageSize: number) {
  return requestClient.get<PageResult<ProcessInstanceCopy>>(
    '/bpm/process-instance/copy/page',
    { params: { pageNo, pageSize } },
  );
}

/** 本人邮箱账号列表；未绑定时返回空数组 */
export function getMailAccountList() {
  return requestClient.get<MailAccount[]>('/oa/mail-account/list', {
    params: { status: CommonStatusEnum.ENABLE },
  });
}

/** OA 邮件分页（需 accountId 与 folderKey） */
export function getMailMessagePage(params: {
  accountId: number;
  folderKey: string;
  pageNo: number;
  pageSize: number;
}) {
  return requestClient.get<PageResult<MailMessage>>('/oa/mail-message/page', { params });
}

/** 获取指定时间内本人及共享给本人的日程，复用日历页的范围查询。 */
export function getPortalSchedules(overlapTime: [string, string]) {
  return getAllPageItems<OaScheduleApi.Schedule>((pageNo, pageSize) =>
    getSchedulePage({ includeMine: true, includeReceived: true, overlapTime, pageNo, pageSize }),
  );
}

/** 流程定义 key → 门户常用流程的分组名 */
export function flowCategory(key?: string, category?: string): string {
  if (category) return category;
  if (!key) return '流程中心';
  if (key.includes('send')) return '发文流程';
  if (key.includes('receive')) return '收文流程';
  if (key.includes('official_doc')) return '公文流程';
  return '流程中心';
}

export function formatDate(value: number): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
