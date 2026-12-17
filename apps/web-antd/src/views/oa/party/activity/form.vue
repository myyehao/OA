<script lang="ts" setup>
import type { PartyApi } from '#/api/oa/party';
import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { createPartyActivity, updatePartyActivity, getPartyActivity } from '#/api/oa/party';

defineOptions({ name: 'PartyPartyActivityForm' });
const emit = defineEmits(['success']);
const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' } },
  layout: 'horizontal',
  schema: [
    { fieldName: 'id', component: 'Input', dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'title', label: '活动主题', component: 'Input', componentProps: { placeholder: '请输入活动主题' } },
    { fieldName: 'type', label: '类型', component: 'InputNumber' },
    { fieldName: 'orgId', label: '主办党组织编号', component: 'InputNumber' },
    { fieldName: 'activityTime', label: '活动时间', component: 'DatePicker' },
    { fieldName: 'status', label: '状态', component: 'InputNumber' },
  ],
  showDefaultActions: false,
});
const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = modalApi.getData<PartyApi.PartyActivity>();
    modalApi.lock();
    try {
      if (data?.id) {
        const detail = await getPartyActivity(data.id);
        await formApi.setValues(detail);
      } else {
        await formApi.resetForm();
      }
    } finally { modalApi.unlock(); }
  },
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    modalApi.lock();
    try {
      const values = await formApi.getValues();
      if (values.id) await updatePartyActivity(values);
      else await createPartyActivity(values);
      message.success('保存成功');
      await modalApi.close();
      emit('success');
    } finally { modalApi.unlock(); }
  },
});
</script>
<template>
  <Modal title="组织生活" class="w-2/5">
    <Form class="mx-4 mt-4" />
  </Modal>
</template>
