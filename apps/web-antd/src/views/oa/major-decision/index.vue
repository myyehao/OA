<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { MajorApi } from '#/api/oa/party';
import { onMounted } from 'vue';
import { Page, useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getMajorDecisionPage, createMajorDecision, updateMajorDecision, deleteMajorDecision } from '#/api/oa/party';
import Form from './form.vue';
defineOptions({ name: 'OaMajorDecision' });
const [FormModal, formModalApi] = useVbenModal({ connectedComponent: Form, destroyOnClose: true });
function handleCreate(){ formModalApi.setData(null).open(); }
function handleEdit(row: MajorApi.MajorDecision){ formModalApi.setData(row).open(); }
async function handleDelete(row: MajorApi.MajorDecision){ const h=message.loading({content:'删除中...',duration:0}); try{ await deleteMajorDecision(row.id!); message.success('删除成功'); gridApi.query(); } finally { h(); } }
const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: [] },
  gridOptions: {
    columns: [
      { field: 'title', title: '决策事项', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'category', title: '类别', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'amount', title: '金额(万元)', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'meetingDate', title: '会议日期', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'meetingPlace', title: '会议地点', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'hostUserId', title: '主持人', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'participantCount', title: '参会人数', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'decisionResult', title: '决策结果', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'status', title: '状态', minWidth: 120, showOverflow: 'tooltip' },
      { title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
    ],
    height: 'auto', pagerConfig: { enabled: true }, rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: false },
    proxyConfig: { ajax: { query: async ({ page }) => await getMajorDecisionPage({ pageNo: page.currentPage, pageSize: page.pageSize }) } },
  } as VxeTableGridOptions<MajorApi.MajorDecision>,
});
onMounted(() => gridApi.query());
</script>
<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-tools><a-button type="primary" @click="handleCreate">新增决策</a-button></template>
      <template #action="{ row }">
        <a-button type="link" size="small" @click="handleEdit(row)">编辑</a-button>
        <a-button type="link" size="small" danger @click="handleDelete(row)">删除</a-button>
      </template>
    </Grid>
    <FormModal @success="gridApi.query()" />
  </Page>
</template>
