import type { PageParam, PageResult } from '@vben/request';
import { requestClient } from '#/api/request';

export namespace PartyApi {
  export interface PartyOrg {
    id?: number;
    name?: any;
    type?: any;
    parentId?: any;
    secretaryUserId?: any;
    memberCount?: any;
    sort?: any;
    status?: any;
    remark?: any;
    createTime?: string;
  }
  export interface PartyMember {
    id?: number;
    name?: any;
    userId?: any;
    orgId?: any;
    gender?: any;
    mobile?: any;
    partyPosition?: any;
    joinDate?: any;
    becomeFormalDate?: any;
    education?: any;
    status?: any;
    remark?: any;
    createTime?: string;
  }
  export interface PartyActivity {
    id?: number;
    title?: any;
    type?: any;
    orgId?: any;
    holderUserId?: any;
    activityTime?: any;
    place?: any;
    participantCount?: any;
    content?: any;
    status?: any;
    createTime?: string;
  }
  export interface PartyDues {
    id?: number;
    memberId?: any;
    orgId?: any;
    payMonth?: any;
    amount?: any;
    payDate?: any;
    status?: any;
    remark?: any;
    createTime?: string;
  }
}

export function getPartyOrgPage(params: PageParam) {
  return requestClient.get<PageResult<PartyApi.PartyOrg>>('/oa/party/partyorg/page', { params });
}
export function getPartyOrg(id: number) {
  return requestClient.get<PartyApi.PartyOrg>('/oa/party/partyorg/get', { params: { id } });
}
export function createPartyOrg(data: Partial<PartyApi.PartyOrg>) {
  return requestClient.post<number>('/oa/party/partyorg/create', data);
}
export function updatePartyOrg(data: Partial<PartyApi.PartyOrg>) {
  return requestClient.put<boolean>('/oa/party/partyorg/update', data);
}
export function deletePartyOrg(id: number) {
  return requestClient.delete<boolean>('/oa/party/partyorg/delete', { params: { id } });
}

export function getPartyMemberPage(params: PageParam) {
  return requestClient.get<PageResult<PartyApi.PartyMember>>('/oa/party/partymember/page', { params });
}
export function getPartyMember(id: number) {
  return requestClient.get<PartyApi.PartyMember>('/oa/party/partymember/get', { params: { id } });
}
export function createPartyMember(data: Partial<PartyApi.PartyMember>) {
  return requestClient.post<number>('/oa/party/partymember/create', data);
}
export function updatePartyMember(data: Partial<PartyApi.PartyMember>) {
  return requestClient.put<boolean>('/oa/party/partymember/update', data);
}
export function deletePartyMember(id: number) {
  return requestClient.delete<boolean>('/oa/party/partymember/delete', { params: { id } });
}

export function getPartyActivityPage(params: PageParam) {
  return requestClient.get<PageResult<PartyApi.PartyActivity>>('/oa/party/partyactivity/page', { params });
}
export function getPartyActivity(id: number) {
  return requestClient.get<PartyApi.PartyActivity>('/oa/party/partyactivity/get', { params: { id } });
}
export function createPartyActivity(data: Partial<PartyApi.PartyActivity>) {
  return requestClient.post<number>('/oa/party/partyactivity/create', data);
}
export function updatePartyActivity(data: Partial<PartyApi.PartyActivity>) {
  return requestClient.put<boolean>('/oa/party/partyactivity/update', data);
}
export function deletePartyActivity(id: number) {
  return requestClient.delete<boolean>('/oa/party/partyactivity/delete', { params: { id } });
}

export function getPartyDuesPage(params: PageParam) {
  return requestClient.get<PageResult<PartyApi.PartyDues>>('/oa/party/partydues/page', { params });
}
export function getPartyDues(id: number) {
  return requestClient.get<PartyApi.PartyDues>('/oa/party/partydues/get', { params: { id } });
}
export function createPartyDues(data: Partial<PartyApi.PartyDues>) {
  return requestClient.post<number>('/oa/party/partydues/create', data);
}
export function updatePartyDues(data: Partial<PartyApi.PartyDues>) {
  return requestClient.put<boolean>('/oa/party/partydues/update', data);
}
export function deletePartyDues(id: number) {
  return requestClient.delete<boolean>('/oa/party/partydues/delete', { params: { id } });
}

export namespace MajorApi {
  export interface MajorDecision {
    id?: number; title?: string; category?: number; content?: string; amount?: number;
    meetingDate?: string; meetingPlace?: string; hostUserId?: number; participantCount?: number;
    decisionResult?: string; minutes?: string; status?: number; createTime?: string;
  }
}
export function getMajorDecisionPage(params: PageParam) {
  return requestClient.get<PageResult<MajorApi.MajorDecision>>('/oa/major-decision/page', { params });
}
export function getMajorDecision(id: number) {
  return requestClient.get<MajorApi.MajorDecision>('/oa/major-decision/get', { params: { id } });
}
export function createMajorDecision(data: Partial<MajorApi.MajorDecision>) {
  return requestClient.post<number>('/oa/major-decision/create', data);
}
export function updateMajorDecision(data: Partial<MajorApi.MajorDecision>) {
  return requestClient.put<boolean>('/oa/major-decision/update', data);
}
export function deleteMajorDecision(id: number) {
  return requestClient.delete<boolean>('/oa/major-decision/delete', { params: { id } });
}
