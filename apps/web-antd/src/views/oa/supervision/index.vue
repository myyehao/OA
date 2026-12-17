<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaTaskApi } from '#/api/oa/task';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getPublishedTaskPage } from '#/api/oa/task';
import { OA_TASK_STATUS } from '#/views/oa/utils/constants';

defineOptions({ name: 'OaSupervision' });

/** 预警级别：0 正常 / 1 临期(7天内) / 2 逾期 */
type WarningLevel = 0 | 1 | 2;

const now = ref(dayjs());

/** 获取任务预警级别 */
function getWarningLevel(task: OaTaskApi.Task): WarningLevel {
  if (!task.endTime || task.status === OA_TASK_STATUS.COMPLETED || task.canceled) {
    return 0;
  }
  const end = dayjs(task.endTime);
  if (end.isBefore(now.value)) {
    return 2;
  }
  if (end.diff(now.value, 'day') <= 7) {
    return 1;
  }
  return 0;
}

/** 剩余/逾期天数文案 */
function getDeadlineText(task: OaTaskApi.Task): string {
  if (!task.endTime) {
    return '—';
  }
  const end = dayjs(task.endTime);
  const days = end.diff(now.value, 'day');
  if (days < 0) {
    return `逾期 ${Math.abs(days)} 天`;
  }
  if (days === 0) {
    return '今日到期';
  }
  return `剩余 ${days} 天`;
}

function getWarningTag(level: WarningLevel) {
  if (level === 2) {
    return { color: 'error', text: '已逾期' };
  }
  if (level === 1) {
    return { color: 'warning', text: '临期' };
  }
  return { color: 'success', text: '正常' };
}

const statusText: Record<number, string> = {
  [OA_TASK_STATUS.NEW]: '新任务',
  [OA_TASK_STATUS.RECEIVED]: '已接收',
  [OA_TASK_STATUS.IN_PROGRESS]: '进行中',
  [OA_TASK_STATUS.SUBMITTED]: '已提交',
  [OA_TASK_STATUS.COMPLETED]: '已完成',
};

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: [
      { field: 'title', title: '督办事项', minWidth: 200, showOverflow: 'tooltip' },
      {
        field: 'warning',
        title: '预警',
        width: 100,
        formatter: ({ row }: any) => getWarningTag(getWarningLevel(row)).text,
      },
      {
        field: 'status',
        title: '进度',
        width: 100,
        formatter: ({ row }: any) => statusText[row.status] ?? '—',
      },
      {
        field: 'publisherUserName',
        title: '督办人',
        width: 120,
      },
      {
        field: 'endTime',
        title: '办结时限',
        width: 170,
        formatter: ({ cellValue }: any) =>
          cellValue ? dayjs(cellValue).format('YYYY-MM-DD HH:mm') : '—',
      },
      {
        field: 'deadline',
        title: '时限状态',
        width: 120,
        formatter: ({ row }: any) => getDeadlineText(row),
      },
      {
        field: 'description',
        title: '督办要求',
        minWidth: 220,
        showOverflow: 'tooltip',
      },
    ],
    height: 'auto',
    pagerConfig: { enabled: true },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true },
    rowClassName: ({ row }: any) => {
      const level = getWarningLevel(row);
      return level === 2 ? 'row-overdue' : level === 1 ? 'row-warning' : '';
    },
    proxyConfig: {
      ajax: {
        query: async ({ page }) =>
          await getPublishedTaskPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
          }),
      },
    },
  } as VxeTableGridOptions<OaTaskApi.Task>,
});

/** 统计概览：拉全量已发布任务统计（用于顶部指示器） */
const overview = ref({ overdue: 0, warning: 0, normal: 0, completed: 0 });
async function loadOverview() {
  const res = await getPublishedTaskPage({ pageNo: 1, pageSize: 200 });
  const list = res.list ?? [];
  overview.value = {
    overdue: list.filter((t) => getWarningLevel(t) === 2).length,
    warning: list.filter((t) => getWarningLevel(t) === 1).length,
    normal: list.filter((t) => getWarningLevel(t) === 0 && t.status !== OA_TASK_STATUS.COMPLETED).length,
    completed: list.filter((t) => t.status === OA_TASK_STATUS.COMPLETED).length,
  };
}
loadOverview();
</script>

<template>
  <Page auto-content-height>
    <div class="p-5">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h2 class="text-lg font-semibold text-foreground">督办督查</h2>
          <p class="mt-1 text-sm text-muted-foreground">
            跟踪督办事项办理时限，逾期与临期事项自动预警
          </p>
        </div>
      </div>

      <div class="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">已逾期</div>
          <div class="mt-2 text-2xl font-semibold text-destructive">{{ overview.overdue }}</div>
        </div>
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">临期(7天内)</div>
          <div class="mt-2 text-2xl font-semibold text-warning">{{ overview.warning }}</div>
        </div>
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">正常办理中</div>
          <div class="mt-2 text-2xl font-semibold text-primary">{{ overview.normal }}</div>
        </div>
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">已办结</div>
          <div class="mt-2 text-2xl font-semibold text-success">{{ overview.completed }}</div>
        </div>
      </div>

      <div class="rounded-lg border bg-card p-2 shadow-card">
        <Grid />
      </div>
    </div>
  </Page>
</template>

<style scoped>
:deep(.row-overdue) {
  background-color: hsl(var(--destructive) / 0.06);
}
:deep(.row-warning) {
  background-color: hsl(var(--warning) / 0.06);
}
</style>
