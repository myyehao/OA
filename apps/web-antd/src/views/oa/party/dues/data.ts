import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { getPartyMemberList } from '#/api/oa/party';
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
      fieldName: 'memberId',
      label: '党员',
      component: 'ApiSelect',
      componentProps: {
        api: getPartyMemberList,
        labelField: 'name',
        valueField: 'id',
        placeholder: '请选择党员',
        showSearch: true,
        optionFilterProp: 'label',
      },
      rules: 'selectRequired',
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
      fieldName: 'payMonth',
      label: '缴纳月份',
      component: 'DatePicker',
      componentProps: {
        picker: 'month',
        format: 'YYYY-MM',
        valueFormat: 'YYYY-MM',
        placeholder: '请选择缴纳月份',
        class: 'w-full',
      },
      rules: 'required',
    },
    {
      fieldName: 'amount',
      label: '缴纳金额',
      component: 'InputNumber',
      componentProps: {
        class: '!w-full',
        min: 0,
        precision: 2,
        addonAfter: '元',
        placeholder: '请输入缴纳金额',
      },
      rules: 'required',
    },
    {
      fieldName: 'payDate',
      label: '缴纳时间',
      component: 'DatePicker',
      componentProps: {
        placeholder: '请选择缴纳时间',
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'x',
        class: 'w-full',
      },
    },
    {
      fieldName: 'status',
      label: '缴纳状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.OA_PARTY_DUES_STATUS, 'number'),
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
      fieldName: 'memberId',
      label: '党员',
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getPartyMemberList,
        labelField: 'name',
        valueField: 'id',
        placeholder: '请选择党员',
        showSearch: true,
        optionFilterProp: 'label',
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
      fieldName: 'payMonth',
      label: '缴纳月份',
      component: 'DatePicker',
      componentProps: {
        allowClear: true,
        picker: 'month',
        format: 'YYYY-MM',
        valueFormat: 'YYYY-MM',
        placeholder: '请选择缴纳月份',
        class: 'w-full',
      },
    },
    {
      fieldName: 'status',
      label: '缴纳状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.OA_PARTY_DUES_STATUS, 'number'),
        placeholder: '请选择缴纳状态',
      },
    },
    {
      fieldName: 'payDate',
      label: '缴纳时间',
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
      field: 'memberName',
      title: '党员姓名',
      width: 120,
    },
    {
      field: 'orgName',
      title: '所属党组织',
      minWidth: 160,
      showOverflow: 'tooltip',
    },
    {
      field: 'payMonth',
      title: '缴纳月份',
      width: 110,
      align: 'center',
    },
    {
      field: 'amount',
      title: '缴纳金额(元)',
      width: 130,
      align: 'right',
    },
    {
      field: 'payDate',
      title: '缴纳时间',
      width: 170,
      formatter: 'formatDateTime',
    },
    {
      field: 'status',
      title: '缴纳状态',
      width: 100,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.OA_PARTY_DUES_STATUS },
      },
    },
    {
      field: 'remark',
      title: '备注',
      minWidth: 160,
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
