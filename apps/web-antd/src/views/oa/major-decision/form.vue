<script lang="ts" setup>
import type { MajorApi } from '#/api/oa/party';
import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { createMajorDecision, updateMajorDecision, getMajorDecision } from '#/api/oa/party';
defineOptions({ name: 'OaMajorDecisionForm' });
const emit = defineEmits(['success']);
const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' } }, layout: 'horizontal',
  schema: [ { fieldName: 'id', component: 'Input', dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'title', label: '决策事项名称', component: 'Input' },
    { fieldName: 'category', label: '类别', component: 'InputNumber' },
    { fieldName: 'status', label: '状态', component: 'InputNumber' }, ],
  showDefaultActions: false,
});
const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen){ if(!isOpen) return; const d=modalApi.getData<MajorApi.MajorDecision>(); modalApi.lock(); try{ if(d?.id){ const detail=await getMajorDecision(d.id); await formApi.setValues(detail); } else { await formApi.resetForm(); } } finally { modalApi.unlock(); } },
  async onConfirm(){ const { valid }=await formApi.validate(); if(!valid) return; modalApi.lock(); try{ const v=await formApi.getValues(); if(v.id) await updateMajorDecision(v); else await createMajorDecision(v); message.success('保存成功'); await modalApi.close(); emit('success'); } finally { modalApi.unlock(); } },
});
</script>
<template><Modal title="三重一大决策" class="w-2/5"><Form class="mx-4 mt-4" /></Modal></template>
