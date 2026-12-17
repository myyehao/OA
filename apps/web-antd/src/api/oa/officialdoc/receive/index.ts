import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace OaOfficialDocReceiveApi {
  /** OA 公文收文 */
  export interface OfficialDocReceive {
    id?: number; // 编号
    sendId?: number; // 来源发文编号
    sendDeptName?: string; // 发文部门
    issueTime?: string; // 发文日期
    signerName?: string; // 签发人
    disclosureType?: number; // 公开类别
    receiveType?: number; // 收文类型
    receiveTime?: string; // 收文时间
    receiveDeptId?: number; // 收文部门编号
    handlerUserId?: number; // 主办人用户编号
    instruction?: string; // 领导批示
    result?: string; // 办理结果
    deadlineTime?: string; // 办理期限
    summary?: string; // 内容摘要
    remark?: string; // 备注
    fileUrls?: string[]; // 附件地址列表
    no?: string; // 单据编号
    title?: string; // 公文标题
    documentNo?: string; // 来文字号
    secrecyLevel?: number; // 密级
    urgencyLevel?: number; // 紧急程度
    formalFileUrl?: string; // 正式公文地址
    receiveDeptName?: string; // 收文部门
    handlerName?: string; // 主办人
    status?: number; // 审批状态
    handleStatus?: number; // 办理状态
    processInstanceId?: string; // 流程实例编号
    readStatus?: number; // 阅办签收状态（0未签收 1已签收）
    readUserId?: number; // 阅办签收人编号
    readTime?: string; // 阅办签收时间
    archiveStatus?: number; // 归档状态（0未归档 1已归档）
    archiveTime?: string; // 归档时间
    archiveUserId?: number; // 归档人编号
    superviseStatus?: number; // 督办状态（0正常 1已催办 2已超期）
    superviseCount?: number; // 催办次数
    lastSuperviseTime?: string; // 最近催办时间
    creator?: string; // 创建人编号
    createTime?: string; // 创建时间
  }
}

/** 查询公文收文分页 */
export function getOfficialDocReceivePage(params: PageParam) {
  return requestClient.get<
    PageResult<OaOfficialDocReceiveApi.OfficialDocReceive>
  >('/oa/officialdoc-receive/page', { params });
}

/** 查询公文收文 */
export function getOfficialDocReceive(id: number) {
  return requestClient.get<OaOfficialDocReceiveApi.OfficialDocReceive>(
    '/oa/officialdoc-receive/get',
    { params: { id } },
  );
}

/** 新增公文收文 */
export function createOfficialDocReceive(
  data: Partial<OaOfficialDocReceiveApi.OfficialDocReceive>,
) {
  return requestClient.post<number>('/oa/officialdoc-receive/create', data);
}

/** 修改公文收文 */
export function updateOfficialDocReceive(
  data: Partial<OaOfficialDocReceiveApi.OfficialDocReceive>,
) {
  return requestClient.put<boolean>('/oa/officialdoc-receive/update', data);
}

/** 删除公文收文 */
export function deleteOfficialDocReceive(id: number) {
  return requestClient.delete<boolean>('/oa/officialdoc-receive/delete', {
    params: { id },
  });
}

/** 提交公文收文 */
export function submitOfficialDocReceive(id: number) {
  return requestClient.post<boolean>('/oa/officialdoc-receive/submit', null, {
    params: { id },
  });
}

/** 撤销公文收文 */
export function cancelOfficialDocReceive(id: number) {
  return requestClient.put<boolean>('/oa/officialdoc-receive/cancel', null, {
    params: { id },
  });
}

/** 签收公文收文 */
export function claimOfficialDocReceive(id: number) {
  return requestClient.put<boolean>('/oa/officialdoc-receive/claim', null, {
    params: { id },
  });
}
