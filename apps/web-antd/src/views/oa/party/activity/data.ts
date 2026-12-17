import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { getSimpleUserList } from '#/api/system/user';
import { getRangePickerDefaultProps } from '#/utils';

import { getPartyOrgTreeOptions } from '../../utils/party';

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
      label: '活动主题',
      component: 'Input',
      componentProps: {
        maxlength: 200,
        showCount: true,
        placeholder: '请输入活动主题',
      },
      rules: 'required',
    },
    {
      fieldName: 'type',
      label: '活动类型',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_PARTY_ACTIVITY_TYPE, 'number'),
        placeholder: '请选择活动类型',
      },
      rules: 'required',
    },
    {
      fieldName: 'orgId',
      label: '主办党组织',
      component: 'ApiTreeSelect',
      componentProps: {
        api: () => getPartyOrgTreeOptions(),
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        placeholder: '请选择主办党组织',
        treeDefaultExpandAll: true,
      },
      rules: 'selectRequired',
    },
    {
      fieldName: 'holderUserId',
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
      fieldName: 'activityTime',
      label: '活动时间',
      component: 'DatePicker',
      componentProps: {
        placeholder: '请选择活动时间',
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'x',
        class: 'w-full',
      },
      rules: 'required',
    },
    {
      fieldName: 'place',
      label: '活动地点',
      component: 'Input',
      componentProps: {
        maxlength: 200,
        placeholder: '请输入活动地点',
      },
    },
    {
      fieldName: 'participantCount',
      label: '参加人数',
      component: 'InputNumber',
      componentProps: {
        class: '!w-full',
        min: 0,
        precision: 0,
        placeholder: '请输入参加人数',
      },
      defaultValue: 0,
    },
    {
      fieldName: 'content',
      label: '活动内容',
      component: 'Textarea',
      componentProps: {
        rows: 4,
        maxlength: 2000,
        showCount: true,
        placeholder: '请输入活动内容',
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_PARTY_ACTIVITY_STATUS, 'number'),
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
      label: '活动主题',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入活动主题',
      },
    },
    {
      fieldName: 'type',
      label: '活动类型',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.OA_PARTY_ACTIVITY_TYPE, 'number'),
        placeholder: '请选择活动类型',
      },
    },
    {
      fieldName: 'orgId',
      label: '主办党组织',
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: () => getPartyOrgTreeOptions(),
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        placeholder: '请选择主办党组织',
        treeDefaultExpandAll: true,
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.OA_PARTY_ACTIVITY_STATUS, 'number'),
        placeholder: '请选择状态',
      },
    },
    {
      fieldName: 'activityTime',
      label: '活动时间',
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
      title: '活动主题',
      minWidth: 200,
      showOverflow: 'tooltip',
    },
    {
      field: 'type',
      title: '活动类型',
      width: 120,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_PARTY_ACTIVITY_TYPE },
      },
    },
    {
      field: 'orgName',
      title: '主办党组织',
      minWidth: 150,
      showOverflow: 'tooltip',
    },
    {
      field: 'holderUserName',
      title: '主持人',
      width: 110,
    },
    {
      field: 'activityTime',
      title: '活动时间',
      width: 170,
      formatter: 'formatDateTime',
    },
    {
      field: 'place',
      title: '活动地点',
      minWidth: 140,
      showOverflow: 'tooltip',
    },
    {
      field: 'participantCount',
      title: '参加人数',
      width: 100,
      align: 'right',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_PARTY_ACTIVITY_STATUS },
      },
    },
    {
      title: '操作',
      width: 180,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}
