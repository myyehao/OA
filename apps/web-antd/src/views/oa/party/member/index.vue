<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { PartyApi } from '#/api/oa/party';

import { onMounted } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getPartyMemberPage, createPartyMember, updatePartyMember, deletePartyMember,
} from '#/api/oa/party';
import Form from './form.vue';

defineOptions({ name: 'PartyPartyMember' });

const [FormModal, formModalApi] = useVbenModal({ connectedComponent: Form, destroyOnClose: true });
function handleCreate() { formModalApi.setData(null).open(); }
function handleEdit(row: PartyApi.PartyMember) { formModalApi.setData(row).open(); }
async function handleDelete(row: PartyApi.PartyMember) {
  const hide = message.loading({ content: '删除中...', duration: 0 });
  try { await deletePartyMember(row.id!); message.success('删除成功'); gridApi.query(); }
  finally { hide(); }
}
const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: [] },
  gridOptions: {
    columns: [
      { field: 'name', title: '姓名', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'userId', title: '关联用户编号', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'orgId', title: '所属党组织编号', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'gender', title: '性别', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'mobile', title: '手机号', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'partyPosition', title: '党内职务', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'joinDate', title: '入党时间', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'becomeFormalDate', title: '转正时间', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'education', title: '学历', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'status', title: '状态', minWidth: 120, showOverflow: 'tooltip' },
      { field: 'remark', title: '备注', minWidth: 120, showOverflow: 'tooltip' },
      { title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
    ],
    height: 'auto',
    pagerConfig: { enabled: true },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: false },
    proxyConfig: {
      ajax: {
        query: async ({ page }) => await getPartyMemberPage({ pageNo: page.currentPage, pageSize: page.pageSize }),
      },
    },
  } as VxeTableGridOptions<PartyApi.PartyMember>,
});

onMounted(() => gridApi.query());
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-tools>
        <a-button type="primary" @click="handleCreate">新增党员档案</a-button>
      </template>
      <template #action="{ row }">
        <a-button type="link" size="small" @click="handleEdit(row)">编辑</a-button>
        <a-button type="link" size="small" danger @click="handleDelete(row)">删除</a-button>
      </template>
    </Grid>
    <FormModal @success="gridApi.query()" />
  </Page>
</template>
