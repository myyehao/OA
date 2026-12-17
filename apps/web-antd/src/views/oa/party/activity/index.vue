<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { PartyApi } from '#/api/oa/party';

import { onMounted } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getPartyActivityPage, createPartyActivity, updatePartyActivity, deletePartyActivity,
} from '#/api/oa/party';
import Form from './form.vue';

defineOptions({ name: 'PartyPartyActivity' });

const [FormModal, formModalApi] = useVbenModal({ connectedComponent: Form, destroyOnClose: true });
function handleCreate() { formModalApi.setData(null).open(); }
function handleEdit(row: PartyApi.PartyActivity) { formModalApi.setData(row).open(); }
async function handleDelete(row: PartyApi.PartyActivity) {
  const hide = message.loading({ content: '删除中...', duration: 0 });
  try { await deletePartyActivity(row.id!); message.success('删除成功'); gridApi.query(); }
  finally { hide(); }
}
const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: [] },
  gridOptions: {
    columns: [
      { field: 'title', title: '活动主题', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'type', title: '类型', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'orgId', title: '主办党组织编号', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'holderUserId', title: '主持人编号', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'activityTime', title: '活动时间', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'place', title: '地点', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'participantCount', title: '参加人数', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'content', title: '活动内容', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'status', title: '状态', minWidth: 120, showOverflow: 'tooltip' },
      { title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
    ],
    height: 'auto',
    pagerConfig: { enabled: true },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: false },
    proxyConfig: {
      ajax: {
        query: async ({ page }) => await getPartyActivityPage({ pageNo: page.currentPage, pageSize: page.pageSize }),
      },
    },
  } as VxeTableGridOptions<PartyApi.PartyActivity>,
});

onMounted(() => gridApi.query());
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-tools>
        <a-button type="primary" @click="handleCreate">新增组织生活</a-button>
      </template>
      <template #action="{ row }">
        <a-button type="link" size="small" @click="handleEdit(row)">编辑</a-button>
        <a-button type="link" size="small" danger @click="handleDelete(row)">删除</a-button>
      </template>
    </Grid>
    <FormModal @success="gridApi.query()" />
  </Page>
</template>
