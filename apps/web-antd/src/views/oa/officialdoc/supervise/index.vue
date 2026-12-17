<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaOfficialDocActionApi } from '#/api/oa/officialdoc/action';

import { useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getSupervisePage } from '#/api/oa/officialdoc/action';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Detail from '../receive/modules/detail.vue';
import SuperviseModal from './modules/supervise-modal.vue';

defineOptions({ name: 'OaOfficialDocSupervise' });

const router = useRouter();

const [SuperviseModalComponent, superviseModalApi] = useVbenModal({
  connectedComponent: SuperviseModal,
  destroyOnClose: true,
});

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 查看公文详情 */
function handleDetail(row: OaOfficialDocActionApi.OfficialDocSuperviseReceive) {
  detailModalApi.setData({ id: row.id }).open();
}

/** 催办公文 */
function handleSupervise(row: OaOfficialDocActionApi.OfficialDocSuperviseReceive) {
  superviseModalApi
    .setData({
      id: row.id,
      receiveId: row.id,
      deadlineTime: row.deadlineTime,
    })
    .open();
}

/** 查看审批进度 */
function handleProcessDetail(row: OaOfficialDocActionApi.OfficialDocSuperviseReceive) {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: { id: row.processInstanceId },
  });
}

/** 办理期限是否已超期 */
function isOverdue(row: OaOfficialDocActionApi.OfficialDocSuperviseReceive) {
  if (!row.deadlineTime) {
    return false;
  }
  return new Date(row.deadlineTime).getTime() < Date.now();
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
          return await getSupervisePage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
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
  } as VxeTableGridOptions<OaOfficialDocActionApi.OfficialDocSuperviseReceive>,
});
</script>

<template>
  <Page auto-content-height>
    <SuperviseModalComponent @success="handleRefresh" />
    <DetailModal />

    <Grid table-title="公文督办台账">
      <template #no="{ row }">
        <span class="cursor-pointer text-primary" @click="handleDetail(row)">
          {{ row.no }}
        </span>
      </template>
      <template #deadlineTime="{ row }">
        <span :class="isOverdue(row) ? 'text-red-600' : ''">
          {{ row.deadlineTime ?? '-' }}
        </span>
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '催办',
              type: 'link',
              icon: ACTION_ICON.BELL,
              auth: ['oa:officialdoc-supervise:create'],
              onClick: handleSupervise.bind(null, row),
            },
            {
              label: '详情',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['oa:officialdoc-receive:query'],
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
