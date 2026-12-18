import type { RouteRecordRaw } from 'vue-router';

import { MODULES } from '#/views/oa/portal/data/modules';

/**
 * 门户系统：在管理后台的办公协同基础上，另加一套独立的门户页面体系。
 * - 独立布局（PortalLayout，门户自己的蓝色顶栏），不套后台 BasicLayout；
 * - 路由挂在 /portal 下，登录态、权限、requestClient、OA 接口全部复用管理后台；
 * - 模块页由 views/oa/portal/data/modules.ts 配置驱动，不是页面跳转。
 */
const PortalLayout = () => import('#/views/oa/portal/layout.vue');

const moduleChildren: RouteRecordRaw[] = MODULES.map((module) => ({
  component: module.key === 'mail'
    ? () => import('#/views/oa/portal/views/PortalMail.vue')
    : () => import('#/views/oa/portal/views/ModulePage.vue'),
  meta: {
    hideInMenu: true,
    title: module.title,
  },
  name: `PortalModule_${module.key}`,
  path: module.key,
  ...(module.key === 'mail' ? {} : { props: { moduleKey: module.key } }),
}));

const routes: RouteRecordRaw[] = [
  {
    path: '/portal',
    name: 'Portal',
    component: PortalLayout,
    redirect: '/portal/home',
    meta: {
      hideChildrenInMenu: true,
      hideInBreadcrumb: true,
      icon: 'ant-design:home-outlined',
      noBasicLayout: true,
      order: 0,
      title: '门户',
    },
    children: [
      {
        path: 'home',
        name: 'PortalHome',
        component: () => import('#/views/oa/portal/views/PortalHome.vue'),
        meta: { hideInMenu: true, title: '门户首页' },
      },
      ...moduleChildren,
      {
        path: 'apps',
        name: 'PortalApps',
        component: () => import('#/views/oa/portal/views/Apps.vue'),
        meta: { hideInMenu: true, title: '全部应用' },
      },
      {
        path: 'profile',
        name: 'PortalProfile',
        component: () => import('#/views/oa/portal/views/Profile.vue'),
        meta: { hideInMenu: true, title: '个人中心' },
      },
    ],
  },
];

export default routes;
