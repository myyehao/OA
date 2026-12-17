import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace PartyApi {
  /** 党组织 */
  export interface PartyOrg {
    id?: number;
    name: string;
    type: number;
    parentId?: number;
    parentName?: string;
    secretaryUserId?: number;
    secretaryUserName?: string;
    memberCount?: number;
    sort?: number;
    status: number;
    remark?: string;
    createTime?: string;
  }

  export interface PartyOrgPageReqVO extends PageParam {
    name?: string;
    type?: number;
    parentId?: number;
    secretaryUserId?: number;
    status?: number;
  }

  /** 党员档案 */
  export interface PartyMember {
    id?: number;
    name: string;
    userId?: number;
    userName?: string;
    orgId: number;
    orgName?: string;
    gender?: number;
    mobile?: string;
    partyPosition?: string;
    joinDate?: number | string;
    becomeFormalDate?: number | string;
    education?: string;
    status: number;
    remark?: string;
    createTime?: string;
  }

  export interface PartyMemberPageReqVO extends PageParam {
    name?: string;
    userId?: number;
    orgId?: number;
    gender?: number;
    mobile?: string;
    partyPosition?: string;
    status?: number;
  }

  /** 组织生活 */
  export interface PartyActivity {
    id?: number;
    title: string;
    type: number;
    orgId: number;
    orgName?: string;
    holderUserId?: number;
    holderUserName?: string;
    activityTime: number | string;
    place?: string;
    participantCount?: number;
    content?: string;
    status: number;
    createTime?: string;
  }

  export interface PartyActivityPageReqVO extends PageParam {
    title?: string;
    type?: number;
    orgId?: number;
    holderUserId?: number;
    status?: number;
    activityTime?: [string, string];
  }

  /** 党费缴纳 */
  export interface PartyDues {
    id?: number;
    memberId: number;
    memberName?: string;
    orgId: number;
    orgName?: string;
    payMonth: string;
    amount: number;
    payDate?: number | string;
    status: number;
    remark?: string;
    createTime?: string;
  }

  export interface PartyDuesPageReqVO extends PageParam {
    memberId?: number;
    orgId?: number;
    payMonth?: string;
    status?: number;
    payDate?: [string, string];
  }
}

export namespace MajorApi {
  /** 三重一大决策 */
  export interface MajorDecision {
    id?: number;
    title: string;
    category: number;
    content?: string;
    amount?: number;
    meetingDate?: number | string;
    meetingPlace?: string;
    hostUserId?: number;
    hostUserName?: string;
    participantCount?: number;
    decisionResult?: string;
    minutes?: string;
    status: number;
    createTime?: string;
  }

  export interface MajorDecisionPageReqVO extends PageParam {
    title?: string;
    category?: number;
    status?: number;
    hostUserId?: number;
    meetingDate?: [string, string];
  }
}

// ==================== 党组织 ====================

export function getPartyOrgPage(params: PartyApi.PartyOrgPageReqVO) {
  return requestClient.get<PageResult<PartyApi.PartyOrg>>(
    '/oa/party/partyorg/page',
    { params },
  );
}

export function getPartyOrgList() {
  return requestClient.get<PartyApi.PartyOrg[]>(
    '/oa/party/partyorg/simple-list',
  );
}

export function getPartyOrg(id: number) {
  return requestClient.get<PartyApi.PartyOrg>('/oa/party/partyorg/get', {
    params: { id },
  });
}

export function createPartyOrg(data: Partial<PartyApi.PartyOrg>) {
  return requestClient.post<number>('/oa/party/partyorg/create', data);
}

export function updatePartyOrg(data: Partial<PartyApi.PartyOrg>) {
  return requestClient.put<boolean>('/oa/party/partyorg/update', data);
}

export function deletePartyOrg(id: number) {
  return requestClient.delete<boolean>('/oa/party/partyorg/delete', {
    params: { id },
  });
}

// ==================== 党员档案 ====================

export function getPartyMemberPage(params: PartyApi.PartyMemberPageReqVO) {
  return requestClient.get<PageResult<PartyApi.PartyMember>>(
    '/oa/party/partymember/page',
    { params },
  );
}

export function getPartyMemberList() {
  return requestClient.get<PartyApi.PartyMember[]>(
    '/oa/party/partymember/simple-list',
  );
}

export function getPartyMember(id: number) {
  return requestClient.get<PartyApi.PartyMember>('/oa/party/partymember/get', {
    params: { id },
  });
}

export function createPartyMember(data: Partial<PartyApi.PartyMember>) {
  return requestClient.post<number>('/oa/party/partymember/create', data);
}

export function updatePartyMember(data: Partial<PartyApi.PartyMember>) {
  return requestClient.put<boolean>('/oa/party/partymember/update', data);
}

export function deletePartyMember(id: number) {
  return requestClient.delete<boolean>('/oa/party/partymember/delete', {
    params: { id },
  });
}

// ==================== 组织生活 ====================

export function getPartyActivityPage(params: PartyApi.PartyActivityPageReqVO) {
  return requestClient.get<PageResult<PartyApi.PartyActivity>>(
    '/oa/party/partyactivity/page',
    { params },
  );
}

export function getPartyActivity(id: number) {
  return requestClient.get<PartyApi.PartyActivity>(
    '/oa/party/partyactivity/get',
    { params: { id } },
  );
}

export function createPartyActivity(data: Partial<PartyApi.PartyActivity>) {
  return requestClient.post<number>('/oa/party/partyactivity/create', data);
}

export function updatePartyActivity(data: Partial<PartyApi.PartyActivity>) {
  return requestClient.put<boolean>('/oa/party/partyactivity/update', data);
}

export function deletePartyActivity(id: number) {
  return requestClient.delete<boolean>('/oa/party/partyactivity/delete', {
    params: { id },
  });
}

// ==================== 党费缴纳 ====================

export function getPartyDuesPage(params: PartyApi.PartyDuesPageReqVO) {
  return requestClient.get<PageResult<PartyApi.PartyDues>>(
    '/oa/party/partydues/page',
    { params },
  );
}

export function getPartyDues(id: number) {
  return requestClient.get<PartyApi.PartyDues>('/oa/party/partydues/get', {
    params: { id },
  });
}

export function createPartyDues(data: Partial<PartyApi.PartyDues>) {
  return requestClient.post<number>('/oa/party/partydues/create', data);
}

export function updatePartyDues(data: Partial<PartyApi.PartyDues>) {
  return requestClient.put<boolean>('/oa/party/partydues/update', data);
}

export function deletePartyDues(id: number) {
  return requestClient.delete<boolean>('/oa/party/partydues/delete', {
    params: { id },
  });
}

// ==================== 三重一大决策 ====================

export function getMajorDecisionPage(params: MajorApi.MajorDecisionPageReqVO) {
  return requestClient.get<PageResult<MajorApi.MajorDecision>>(
    '/oa/major-decision/page',
    { params },
  );
}

export function getMajorDecision(id: number) {
  return requestClient.get<MajorApi.MajorDecision>('/oa/major-decision/get', {
    params: { id },
  });
}

export function createMajorDecision(data: Partial<MajorApi.MajorDecision>) {
  return requestClient.post<number>('/oa/major-decision/create', data);
}

export function updateMajorDecision(data: Partial<MajorApi.MajorDecision>) {
  return requestClient.put<boolean>('/oa/major-decision/update', data);
}

export function deleteMajorDecision(id: number) {
  return requestClient.delete<boolean>('/oa/major-decision/delete', {
    params: { id },
  });
}
