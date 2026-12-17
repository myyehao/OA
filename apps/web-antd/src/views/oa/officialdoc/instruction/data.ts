import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OaOfficialDocInstructionApi } from '#/api/oa/officialdoc/instruction';

import { DICT_TYPE } from '@vben/constants';

/** 批示方式选项 */
const WAY_OPTIONS = [
  { label: '流程中批示', value: 0 },
  { label: '独立批阅', value: 1 },
  { label: '退回补充', value: 2 },
];

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'way',
      label: '批示方式',
      component: 'Select',
      componentProps: {
        options: WAY_OPTIONS,
        allowClear: true,
        placeholder: '请选择批示方式',
      },
    },
    {
      fieldName: 'instruction',
      label: '批示内容',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入批示内容关键字',
      },
    },
    {
      fieldName: 'instructionUserId',
      label: '批示人',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入批示人用户编号',
      },
    },
    {
      fieldName: 'startTime',
      label: '开始时间',
      component: 'DatePicker',
      componentProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        placeholder: ['开始时间', '结束时间'],
        class: 'w-full',
      },
    },
  ];
}

/** 表格列配置 */
export function useGridColumns(): VxeTableGridOptions<OaOfficialDocInstructionApi.OfficialDocInstruction>['columns'] {
  return [
    {
      field: 'instructionUserName',
      title: '批示人',
      minWidth: 110,
    },
    {
      field: 'way',
      title: '批示方式',
      width: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_OFFICIAL_DOC_INSTRUCTION_WAY },
      },
    },
    {
      field: 'instruction',
      title: '批示内容',
      minWidth: 260,
      slots: { default: 'instruction' },
    },
    {
      field: 'receiveId',
      title: '关联收文',
      width: 120,
      slots: { default: 'receiveId' },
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
      field: 'instructionTime',
      title: '批示时间',
      minWidth: 170,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 140,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}
