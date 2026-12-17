<script lang="ts" setup>
import type {
  WorkbenchProjectItem,
  WorkbenchQuickNavItem,
  WorkbenchTodoItem,
  WorkbenchTrendItem,
} from '@vben/common-ui';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  AnalysisChartCard,
  WorkbenchHeader,
  WorkbenchProject,
  WorkbenchQuickNav,
  WorkbenchTodo,
  WorkbenchTrends,
} from '@vben/common-ui';
import { preferences } from '@vben/preferences';
import { useUserStore } from '@vben/stores';
import { openWindow } from '@vben/utils';

import AnalyticsVisitsSource from '../analytics/analytics-visits-source.vue';

const userStore = useUserStore();

// 业务模块工作台入口（url 为内部路由，navTo 会自动跳转）
const projectItems: WorkbenchProjectItem[] = [
  {
    color: '#2457F5',
    content: '日程、任务、汇报、通讯录与行政办公',
    date: '常用模块',
    group: '协同办公',
    icon: 'lucide:briefcase-business',
    title: '办公协同',
    url: '/oa',
  },
  {
    color: '#0F8F8E',
    content: '项目、迭代、工作项与知识库管理',
    date: '常用模块',
    group: '项目管理',
    icon: 'lucide:kanban-square',
    title: '项目管理',
    url: '/pms',
  },
  {
    color: '#7c3aed',
    content: '员工档案、考勤、薪资与招聘管理',
    date: '常用模块',
    group: '人力资源',
    icon: 'lucide:users-round',
    title: '人力资源',
    url: '/hrm',
  },
  {
    color: '#e18525',
    content: '账套、凭证、账簿、报表与期末结账',
    date: '常用模块',
    group: '财务管理',
    icon: 'lucide:calculator',
    title: '财务管理',
    url: '/fms',
  },
  {
    color: '#3fb27f',
    content: '采购、销售、库存与供应商管理',
    date: '业务模块',
    group: '企业资源',
    icon: 'simple-icons:erpnext',
    title: '企业资源',
    url: '/erp',
  },
  {
    color: '#4daf1bc9',
    content: '客户、商机、合同与回款管理',
    date: '业务模块',
    group: '客户管理',
    icon: 'simple-icons:civicrm',
    title: '客户管理',
    url: '/crm',
  },
];

// 快捷导航：当前启用的核心业务模块
const quickNavItems: WorkbenchQuickNavItem[] = [
  {
    color: '#2457F5',
    icon: 'lucide:briefcase-business',
    title: '办公协同',
    url: '/oa',
  },
  {
    color: '#0F8F8E',
    icon: 'lucide:kanban-square',
    title: '项目管理',
    url: '/pms',
  },
  {
    color: '#7c3aed',
    icon: 'lucide:users-round',
    title: '人力资源',
    url: '/hrm',
  },
  {
    color: '#e18525',
    icon: 'lucide:calculator',
    title: '财务管理',
    url: '/fms',
  },
  {
    color: '#3fb27f',
    icon: 'lucide:workflow',
    title: '工作流程',
    url: '/bpm',
  },
  {
    color: '#1a73e8',
    icon: 'lucide:message-square',
    title: '即时通讯',
    url: '/im',
  },
  {
    color: '#ff6b6b',
    icon: 'lucide:shopping-bag',
    title: '商城管理',
    url: '/mall',
  },
  {
    color: '#6DB33F',
    icon: 'lucide:boxes',
    title: '仓储管理',
    url: '/wms',
  },
  {
    color: '#0591c9',
    icon: 'lucide:factory',
    title: '生产制造',
    url: '/mes',
  },
  {
    color: '#8b5cf6',
    icon: 'tabler:ai',
    title: '智能助手',
    url: '/ai1',
  },
  {
    color: '#ec4899',
    icon: 'lucide:megaphone',
    title: '公众号',
    url: '/mp',
  },
  {
    color: '#64748b',
    icon: 'lucide:settings-2',
    title: '系统管理',
    url: '/system',
  },
];

const todoItems = ref<WorkbenchTodoItem[]>([
  {
    completed: false,
    content: `审批「费用报销」申请，金额 ¥2,480.00`,
    date: '今天 09:30:00',
    title: '待办审批',
  },
  {
    completed: false,
    content: `项目「综合办公系统」迭代二需更新任务进度`,
    date: '今天 10:15:00',
    title: '项目任务',
  },
  {
    completed: false,
    content: `查看本月考勤异常记录（3 条）`,
    date: '今天 14:00:00',
    title: '考勤确认',
  },
  {
    completed: false,
    content: `财务「9 月凭证」待审核，共 12 张`,
    date: '明天 09:00:00',
    title: '财务审核',
  },
]);
const trendItems: WorkbenchTrendItem[] = [
  {
    avatar: 'svg:avatar-1',
    content: `在 <a>项目管理</a> 完成了工作项 <a>需求评审</a>`,
    date: '刚刚',
    title: '李然',
  },
  {
    avatar: 'svg:avatar-2',
    content: `提交了 <a>费用报销</a> 审批`,
    date: '1个小时前',
    title: '王敏',
  },
  {
    avatar: 'svg:avatar-3',
    content: `在 <a>办公协同</a> 发布了通知 <a>国庆放假安排</a>`,
    date: '1天前',
    title: '张伟',
  },
  {
    avatar: 'svg:avatar-4',
    content: `更新了 <a>综合办公系统</a> 项目进度`,
    date: '2天前',
    title: '陈静',
  },
  {
    avatar: 'svg:avatar-1',
    content: `回复了 <a>请假申请</a>：已批准`,
    date: '3天前',
    title: '刘洋',
  },
  {
    avatar: 'svg:avatar-2',
    content: `在 <a>财务管理</a> 完成了 <a>凭证审核</a>`,
    date: '1周前',
    title: '赵磊',
  },
];

const router = useRouter();

// 这是一个示例方法，实际项目中需要根据实际情况进行调整
// This is a sample method, adjust according to the actual project requirements
function navTo(nav: WorkbenchProjectItem | WorkbenchQuickNavItem) {
  if (nav.url?.startsWith('http')) {
    openWindow(nav.url);
    return;
  }
  if (nav.url?.startsWith('/')) {
    router.push(nav.url).catch((error) => {
      console.error('Navigation failed:', error);
    });
  } else {
    console.warn(`Unknown URL for navigation item: ${nav.title} -> ${nav.url}`);
  }
}
</script>

<template>
  <div class="p-5">
    <WorkbenchHeader
      :avatar="userStore.userInfo?.avatar || preferences.app.defaultAvatar"
    >
      <template #title>
        早安, {{ userStore.userInfo?.nickname }}, 开始您一天的工作吧！
      </template>
      <template #description> 今日晴，20℃ - 32℃！ </template>
    </WorkbenchHeader>

    <div class="mt-5 grid gap-5 lg:grid-cols-5">
      <div class="min-w-0 lg:col-span-3">
        <WorkbenchProject :items="projectItems" title="项目" @click="navTo" />
        <WorkbenchTrends :items="trendItems" class="mt-5" title="最新动态" />
      </div>
      <div class="min-w-0 lg:col-span-2">
        <WorkbenchQuickNav
          :items="quickNavItems"
          title="快捷导航"
          @click="navTo"
        />
        <WorkbenchTodo :items="todoItems" class="mt-5" title="待办事项" />
        <AnalysisChartCard class="mt-5" title="访问来源">
          <AnalyticsVisitsSource />
        </AnalysisChartCard>
      </div>
    </div>
  </div>
</template>
