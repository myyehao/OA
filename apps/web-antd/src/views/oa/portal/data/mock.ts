/** 门户原型数据：与设计稿中的模拟数据一致 */
import { PORTAL_ROUTES } from './routes';

export interface NavItem {
  label: string;
  icon: string;
  /** 门户内部路由 */
  href: string;
  active?: boolean;
}

export const homeNav: NavItem[] = [
  { label: '门户', icon: 'tabler-home-outline', href: PORTAL_ROUTES.home, active: true },
  { label: '公文管理', icon: 'tabler-file-outline', href: PORTAL_ROUTES.doc },
  { label: '事务审批', icon: 'tabler-clipboard-outline', href: PORTAL_ROUTES.approval },
  { label: '通知管理', icon: 'tabler-bell-outline', href: PORTAL_ROUTES.notice },
  { label: '安全邮件', icon: 'tabler-shield-check-outline', href: PORTAL_ROUTES.mail },
  { label: '会议管理', icon: 'tabler-message-outline', href: PORTAL_ROUTES.meeting },
  { label: '公文交换', icon: 'tabler-switch-horizontal-outline', href: PORTAL_ROUTES.exchange },
  { label: '督查督办', icon: 'tabler-check-outline', href: PORTAL_ROUTES.supervise },
  { label: '项目督查', icon: 'tabler-briefcase-outline', href: PORTAL_ROUTES.project },
  { label: '更多', icon: 'tabler-layout-grid-outline', href: PORTAL_ROUTES.apps },
];

export const profileNav: NavItem[] = homeNav
  .filter((item) =>
    ['门户', '公文管理', '事务审批', '通知管理', '安全邮件', '会议管理', '更多'].includes(
      item.label,
    ),
  )
  .map((item) => ({ ...item, active: false }));

export interface DocRow {
  title: string;
  owner: string;
  date: string;
  step: string;
  pill?: string;
  /** 点击后进入现有办公系统的真实页面 */
  path?: string;
}

export const docs: Record<'todo' | 'reading' | 'mine', DocRow[]> = {
  todo: [
    { title: '【公文管理】测试已被黄冈国有资本投资运营集团有限公司/综合部杨…', owner: '杨英杰', date: '2026-10-19', step: '发起人', path: PORTAL_ROUTES.approval + '?tab=todo' },
    { title: '【事务审批】万户管理员 的111 黄冈国投备案审批表已被黄冈国有资…', owner: '杨英杰', date: '2026-10-19', step: '拟办意见', path: PORTAL_ROUTES.approval + '?tab=todo' },
    { title: '【公文管理】1111已被黄冈国有资本投资运营集团有限公司/综合部杨…', owner: '杨英杰', date: '2026-10-19', step: '发起人', path: PORTAL_ROUTES.approval + '?tab=todo' },
    { title: '【公文管理】业务管理员 的测试', owner: '业务…', date: '2026-10-12', step: '部门会签意见', path: PORTAL_ROUTES.approval + '?tab=todo' },
    { title: '【公文管理】业务管理员 的1行政收文_（内部测试）', owner: '业务…', date: '2026-05-27', step: '综合部负责人', path: PORTAL_ROUTES.approval + '?tab=todo' },
    { title: '【督查督办】待反馈：待反馈需要您办理', owner: '业务…', date: '2026-05-08', step: '待反馈', pill: 'warn', path: PORTAL_ROUTES.supervise },
  ],
  reading: [
    { title: '【公文管理】关于 2026 年第四季度经营分析会有关事项的通知', owner: '杨英杰', date: '2026-10-18', step: '待阅', pill: 'blue', path: PORTAL_ROUTES.approval + '?tab=copy' },
    { title: '【通知管理】关于做好冬季安全生产检查工作的通知', owner: '综合部', date: '2026-10-16', step: '待阅', pill: 'blue', path: PORTAL_ROUTES.notice + '?tab=received' },
    { title: '【公文交换】市城乡产业供应链公司来文（黄冈国投办〔2026〕42 号）', owner: '杨英杰', date: '2026-10-15', step: '待阅', pill: 'blue', path: PORTAL_ROUTES.doc + '?tab=receive' },
    { title: '【会议管理】数字化平台建设项目周例会纪要', owner: '业务…', date: '2026-10-12', step: '已阅', path: PORTAL_ROUTES.meeting + '?tab=schedule' },
    { title: '【公文管理】1111已被黄冈国有资本投资运营集团有限公司/综合部杨…', owner: '杨英杰', date: '2026-10-09', step: '已阅', path: PORTAL_ROUTES.approval + '?tab=copy' },
    { title: '【督查督办】关于督办事项办理进度的情况通报', owner: '业务…', date: '2026-09-28', step: '已阅', path: PORTAL_ROUTES.supervise },
  ],
  mine: [
    { title: '【公文管理】业务管理员 的1行政收文_（内部测试）', owner: '业务…', date: '2026-05-27', step: '办理中', pill: 'blue', path: PORTAL_ROUTES.doc + '?tab=receive' },
    { title: '【公文管理】业务管理员 的测试', owner: '业务…', date: '2026-10-12', step: '办理中', pill: 'blue', path: PORTAL_ROUTES.approval + '?tab=done' },
    { title: '【事务审批】出差申请（武汉，2026-09-14 至 09-16）', owner: '业务…', date: '2026-09-12', step: '已办结', path: PORTAL_ROUTES.approval + '?tab=done' },
    { title: '【发文流程】1行政发文_内部（黄冈国投发〔2026〕18 号）', owner: '业务…', date: '2026-08-30', step: '已办结', path: PORTAL_ROUTES.doc + '?tab=send' },
    { title: '【收文流程】部室意见（关于办公用房调整方案）', owner: '业务…', date: '2026-07-21', step: '已办结', path: PORTAL_ROUTES.doc + '?tab=receive' },
    { title: '【收文流程】领导批示（关于数字化平台预算的批复）', owner: '业务…', date: '2026-06-05', step: '已归档', path: PORTAL_ROUTES.doc + '?tab=receive' },
  ],
};

