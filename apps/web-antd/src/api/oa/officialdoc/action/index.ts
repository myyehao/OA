import type { PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace OaOfficialDocActionApi {
  /** 公文督办记录 */
  export interface OfficialDocSupervise {
    id?: number; // 编号
    receiveId?: number; // 公文收文编号
    superviseUserId?: number; // 督办人用户编号
    superviseUserName?: string; // 督办人姓名
    superviseTime?: string; // 督办时间
    type?: number; // 督办类型（0自动超期 1人工催办 2办理延期）
    content?: string; // 督办内容
    beforeDeadline?: string; // 督办前办理期限
    afterDeadline?: string; // 督办后办理期限
  }

  /** 督办台账行（收文视角） */
  export interface OfficialDocSuperviseReceive {
    id?: number; // 收文编号
    no?: string; // 单据编号
    title?: string; // 公文标题
    documentNo?: string; // 来文字号
    secrecyLevel?: number; // 密级
    urgencyLevel?: number; // 紧急程度
    receiveDeptId?: number; // 收文部门编号
    receiveDeptName?: string; // 收文部门
    handlerUserId?: number; // 主办人用户编号
    handlerName?: string; // 主办人
    deadlineTime?: string; // 办理期限
    handleStatus?: number; // 办理状态
    superviseStatus?: number; // 督办状态
    superviseCount?: number; // 催办次数
    lastSuperviseTime?: string; // 最近催办时间
    status?: number; // 审批状态
    processInstanceId?: string; // 流程实例编号
    createTime?: string; // 创建时间
  }

  /** 公文归档台账 */
  export interface OfficialDocArchive {
    id?: number; // 编号
    businessType?: number; // 归档类型（1发文 2收文）
    businessId?: number; // 归档业务编号
    documentNo?: string; // 公文文号
    title?: string; // 标题
    secrecyLevel?: number; // 密级
    urgencyLevel?: number; // 紧急程度
    deptId?: number; // 归属部门编号
    fileUrl?: string; // 归档文件地址
    retentionYears?: number; // 保管期限（年）
    archiveTime?: string; // 归档时间
    archiveUserId?: number; // 归档人用户编号
    archiveUserName?: string; // 归档人姓名
    remark?: string; // 备注
  }
}

/** 催办公文 */
export function createSupervise(data: {
  receiveId: number;
  content?: string;
  newDeadline?: string;
}) {
  return requestClient.post<number>('/oa/officialdoc-supervise/create', data);
}

/** 获得公文督办记录 */
export function getSuperviseList(receiveId: number) {
  return requestClient.get<OaOfficialDocActionApi.OfficialDocSupervise[]>(
    '/oa/officialdoc-supervise/list',
    { params: { receiveId } },
  );
}

/** 获得公文督办台账分页（默认聚焦已超期） */
export function getSupervisePage(params: Record<string, any>) {
  return requestClient.get<
    PageResult<OaOfficialDocActionApi.OfficialDocSuperviseReceive>
  >('/oa/officialdoc-supervise/overdue-page', { params });
}

/** 印发公文 */
export function issueOfficialDocSend(id: number) {
  return requestClient.put<boolean>('/oa/officialdoc-send/issue', null, {
    params: { id },
  });
}

/** 归档公文 */
export function archiveOfficialDocSend(id: number, retentionYears = 0) {
  return requestClient.put<boolean>('/oa/officialdoc-send/archive', null, {
    params: { id, retentionYears },
  });
}

/** 绑定用印申请 */
export function bindSealApply(id: number, sealApplyId: number) {
  return requestClient.put<boolean>('/oa/officialdoc-send/bind-seal', null, {
    params: { id, sealApplyId },
  });
}

/** 生成公文正式文件（红头文件） */
export function generateFormalFile(id: number) {
  return requestClient.post<string>('/oa/officialdoc-send/generate-formal-file', null, {
    params: { id },
  });
}

/** 阅办签收 */
export function readOfficialDocReceive(id: number) {
  return requestClient.put<boolean>('/oa/officialdoc-receive/read', null, {
    params: { id },
  });
}

/** 归档公文收文 */
export function archiveOfficialDocReceive(id: number, retentionYears = 0) {
  return requestClient.put<boolean>('/oa/officialdoc-receive/archive', null, {
    params: { id, retentionYears },
  });
}

/** 获得公文归档台账分页 */
export function getArchivePage(params: Record<string, any>) {
  return requestClient.get<
    PageResult<OaOfficialDocActionApi.OfficialDocArchive>
  >('/oa/officialdoc-archive/page', { params });
}
