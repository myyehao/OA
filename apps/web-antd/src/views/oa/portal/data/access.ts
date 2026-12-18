/** 与各分页接口的后端权限要求保持一致；null 表示仅要求登录。 */
const PAGE_PERMISSIONS: Record<string, null | string> = {
  '/bpm/task/todo-page': 'bpm:task:query',
  '/bpm/task/done-page': 'bpm:task:query',
  '/bpm/process-instance/copy/page': 'bpm:process-instance-cc:query',
  '/bpm/process-instance/my-page': 'bpm:process-instance:query',
  '/oa/announcement/received-page': 'oa:announcement:query',
  '/system/notice/page': 'system:notice:query',
  '/system/notify-message/my-page': null,
  '/oa/mail-message/page': 'oa:mail-account:query',
  '/oa/meeting-room-booking/page': 'oa:meeting-room-booking:query',
  '/oa/meeting-room/page': 'oa:meeting-room:query',
  '/oa/schedule/my-page': 'oa:schedule:query',
  '/oa/schedule/received-page': 'oa:schedule:query',
  '/oa/officialdoc-send/page': 'oa:officialdoc-send:query',
  '/oa/officialdoc-receive/page': 'oa:officialdoc-receive:query',
  '/oa/officialdoc-archive/page': 'oa:officialdoc-archive:query',
  '/oa/officialdoc-instruction/page': 'oa:officialdoc-instruction:query',
  '/oa/officialdoc-supervise/overdue-page': 'oa:officialdoc-supervise:query',
  '/pms/pm/project/page': 'pms:pm:project:query',
};

export function canReadPage(endpoint: string, hasAccess: (codes: string[]) => boolean): boolean {
  if (!Object.prototype.hasOwnProperty.call(PAGE_PERMISSIONS, endpoint)) return false;
  const permission = PAGE_PERMISSIONS[endpoint];
  return !permission || hasAccess([permission]);
}
