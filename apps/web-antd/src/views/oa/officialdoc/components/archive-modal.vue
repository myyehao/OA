<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { InputNumber, message } from 'ant-design-vue';

import {
  archiveOfficialDocReceive,
  archiveOfficialDocSend,
} from '#/api/oa/officialdoc/action';

defineOptions({ name: 'OaOfficialDocArchiveModal' });

const emit = defineEmits<{ success: [] }>();

const submitting = ref(false);
const retentionYears = ref<number>(30); // 保管期限（年）

const [Modal, modalApi] = useVbenModal({
  onConfirm: handleConfirm,
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      retentionYears.value = 30;
    }
  },
});

/** 确认归档 */
async function handleConfirm() {
  // businessType：1发文 2收文，用于选择归档接口
  const data = modalApi.getData() as { id: number; businessType?: number };
  if (!data?.id) {
    return;
  }
  submitting.value = true;
  try {
    if (data.businessType === 2) {
      await archiveOfficialDocReceive(data.id, retentionYears.value ?? 0);
    } else {
      await archiveOfficialDocSend(data.id, retentionYears.value ?? 0);
    }
    message.success('归档成功');
    modalApi.close();
    emit('success');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <Modal
    title="归档公文"
    :confirm-loading="submitting"
    @confirm="handleConfirm"
  >
    <div class="mb-2 text-sm font-medium">保管期限（年）</div>
    <InputNumber
      v-model:value="retentionYears"
      class="w-full"
      :min="0"
      :max="100"
      placeholder="0 表示永久保管"
    />
    <div class="mt-2 text-xs text-gray-400">
      按国家档案管理规定，长期保存一般为 30 年，永久保存填 0。
    </div>
  </Modal>
</template>
