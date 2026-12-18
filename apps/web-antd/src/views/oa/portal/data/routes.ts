/**
 * 门户体系内部路由表（挂在管理后台的 /portal 下，独立布局、独立页面，但共用后台的登录态与 OA 接口）。
 */
export const PORTAL_ROUTES = {
  home: '/portal/home',
  doc: '/portal/doc',
  approval: '/portal/approval',
  notice: '/portal/notice',
  mail: '/portal/mail',
  meeting: '/portal/meeting',
  exchange: '/portal/exchange',
  supervise: '/portal/supervise',
  project: '/portal/project',
  apps: '/portal/apps',
  profile: '/portal/profile',
} as const;

export type PortalRoute = (typeof PORTAL_ROUTES)[keyof typeof PORTAL_ROUTES];