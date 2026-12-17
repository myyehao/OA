<script lang="ts" setup>
import type { PartyApi } from '#/api/oa/party';
import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { createPartyDues, updatePartyDues, getPartyDues } from '#/api/oa/party';

defineOptions({ name: 'PartyPartyDuesForm' });
const emit = defineEmits(['success']);
const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' } },
  layout: 'horizontal',
  schema: [
    { fieldName: 'id', component: 'Input', dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'memberId', label: '党员编号', component: 'InputNumber' },
    { fieldName: 'orgId', label: '党组织编号', component: 'InputNumber' },
    { fieldName: 'payMonth', label: '缴纳月份', component: 'Input', componentProps: { placeholder: '请输入缴纳月份' } },
    { fieldName: 'amount', label: '金额', component: 'InputNumber' },
    { fieldName: 'status', label: '状态', component: 'InputNumber' },
  ],
  showDefaultActions: false,
});
const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = modalApi.getData<PartyApi.PartyDues>();
    modalApi.lock();
    try {
      if (data?.id) {
        const detail = await getPartyDues(data.id);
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
      if (values.id) await updatePartyDues(values);
      else await createPartyDues(values);
      message.success('保存成功');
      await modalApi.close();
      emit('success');
    } finally { modalApi.unlock(); }
  },
});
</script>
<template>
  <Modal title="党费缴纳" class="w-2/5">
    <Form class="mx-4 mt-4" />
  </Modal>
</template>
