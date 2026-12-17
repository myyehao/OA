import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { getRangePickerDefaultProps } from '#/utils';

/** 查询表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'title',
      label: '督办事项',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入督办事项标题',
      },
    },
    {
      fieldName: 'type',
      label: '任务类型',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_TASK_TYPE, 'number'),
        allowClear: true,
        placeholder: '请选择任务类型',
      },
    },
    {
      fieldName: 'status',
      label: '办理状态',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_TASK_STATUS, 'number'),
        allowClear: true,
        placeholder: '请选择办理状态',
      },
    },
    {
      fieldName: 'publishTime',
      label: '发布时间',
      component: 'RangePicker',
      componentProps: {
        ...getRangePickerDefaultProps(),
        allowClear: true,
      },
    },
  ];
}

/** 表格列 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'title',
      title: '督办事项',
      minWidth: 220,
      slots: { default: 'title' },
    },
    {
      field: 'type',
      title: '类型',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_TASK_TYPE },
      },
    },
    {
      field: 'warning',
      title: '预警',
      width: 100,
      slots: { default: 'warning' },
    },
    {
      field: 'status',
      title: '办理状态',
      width: 110,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_TASK_STATUS },
      },
    },
    {
      field: 'publisherUserName',
      title: '督办人',
      width: 120,
    },
    {
      field: 'publisherDeptName',
      title: '督办部门',
      width: 140,
    },
    {
      field: 'endTime',
      title: '办结时限',
      width: 170,
      formatter: 'formatDateTime',
    },
    {
      field: 'deadline',
      title: '时限状态',
      width: 120,
      slots: { default: 'deadline' },
    },
    {
      field: 'publishTime',
      title: '发布时间',
      width: 170,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 90,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}
