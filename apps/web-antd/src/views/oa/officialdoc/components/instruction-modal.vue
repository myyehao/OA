<script lang="ts" setup>
import type { OaOfficialDocInstructionApi } from '#/api/oa/officialdoc/instruction';

import { computed, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { formatDateTime } from '@vben/utils';

import { message, Radio, Spin, Textarea, Timeline } from 'ant-design-vue';

import {
  createInstruction,
  getInstructionList,
} from '#/api/oa/officialdoc/instruction';

defineOptions({ name: 'OaOfficialDocInstructionModal' });

const emit = defineEmits<{ success: [] }>();

const loading = ref(false);
const submitting = ref(false);
const instruction = ref(''); // 批示内容
const way = ref(1); // 批示方式：独立批阅
const list = ref<OaOfficialDocInstructionApi.OfficialDocInstruction[]>([]);

// 收文编号：由父组件通过 setData 传入
const receiveId = ref<number>();

const WAY_OPTIONS = [
  { label: '独立批阅', value: 1 },
  { label: '流程中批示', value: 0 },
  { label: '退回补充', value: 2 },
];

/** 批示方式名称 */
function getWayName(wayValue?: number) {
  return WAY_OPTIONS.find((item) => item.value === wayValue)?.label ?? '批阅';
}

/** 加载批示链 */
async function loadList() {
  if (!receiveId.value) {
    list.value = [];
    return;
  }
  loading.value = true;
  try {
    list.value = await getInstructionList(receiveId.value);
  } finally {
    loading.value = false;
  }
}

/** 提交批示 */
async function handleSubmit() {
  if (!receiveId.value) {
    return;
  }
  if (!instruction.value.trim()) {
    message.warning('请输入批示内容');
    return;
  }
  submitting.value = true;
  try {
    await createInstruction({
      receiveId: receiveId.value,
      instruction: instruction.value.trim(),
      way: way.value,
    });
    message.success('批示成功');
    instruction.value = '';
    await loadList();
    emit('success');
  } finally {
    submitting.value = false;
  }
}

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      instruction.value = '';
      way.value = 1;
      list.value = [];
      receiveId.value = undefined;
      return;
    }
    const data = modalApi.getData() as { id: number; receiveId?: number };
    receiveId.value = data?.receiveId ?? data?.id;
    loadList();
  },
});

// 对外暴露方法，供父组件调用
defineExpose({
  open: (data: { id: number; receiveId?: number }) => modalApi.setData(data).open(),
});

/** 批示链是否为空 */
const isEmpty = computed(() => list.value.length === 0);
</script>

<template>
  <Modal
    title="领导批阅"
    :confirm-loading="submitting"
    @confirm="handleSubmit"
  >
    <Spin :spinning="loading">
      <div class="mb-4">
        <div class="mb-2 text-sm font-medium">批示方式</div>
        <Radio.Group v-model:value="way">
          <Radio
            v-for="item in WAY_OPTIONS"
            :key="item.value"
            :value="item.value"
          >
            {{ item.label }}
          </Radio>
        </Radio.Group>
      </div>

      <div class="mb-4">
        <div class="mb-2 text-sm font-medium">批示内容</div>
        <Textarea
          v-model:value="instruction"
          :rows="4"
          :maxlength="2000"
          placeholder="请输入领导批示意见"
          show-count
        />
      </div>

      <div>
        <div class="mb-2 text-sm font-medium">批示留痕</div>
        <div
          v-if="isEmpty"
          class="py-4 text-center text-sm text-gray-400"
        >
          暂无批示记录
        </div>
        <Timeline v-else>
          <Timeline.Item
            v-for="item in list"
            :key="item.id"
          >
            <div class="text-sm font-medium">
              {{ item.instructionUserName ?? '未知' }}
              <span class="ml-2 text-xs text-gray-400">
                {{ getWayName(item.way) }}
              </span>
            </div>
            <div class="mt-1 text-sm">
              {{ item.instruction }}
            </div>
            <div class="mt-1 text-xs text-gray-400">
              {{ item.instructionTime ? formatDateTime(item.instructionTime) : '-' }}
            </div>
          </Timeline.Item>
        </Timeline>
      </div>
    </Spin>
  </Modal>
</template>
