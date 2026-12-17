<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message, Select, Spin } from 'ant-design-vue';

import { bindSealApply } from '#/api/oa/officialdoc/action';
import { getSealApplyPage } from '#/api/oa/seal/apply';

defineOptions({ name: 'OaOfficialDocBindSealModal' });

const emit = defineEmits<{ success: [] }>();

const submitting = ref(false);
const loading = ref(false);
const sealApplyId = ref<number>();
const options = ref<{ label: string; value: number }[]>([]);

// 发文编号：由父组件通过 setData 传入
const sendId = ref<number>();

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      sealApplyId.value = undefined;
      options.value = [];
      sendId.value = undefined;
      return;
    }
    const data = modalApi.getData() as { id: number; sealApplyId?: number };
    sendId.value = data?.id;
    sealApplyId.value = data?.sealApplyId;
    loadOptions();
  },
});

/** 加载可绑定的用印申请 */
async function loadOptions() {
  loading.value = true;
  try {
    const result = await getSealApplyPage({ pageNo: 1, pageSize: 100 });
    options.value = (result?.list ?? []).map((item) => ({
      label: `${item.no ?? ''} ${item.reason ?? ''}（${item.sealName ?? '-'}）`,
      value: item.id!,
    }));
  } finally {
    loading.value = false;
  }
}

/** 确认绑定 */
async function handleConfirm() {
  if (!sendId.value) {
    return;
  }
  if (!sealApplyId.value) {
    message.warning('请选择用印申请');
    return;
  }
  submitting.value = true;
  try {
    await bindSealApply(sendId.value, sealApplyId.value);
    message.success('绑定用印申请成功');
    modalApi.close();
    emit('success');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <Modal
    title="绑定用印申请"
    :confirm-loading="submitting"
    @confirm="handleConfirm"
  >
    <Spin :spinning="loading">
      <div class="mb-2 text-sm font-medium">用印申请</div>
      <Select
        v-model:value="sealApplyId"
        class="w-full"
        show-search
        option-filter-prop="label"
        :options="options"
        placeholder="请选择需要绑定的用印申请"
      />
      <div class="mt-2 text-xs text-gray-400">
        绑定后，公文印发前必须完成该用印申请的实际用印。
      </div>
    </Spin>
  </Modal>
</template>
