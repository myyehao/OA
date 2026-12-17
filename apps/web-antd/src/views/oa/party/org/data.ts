import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { getSimpleUserList } from '#/api/system/user';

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
      fieldName: 'name',
      label: '组织名称',
      component: 'Input',
      componentProps: {
        maxlength: 100,
        showCount: true,
        placeholder: '请输入组织名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'type',
      label: '组织类型',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_PARTY_ORG_TYPE, 'number'),
        placeholder: '请选择组织类型',
      },
      rules: 'required',
    },
    {
      fieldName: 'parentId',
      label: '上级党组织',
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: () => getPartyOrgTreeOptions(true),
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        placeholder: '请选择上级党组织',
        treeDefaultExpandAll: true,
      },
    },
    {
      fieldName: 'secretaryUserId',
      label: '党组织书记',
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getSimpleUserList,
        labelField: 'nickname',
        valueField: 'id',
        placeholder: '请选择党组织书记',
        showSearch: true,
        optionFilterProp: 'label',
      },
    },
    {
      fieldName: 'memberCount',
      label: '党员数',
      component: 'InputNumber',
      componentProps: {
        class: '!w-full',
        min: 0,
        precision: 0,
        placeholder: '请输入党员数',
      },
      defaultValue: 0,
    },
    {
      fieldName: 'sort',
      label: '显示顺序',
      component: 'InputNumber',
      componentProps: {
        class: '!w-full',
        min: 0,
        precision: 0,
        placeholder: '请输入显示顺序',
      },
      defaultValue: 0,
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
        buttonStyle: 'solid',
        optionType: 'button',
      },
      defaultValue: 0,
      rules: 'required',
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Textarea',
      componentProps: {
        rows: 3,
        maxlength: 500,
        showCount: true,
        placeholder: '请输入备注',
      },
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'name',
      label: '组织名称',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入组织名称',
      },
    },
    {
      fieldName: 'type',
      label: '组织类型',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.OA_PARTY_ORG_TYPE, 'number'),
        placeholder: '请选择组织类型',
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
        placeholder: '请选择状态',
      },
    },
  ];
}

/** 表格列配置 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'name',
      title: '组织名称',
      minWidth: 180,
      showOverflow: 'tooltip',
    },
    {
      field: 'type',
      title: '组织类型',
      width: 120,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_PARTY_ORG_TYPE },
      },
    },
    {
      field: 'parentName',
      title: '上级党组织',
      minWidth: 160,
      showOverflow: 'tooltip',
    },
    {
      field: 'secretaryUserName',
      title: '党组织书记',
      width: 130,
    },
    {
      field: 'memberCount',
      title: '党员数',
      width: 90,
      align: 'right',
    },
    {
      field: 'sort',
      title: '显示顺序',
      width: 100,
      align: 'center',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMMON_STATUS },
      },
    },
    {
      field: 'remark',
      title: '备注',
      minWidth: 180,
      showOverflow: 'tooltip',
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
