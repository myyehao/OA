<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { DatePicker, message, Textarea, Timeline } from 'ant-design-vue';

import { createSupervise, getSuperviseList } from '#/api/oa/officialdoc/action';

defineOptions({ name: 'OaOfficialDocSuperviseModal' });

const emit = defineEmits<{ success: [] }>();

const submitting = ref(false);
const loading = ref(false);
const content = ref(''); // 催办内容
const newDeadline = ref<string>(); // 延期后的办理期限
const list = ref<any[]>([]); // 督办记录

// 收文编号：由父组件通过 setData 传入
const receiveId = ref<number>();
// 原办理期限
const deadlineTime = ref<string>();

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      content.value = '';
      newDeadline.value = undefined;
      list.value = [];
      receiveId.value = undefined;
      deadlineTime.value = undefined;
      return;
    }
    const data = modalApi.getData() as {
      id: number;
      receiveId?: number;
      deadlineTime?: string;
    };
    receiveId.value = data?.receiveId ?? data?.id;
    deadlineTime.value = data?.deadlineTime;
    loadList();
  },
});

/** 加载督办记录 */
async function loadList() {
  if (!receiveId.value) {
    list.value = [];
    return;
  }
  loading.value = true;
  try {
    list.value = await getSuperviseList(receiveId.value);
  } finally {
    loading.value = false;
  }
}

/** 提交催办 */
async function handleSubmit() {
  if (!receiveId.value) {
    return;
  }
  submitting.value = true;
  try {
    await createSupervise({
      receiveId: receiveId.value,
      content: content.value?.trim() || undefined,
      newDeadline: newDeadline.value,
    });
    message.success('催办成功');
    modalApi.close();
    emit('success');
  } finally {
    submitting.value = false;
  }
}

/** 督办类型名称 */
function getTypeName(type?: number) {
  return { 0: '自动超期', 1: '人工催办', 2: '办理延期' }[type ?? 1];
}
</script>

<template>
  <Modal
    title="公文催办"
    :confirm-loading="submitting"
    @confirm="handleSubmit"
  >
    <div v-if="deadlineTime" class="mb-4 text-sm">
      <span class="text-gray-500">原办理期限：</span>
      <span class="font-medium">{{ deadlineTime }}</span>
    </div>

    <div class="mb-4">
      <div class="mb-2 text-sm font-medium">催办内容</div>
      <Textarea
        v-model:value="content"
        :rows="3"
        :maxlength="1000"
        placeholder="请输入催办意见，如：该件已临近办理期限，请尽快办理"
      />
    </div>

    <div class="mb-4">
      <div class="mb-2 text-sm font-medium">延期办理期限（可不填）</div>
      <DatePicker
        v-model:value="newDeadline"
        class="w-full"
        show-time
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
        placeholder="填写则同时调整办理期限"
      />
    </div>

    <div>
      <div class="mb-2 text-sm font-medium">督办记录</div>
      <div
        v-if="list.length === 0"
        class="py-4 text-center text-sm text-gray-400"
      >
        暂无督办记录
      </div>
      <Timeline v-else>
        <Timeline.Item
          v-for="item in list"
          :key="item.id"
        >
          <div class="text-sm font-medium">
            {{ item.superviseUserName ?? '系统' }}
            <span class="ml-2 text-xs text-gray-400">
              {{ getTypeName(item.type) }}
            </span>
          </div>
          <div
            v-if="item.content"
            class="mt-1 text-sm"
          >
            {{ item.content }}
          </div>
          <div class="mt-1 text-xs text-gray-400">
            {{ item.superviseTime }}
          </div>
        </Timeline.Item>
      </Timeline>
    </div>
  </Modal>
</template>
