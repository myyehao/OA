import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaOfficialDocActionApi } from '#/api/oa/officialdoc/action';

import { DICT_TYPE } from '@vben/constants';

/** 督办状态选项 */
const SUPERVISE_STATUS_OPTIONS = [
  { label: '正常', value: 0 },
  { label: '已催办', value: 1 },
  { label: '已超期', value: 2 },
];

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'superviseStatus',
      label: '督办状态',
      component: 'Select',
      componentProps: {
        options: SUPERVISE_STATUS_OPTIONS,
        allowClear: true,
        placeholder: '请选择督办状态',
      },
    },
    {
      fieldName: 'title',
      label: '公文标题',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入公文标题',
      },
    },
    {
      fieldName: 'documentNo',
      label: '来文字号',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入来文字号',
      },
    },
  ];
}

/** 表格列配置 */
export function useGridColumns(): VxeTableGridOptions<OaOfficialDocActionApi.OfficialDocSuperviseReceive>['columns'] {
  return [
    {
      field: 'no',
      title: '单据编号',
      minWidth: 180,
      slots: { default: 'no' },
    },
    {
      field: 'title',
      title: '公文标题',
      minWidth: 220,
    },
    {
      field: 'documentNo',
      title: '来文字号',
      minWidth: 170,
    },
    {
      field: 'secrecyLevel',
      title: '密级',
      width: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_OFFICIAL_DOC_SECRET_LEVEL },
      },
    },
    {
      field: 'urgencyLevel',
      title: '紧急程度',
      width: 110,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_OFFICIAL_DOC_URGENCY_LEVEL },
      },
    },
    {
      field: 'receiveDeptName',
      title: '收文部门',
      minWidth: 130,
    },
    {
      field: 'handlerName',
      title: '主办人',
      minWidth: 110,
    },
    {
      field: 'deadlineTime',
      title: '办理期限',
      minWidth: 170,
      slots: { default: 'deadlineTime' },
    },
    {
      field: 'handleStatus',
      title: '办理状态',
      width: 110,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_OFFICIAL_DOC_HANDLE_STATUS },
      },
    },
    {
      field: 'superviseStatus',
      title: '督办状态',
      width: 110,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_OFFICIAL_DOC_SUPERVISE_STATUS },
      },
    },
    {
      field: 'superviseCount',
      title: '催办次数',
      width: 100,
    },
    {
      field: 'lastSuperviseTime',
      title: '最近催办',
      minWidth: 170,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 200,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}
