<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaOfficialDocInstructionApi } from '#/api/oa/officialdoc/instruction';

import { useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getInstructionPage } from '#/api/oa/officialdoc/instruction';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Detail from '../receive/modules/detail.vue';

defineOptions({ name: 'OaOfficialDocInstruction' });

const router = useRouter();

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 查看关联公文详情 */
function handleDetail(row: OaOfficialDocInstructionApi.OfficialDocInstruction) {
  if (!row.receiveId) {
    return;
  }
  detailModalApi.setData({ id: row.receiveId }).open();
}

/** 查看审批进度 */
function handleProcessDetail(row: OaOfficialDocInstructionApi.OfficialDocInstruction) {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: { id: row.processInstanceId },
  });
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          // 拆开日期区间为开始/结束时间
          const { startTime, endTime, ...rest } = formValues as any;
          const params: Record<string, any> = {
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...rest,
          };
          if (Array.isArray(startTime) && startTime.length === 2) {
            params.startTime = startTime[0];
            params.endTime = startTime[1];
          }
          return await getInstructionPage(params);
        },
      },
    },
    rowConfig: {
      keyField: 'id',
      isHover: true,
    },
    toolbarConfig: {
      refresh: true,
      search: true,
    },
  } as VxeTableGridOptions<OaOfficialDocInstructionApi.OfficialDocInstruction>,
});
</script>

<template>
  <Page auto-content-height>
    <DetailModal />

    <Grid table-title="领导批示记录">
      <template #instruction="{ row }">
        <div class="leading-relaxed">
          {{ row.instruction }}
        </div>
      </template>
      <template #receiveId="{ row }">
        <span
          v-if="row.receiveId"
          class="cursor-pointer text-primary"
          @click="handleDetail(row)"
        >
          #{{ row.receiveId }}
        </span>
        <span v-else>-</span>
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '公文详情',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['oa:officialdoc-receive:query'],
              ifShow: !!row.receiveId,
              onClick: handleDetail.bind(null, row),
            },
            {
              label: '审批进度',
              type: 'link',
              icon: ACTION_ICON.AUDIT,
              auth: ['oa:officialdoc-receive:query'],
              ifShow: !!row.processInstanceId,
              onClick: handleProcessDetail.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
