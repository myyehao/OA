<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaTaskApi } from '#/api/oa/task';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { Tag } from 'ant-design-vue';
import dayjs from 'dayjs';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getPublishedTaskPage } from '#/api/oa/task';
import { OA_TASK_STATUS } from '#/views/oa/utils/constants';

import Detail from '../task/list/modules/detail.vue';
import { useGridColumns, useGridFormSchema } from './data';

defineOptions({ name: 'OaSupervision' });

/** 预警级别：0 正常 / 1 临期(7天内) / 2 逾期 */
type WarningLevel = 0 | 1 | 2;

const now = ref(dayjs());

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
});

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
    return { color: 'red', text: '已逾期' };
  }
  if (level === 1) {
    return { color: 'orange', text: '临期' };
  }
  return { color: 'green', text: '正常' };
}

/** 是否已超期 */
function isOverdue(task: OaTaskApi.Task): boolean {
  return getWarningLevel(task) === 2;
}

/** 查看任务详情 */
function handleDetail(row: OaTaskApi.Task) {
  detailModalApi.setData({ id: row.id, mode: 'published' }).open();
}

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 统计概览：拉取当前筛选条件下的已发布任务统计 */
const overview = ref({ overdue: 0, warning: 0, normal: 0, completed: 0 });
async function loadOverview(formValues: Record<string, any> = {}) {
  try {
    const res = await getPublishedTaskPage({
      pageNo: 1,
      pageSize: 200,
      ...formValues,
    });
    const list = res.list ?? [];
    overview.value = {
      overdue: list.filter((t) => getWarningLevel(t) === 2).length,
      warning: list.filter((t) => getWarningLevel(t) === 1).length,
      normal: list.filter(
        (t) =>
          getWarningLevel(t) === 0 && t.status !== OA_TASK_STATUS.COMPLETED,
      ).length,
      completed: list.filter((t) => t.status === OA_TASK_STATUS.COMPLETED)
        .length,
    };
  } catch {
    // 统计失败不阻断列表展示
  }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    rowConfig: { keyField: 'id', isHover: true },
    rowClassName: ({ row }: any) => {
      const level = getWarningLevel(row);
      return level === 2 ? 'row-overdue' : level === 1 ? 'row-warning' : '';
    },
    toolbarConfig: {
      refresh: true,
      search: true,
    },
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          const params = {
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const [res] = await Promise.all([
            getPublishedTaskPage(params),
            loadOverview(formValues),
          ]);
          return res;
        },
      },
    },
  } as VxeTableGridOptions<OaTaskApi.Task>,
});
</script>

<template>
  <Page auto-content-height>
    <DetailModal @success="handleRefresh" />

    <div class="flex h-full flex-col gap-4 p-5">
      <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">已逾期</div>
          <div class="mt-2 text-2xl font-semibold text-destructive">
            {{ overview.overdue }}
          </div>
        </div>
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">临期(7天内)</div>
          <div class="mt-2 text-2xl font-semibold text-warning">
            {{ overview.warning }}
          </div>
        </div>
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">正常办理中</div>
          <div class="mt-2 text-2xl font-semibold text-primary">
            {{ overview.normal }}
          </div>
        </div>
        <div class="rounded-lg border bg-card p-4 shadow-card">
          <div class="text-sm text-muted-foreground">已办结</div>
          <div class="mt-2 text-2xl font-semibold text-success">
            {{ overview.completed }}
          </div>
        </div>
      </div>

      <div class="min-h-0 flex-1 rounded-lg border bg-card p-2 shadow-card">
        <Grid table-title="督办督查事项">
          <template #title="{ row }">
            <span class="cursor-pointer text-primary" @click="handleDetail(row)">
              {{ row.title }}
            </span>
            <Tag v-if="row.top" class="ml-1.5" color="red">置顶</Tag>
          </template>
          <template #warning="{ row }">
            <Tag :color="getWarningTag(getWarningLevel(row)).color">
              {{ getWarningTag(getWarningLevel(row)).text }}
            </Tag>
          </template>
          <template #deadline="{ row }">
            <span :class="isOverdue(row) ? 'text-red-600' : ''">
              {{ getDeadlineText(row) }}
            </span>
          </template>
          <template #actions="{ row }">
            <TableAction
              :actions="[
                {
                  label: '详情',
                  type: 'link',
                  icon: ACTION_ICON.VIEW,
                  auth: ['oa:task:query'],
                  onClick: handleDetail.bind(null, row),
                },
              ]"
            />
          </template>
        </Grid>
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
