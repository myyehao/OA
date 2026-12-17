import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { z } from '#/adapter/form';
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
      label: '姓名',
      component: 'Input',
      componentProps: {
        maxlength: 100,
        showCount: true,
        placeholder: '请输入姓名',
      },
      rules: 'required',
    },
    {
      fieldName: 'orgId',
      label: '所属党组织',
      component: 'ApiTreeSelect',
      componentProps: {
        api: () => getPartyOrgTreeOptions(),
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        placeholder: '请选择所属党组织',
        treeDefaultExpandAll: true,
      },
      rules: 'selectRequired',
    },
    {
      fieldName: 'userId',
      label: '关联用户',
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getSimpleUserList,
        labelField: 'nickname',
        valueField: 'id',
        placeholder: '请选择关联用户',
        showSearch: true,
        optionFilterProp: 'label',
      },
    },
    {
      fieldName: 'gender',
      label: '性别',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_PARTY_GENDER, 'number'),
        buttonStyle: 'solid',
        optionType: 'button',
      },
    },
    {
      fieldName: 'mobile',
      label: '手机号',
      component: 'Input',
      componentProps: {
        maxlength: 11,
        placeholder: '请输入手机号',
      },
      rules: z
        .string()
        .regex(/^1[3-9]\d{9}$/, '请输入正确的手机号')
        .or(z.literal(''))
        .optional(),
    },
    {
      fieldName: 'partyPosition',
      label: '党内职务',
      component: 'Input',
      componentProps: {
        maxlength: 100,
        placeholder: '请输入党内职务',
      },
    },
    {
      fieldName: 'joinDate',
      label: '入党时间',
      component: 'DatePicker',
      componentProps: {
        placeholder: '请选择入党时间',
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'x',
        class: 'w-full',
      },
    },
    {
      fieldName: 'becomeFormalDate',
      label: '转正时间',
      component: 'DatePicker',
      componentProps: {
        placeholder: '请选择转正时间',
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'x',
        class: 'w-full',
      },
    },
    {
      fieldName: 'education',
      label: '学历',
      component: 'Input',
      componentProps: {
        maxlength: 100,
        placeholder: '请输入学历',
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_PARTY_MEMBER_STATUS, 'number'),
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
      label: '姓名',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入姓名',
      },
    },
    {
      fieldName: 'orgId',
      label: '所属党组织',
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: () => getPartyOrgTreeOptions(),
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        placeholder: '请选择所属党组织',
        treeDefaultExpandAll: true,
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.OA_PARTY_MEMBER_STATUS, 'number'),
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
      title: '姓名',
      minWidth: 110,
      showOverflow: 'tooltip',
    },
    {
      field: 'orgName',
      title: '所属党组织',
      minWidth: 160,
      showOverflow: 'tooltip',
    },
    {
      field: 'userName',
      title: '关联用户',
      width: 120,
    },
    {
      field: 'gender',
      title: '性别',
      width: 80,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_PARTY_GENDER },
      },
    },
    {
      field: 'mobile',
      title: '手机号',
      width: 130,
    },
    {
      field: 'partyPosition',
      title: '党内职务',
      minWidth: 120,
      showOverflow: 'tooltip',
    },
    {
      field: 'joinDate',
      title: '入党时间',
      width: 170,
      formatter: 'formatDateTime',
    },
    {
      field: 'becomeFormalDate',
      title: '转正时间',
      width: 170,
      formatter: 'formatDateTime',
    },
    {
      field: 'education',
      title: '学历',
      width: 100,
    },
    {
      field: 'status',
      title: '状态',
      width: 90,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_PARTY_MEMBER_STATUS },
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