export interface FlowItem {
  name: string;
  category: string;
  color: 'y' | 'g' | 'r' | 'b';
  /** 发起流程页 */
  path?: string;
}

export const flows: FlowItem[] = [
  { name: '黄冈国投信息上…', category: '黄冈国投', color: 'y' },
  { name: '数字化平台会议…', category: '数字化平台', color: 'g' },
  { name: '数字化平台出差…', category: '数字化平台', color: 'r' },
  { name: '工会福利发放事…', category: '数字化平台', color: 'b' },
  { name: '1行政发文_内部…', category: '发文流程', color: 'y' },
  { name: '1行政收文_（内…', category: '收文流程', color: 'g' },
  { name: '领导批示', category: '收文流程', color: 'r' },
  { name: '部室意见', category: '收文流程', color: 'b' },
  { name: '请示报告', category: '发文流程', color: 'y' },
];

export interface LogRow {
  loginName: string;
  name: string;
  ip: string;
  time: string;
  type: string;
  result: string;
}

export const logs: LogRow[] = [
  { loginName: 'whsys', name: '业务管理员', ip: '111.47.93.199', time: '2026-12-17 15:29:14', type: '进入后台', result: '登录成功' },
  { loginName: 'whsys', name: '业务管理员', ip: '111.47.93.199', time: '2026-12-17 15:24:44', type: '前台登录', result: '登录成功' },
  { loginName: 'whsys', name: '业务管理员', ip: '111.47.93.199', time: '2026-12-17 15:23:14', type: '进入后台', result: '登录成功' },
  { loginName: '18907252789', name: '雷曦', ip: '111.47.94.38', time: '2026-12-17 15:22:58', type: '前台登录', result: '登录成功' },
  { loginName: '15971393888', name: '杨英杰', ip: '223.104.122.225', time: '2026-12-17 15:22:55', type: 'evoPortal H5登录', result: '登录成功' },
  { loginName: '15971393888', name: '杨英杰', ip: '10.110.248.67', time: '2026-12-17 15:22:54', type: '其它登录', result: '登录成功' },
  { loginName: 'whsys', name: '业务管理员', ip: '111.47.93.199', time: '2026-12-17 15:21:53', type: '前台登录', result: '登录成功' },
  { loginName: 'whsys', name: '业务管理员', ip: '111.47.93.199', time: '2026-12-17 15:20:23', type: '前台登录', result: '登录成功' },
  { loginName: 'whsys', name: '业务管理员', ip: '111.47.93.199', time: '2026-12-17 15:20:10', type: '前台登录', result: '您输入的登录名或密码错误！' },
  { loginName: '13871981151', name: '桂亮华', ip: '111.47.92.97', time: '2026-12-17 15:10:57', type: '前台登录', result: '登录成功' },
];
