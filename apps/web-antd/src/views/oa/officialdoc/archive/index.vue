<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaOfficialDocActionApi } from '#/api/oa/officialdoc/action';

import { Page } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getArchivePage } from '#/api/oa/officialdoc/action';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';

defineOptions({ name: 'OaOfficialDocArchive' });

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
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
          return await getArchivePage({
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
  } as VxeTableGridOptions<OaOfficialDocActionApi.OfficialDocArchive>,
});
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="公文归档台账">
      <template #businessType="{ row }">
        {{ row.businessType === 1 ? '发文' : row.businessType === 2 ? '收文' : '-' }}
      </template>
      <template #retentionYears="{ row }">
        {{ row.retentionYears === 0 ? '永久' : `${row.retentionYears} 年` }}
      </template>
    </Grid>
  </Page>
</template>
