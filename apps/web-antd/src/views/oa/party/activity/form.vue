<script lang="ts" setup>
import type { PartyApi } from '#/api/oa/party';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPartyActivity,
  getPartyActivity,
  updatePartyActivity,
} from '#/api/oa/party';
import { $t } from '#/locales';

import { useFormSchema } from './data';

defineOptions({ name: 'PartyPartyActivityForm' });

const emit = defineEmits(['success']);
const formData = ref<PartyApi.PartyActivity>();

const getTitle = computed(() => {
  return formData.value?.id
    ? $t('ui.actionTitle.edit', ['组织生活'])
    : $t('ui.actionTitle.create', ['组织生活']);
});

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 100,
  },
  layout: 'horizontal',
  schema: useFormSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    modalApi.lock();
    const data = (await formApi.getValues()) as PartyApi.PartyActivity;
    try {
      await (formData.value?.id
        ? updatePartyActivity(data)
        : createPartyActivity(data));
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined;
      return;
    }
    const data = modalApi.getData() as PartyApi.PartyActivity | undefined;
    if (!data?.id) {
      await formApi.resetForm();
      return;
    }
    modalApi.lock();
    try {
      formData.value = await getPartyActivity(data.id);
      await formApi.setValues(formData.value);
    } finally {
      modalApi.unlock();
    }
  },
});
</script>

<template>
  <Modal :title="getTitle" class="w-[700px]">
    <Form class="mx-4" />
  </Modal>
</template>
