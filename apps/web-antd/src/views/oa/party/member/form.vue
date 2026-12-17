<script lang="ts" setup>
import type { PartyApi } from '#/api/oa/party';
import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { createPartyMember, updatePartyMember, getPartyMember } from '#/api/oa/party';

defineOptions({ name: 'PartyPartyMemberForm' });
const emit = defineEmits(['success']);
const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' } },
  layout: 'horizontal',
  schema: [
    { fieldName: 'id', component: 'Input', dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'name', label: '姓名', component: 'Input', componentProps: { placeholder: '请输入姓名' } },
    { fieldName: 'orgId', label: '所属党组织编号', component: 'InputNumber' },
    { fieldName: 'status', label: '状态', component: 'InputNumber' },
  ],
  showDefaultActions: false,
});
const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = modalApi.getData<PartyApi.PartyMember>();
    modalApi.lock();
    try {
      if (data?.id) {
        const detail = await getPartyMember(data.id);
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
      if (values.id) await updatePartyMember(values);
      else await createPartyMember(values);
      message.success('保存成功');
      await modalApi.close();
      emit('success');
    } finally { modalApi.unlock(); }
  },
});
</script>
<template>
  <Modal title="党员档案" class="w-2/5">
    <Form class="mx-4 mt-4" />
  </Modal>
</template>
