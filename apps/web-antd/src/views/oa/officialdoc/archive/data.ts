import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaOfficialDocActionApi } from '#/api/oa/officialdoc/action';

import { DICT_TYPE } from '@vben/constants';

/** 归档类型 */
const ARCHIVE_TYPE_OPTIONS = [
  { label: '发文', value: 1 },
  { label: '收文', value: 2 },
];

/** 查询表单 */
export function useGridFormSchema() {
  return [
    {
      fieldName: 'businessType',
      label: '归档类型',
      component: 'Select',
      componentProps: {
        options: ARCHIVE_TYPE_OPTIONS,
        placeholder: '请选择归档类型',
        clearable: true,
      },
    },
    {
      fieldName: 'title',
      label: '标题',
      component: 'Input',
      componentProps: {
        placeholder: '请输入标题',
      },
    },
    {
      fieldName: 'documentNo',
      label: '公文文号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入公文文号',
      },
    },
    {
      fieldName: 'secrecyLevel',
      label: '密级',
      component: 'Select',
      componentProps: {
        placeholder: '请选择密级',
        clearable: true,
      },
    },
  ];
}

/** 表格列 */
export function useGridColumns(): VxeTableGridOptions<OaOfficialDocActionApi.OfficialDocArchive>['columns'] {
  return [
    {
      field: 'businessType',
      title: '归档类型',
      width: 90,
      slots: { default: 'businessType' },
    },
    {
      field: 'documentNo',
      title: '公文文号',
      minWidth: 160,
    },
    {
      field: 'title',
      title: '标题',
      minWidth: 220,
    },
    {
      field: 'secrecyLevel',
      title: '密级',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_OFFICIAL_DOC_SECRET_LEVEL },
      },
    },
    {
      field: 'retentionYears',
      title: '保管期限',
      width: 100,
      slots: { default: 'retentionYears' },
    },
    {
      field: 'archiveUserName',
      title: '归档人',
      width: 100,
    },
    {
      field: 'archiveTime',
      title: '归档时间',
      width: 170,
    },
    {
      field: 'remark',
      title: '备注',
      minWidth: 120,
    },
    {
      field: 'operation',
      title: '操作',
      width: 100,
      fixed: 'right',
      slots: { default: 'operation' },
    },
  ];
}
