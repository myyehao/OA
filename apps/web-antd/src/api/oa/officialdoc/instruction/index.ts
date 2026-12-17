import type { PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace OaOfficialDocInstructionApi {
  /** OA 公文领导批示 */
  export interface OfficialDocInstruction {
    id?: number; // 编号
    receiveId?: number; // 公文收文编号
    sendId?: number; // 关联发文编号
    instruction?: string; // 批示内容
    instructionUserId?: number; // 批示人用户编号
    instructionUserName?: string; // 批示人姓名
    instructionDeptId?: number; // 批示人部门编号
    instructionTime?: string; // 批示时间
    way?: number; // 批示方式（0流程中批示 1独立批阅 2退回补充）
    processInstanceId?: string; // 关联 BPM 流程实例编号
    secrecyLevel?: number; // 密级快照
  }

  /** 新增领导批示 */
  export interface OfficialDocInstructionSave {
    receiveId: number; // 公文收文编号
    instruction: string; // 批示内容
    way?: number; // 批示方式（0流程中批示 1独立批阅 2退回补充）
    processInstanceId?: string; // 关联 BPM 流程实例编号
  }
}

/** 领导批阅公文 */
export function createInstruction(
  data: OaOfficialDocInstructionApi.OfficialDocInstructionSave,
) {
  return requestClient.post<number>(
    '/oa/officialdoc-instruction/create',
    data,
  );
}

/** 获得公文批示链 */
export function getInstructionList(receiveId: number) {
  return requestClient.get<
    OaOfficialDocInstructionApi.OfficialDocInstruction[]
  >('/oa/officialdoc-instruction/list', { params: { receiveId } });
}

/** 获得领导批示分页 */
export function getInstructionPage(params: Record<string, any>) {
  return requestClient.get<
    PageResult<OaOfficialDocInstructionApi.OfficialDocInstruction>
  >('/oa/officialdoc-instruction/page', { params });
}

/** 删除公文批示链 */
export function deleteInstructionList(receiveId: number) {
  return requestClient.delete<boolean>(
    '/oa/officialdoc-instruction/delete-by-receive',
    { params: { receiveId } },
  );
}
