import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { getSimpleUserList } from '#/api/system/user';
import { getRangePickerDefaultProps } from '#/utils';

/** 新增/修改的表单 */
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
    {
      fieldName: 'title',
      label: '决策事项',
      component: 'Input',
      componentProps: {
        maxlength: 200,
        showCount: true,
        placeholder: '请输入决策事项名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'category',
      label: '决策类别',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_MAJOR_DECISION_CATEGORY, 'number'),
        placeholder: '请选择决策类别',
      },
      rules: 'required',
    },
    {
      fieldName: 'amount',
      label: '涉及金额',
      component: 'InputNumber',
      componentProps: {
        class: '!w-full',
        min: 0,
        precision: 2,
        addonAfter: '万元',
        placeholder: '请输入涉及金额',
      },
    },
    {
      fieldName: 'meetingDate',
      label: '会议时间',
      component: 'DatePicker',
      componentProps: {
        placeholder: '请选择会议时间',
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'x',
        class: 'w-full',
      },
    },
    {
      fieldName: 'meetingPlace',
      label: '会议地点',
      component: 'Input',
      componentProps: {
        maxlength: 200,
        placeholder: '请输入会议地点',
      },
    },
    {
      fieldName: 'hostUserId',
      label: '主持人',
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getSimpleUserList,
        labelField: 'nickname',
        valueField: 'id',
        placeholder: '请选择主持人',
        showSearch: true,
        optionFilterProp: 'label',
      },
    },
    {
      fieldName: 'participantCount',
      label: '参会人数',
      component: 'InputNumber',
      componentProps: {
        class: '!w-full',
        min: 0,
        precision: 0,
        placeholder: '请输入参会人数',
      },
      defaultValue: 0,
    },
    {
      fieldName: 'content',
      label: '决策内容',
      component: 'Textarea',
      componentProps: {
        rows: 4,
        maxlength: 2000,
        showCount: true,
        placeholder: '请输入决策内容',
      },
    },
    {
      fieldName: 'decisionResult',
      label: '决策结果',
      component: 'Textarea',
      componentProps: {
        rows: 3,
        maxlength: 2000,
        showCount: true,
        placeholder: '请输入决策结果',
      },
    },
    {
      fieldName: 'minutes',
      label: '会议纪要',
      component: 'Textarea',
      componentProps: {
        rows: 4,
        maxlength: 5000,
        showCount: true,
        placeholder: '请输入会议纪要',
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_MAJOR_DECISION_STATUS, 'number'),
        buttonStyle: 'solid',
        optionType: 'button',
      },
      defaultValue: 0,
      rules: 'required',
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'title',
      label: '决策事项',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入决策事项名称',
      },
    },
    {
      fieldName: 'category',
      label: '决策类别',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.OA_MAJOR_DECISION_CATEGORY, 'number'),
        placeholder: '请选择决策类别',
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.OA_MAJOR_DECISION_STATUS, 'number'),
        placeholder: '请选择状态',
      },
    },
    {
      fieldName: 'meetingDate',
      label: '会议时间',
      component: 'RangePicker',
      componentProps: {
        ...getRangePickerDefaultProps(),
        allowClear: true,
      },
    },
  ];
}

/** 表格列配置 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'title',
      title: '决策事项',
      minWidth: 200,
      showOverflow: 'tooltip',
    },
    {
      field: 'category',
      title: '决策类别',
      width: 120,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_MAJOR_DECISION_CATEGORY },
      },
    },
    {
      field: 'amount',
      title: '涉及金额(万元)',
      width: 140,
      align: 'right',
    },
    {
      field: 'meetingDate',
      title: '会议时间',
      width: 170,
      formatter: 'formatDateTime',
    },
    {
      field: 'meetingPlace',
      title: '会议地点',
      minWidth: 150,
      showOverflow: 'tooltip',
    },
    {
      field: 'hostUserName',
      title: '主持人',
      width: 110,
    },
    {
      field: 'participantCount',
      title: '参会人数',
      width: 100,
      align: 'right',
    },
    {
      field: 'decisionResult',
      title: '决策结果',
      minWidth: 180,
      showOverflow: 'tooltip',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_MAJOR_DECISION_STATUS },
      },
    },
    {
      field: 'createTime',
      title: '创建时间',
      width: 180,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 180,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}
