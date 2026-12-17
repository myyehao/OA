<script lang="ts" setup>
import type { SystemDeptApi } from '#/api/system/dept';
import type { SystemRoleApi } from '#/api/system/role';

import { nextTick, ref } from 'vue';

import { Tree, useVbenModal } from '@vben/common-ui';
import { SystemDataScopeEnum } from '@vben/constants';
import { handleTree } from '@vben/utils';

import { Alert, Button, Checkbox, message, Spin } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { getDeptList } from '#/api/system/dept';
import { assignRoleDataScope } from '#/api/system/permission';
import { getRole } from '#/api/system/role';
import { $t } from '#/locales';

import { useAssignDataPermissionFormSchema } from '../data';

const emit = defineEmits(['success']);

const deptTree = ref<SystemDeptApi.Dept[]>([]); // 部门树
const deptLoading = ref(false); // 加载部门列表
const isExpanded = ref(false); // 展开状态
const isCheckStrictly = ref(true); // 父子联动状态
const deptTreeRef = ref<InstanceType<typeof Tree>>(); // 部门树引用

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
    formItemClass: 'col-span-2',
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useAssignDataPermissionFormSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    modalApi.lock();
    const data = await formApi.getValues();
    try {
      await assignRoleDataScope({
        roleId: data.id,
        dataScope: data.dataScope,
        dataScopeDeptIds:
          data.dataScope === SystemDataScopeEnum.DEPT_CUSTOM
            ? data.dataScopeDeptIds
            : undefined,
      });
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      return;
    }
    const data = modalApi.getData() as SystemRoleApi.Role;
    if (!data || !data.id) {
      return;
    }
    modalApi.lock();
    try {
      isExpanded.value = false;
      isCheckStrictly.value = true;
      // 加载部门列表
      await loadDeptTree();
      // 设置表单值，一定要在加载树之后
      await formApi.setValues(await getRole(data.id));
      isExpanded.value = true;
      await nextTick();
      deptTreeRef.value?.expandAll();
    } finally {
      modalApi.unlock();
    }
  },
});

/** 加载部门树 */
async function loadDeptTree() {
  deptLoading.value = true;
  try {
    const data = await getDeptList();
    deptTree.value = handleTree(data) as SystemDeptApi.Dept[];
  } finally {
    deptLoading.value = false;
  }
}

/** 展开/折叠所有节点 */
function handleExpandAll() {
  isExpanded.value = !isExpanded.value;
  if (isExpanded.value) {
    deptTreeRef.value?.expandAll();
  } else {
    deptTreeRef.value?.collapseAll();
  }
}

/** 切换父子联动 */
function handleCheckStrictly() {
  isCheckStrictly.value = !isCheckStrictly.value;
}

/** 递归获取所有节点 ID */
function getAllNodeIds(nodes: any[], ids: number[] = []): number[] {
  nodes.forEach((node: any) => {
    ids.push(node.id);
    if (node.children && node.children.length > 0) {
      getAllNodeIds(node.children, ids);
    }
  });
  return ids;
}
</script>

<template>
  <Modal title="数据权限" class="w-2/5">
    <Alert
      class="mx-4 mb-4"
      type="info"
      show-icon
      message="数据范围按用户的有效角色合并"
      description="选择全部数据前，请确认该角色的授权对象。自定义部门范围还会包含用户本人所在部门；部门树不等同于独立法人或租户边界。"
    />
    <Form class="mx-4">
      <template #dataScopeDeptIds="slotProps">
        <Spin :spinning="deptLoading" wrapper-class-name="w-full">
          <div class="mb-2 flex flex-wrap items-center gap-2">
            <Button
              size="small"
              @click="
                formApi.setFieldValue(
                  'dataScopeDeptIds',
                  getAllNodeIds(deptTree),
                )
              "
            >
              选择全部部门
            </Button>
            <Button
              size="small"
              @click="formApi.setFieldValue('dataScopeDeptIds', [])"
            >
              清空选择
            </Button>
            <Checkbox :checked="isExpanded" @change="handleExpandAll">
              全部展开
            </Checkbox>
            <Checkbox :checked="isCheckStrictly" @change="handleCheckStrictly">
              父子联动
            </Checkbox>
          </div>
          <Tree
            :tree-data="deptTree"
            multiple
            bordered
            ref="deptTreeRef"
            v-bind="slotProps.componentProps"
            :check-strictly="!isCheckStrictly"
            value-field="id"
            label-field="name"
          />
        </Spin>
      </template>
    </Form>
  </Modal>
</template>
