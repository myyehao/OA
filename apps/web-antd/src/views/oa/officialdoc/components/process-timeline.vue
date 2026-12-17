<script lang="ts" setup>
import type { BpmProcessInstanceApi } from '#/api/bpm/processInstance';

import { ref, watch } from 'vue';

import { Spin } from 'ant-design-vue';

import { getApprovalDetail } from '#/api/bpm/processInstance';
import ProcessInstanceTimeline from '#/views/bpm/processInstance/detail/modules/time-line.vue';

defineOptions({ name: 'OaOfficialDocProcessTimeline' });

const props = defineProps<{
  /** 流程实例编号 */
  processInstanceId?: string;
  /** 紧凑模式：用于详情页内嵌展示 */
  embedded?: boolean;
}>();

const loading = ref(false);
const activityNodes = ref<BpmProcessInstanceApi.ApprovalNodeInfo[]>([]);

/** 加载流程实例 */
async function loadProcessInstance() {
  if (!props.processInstanceId) {
    activityNodes.value = [];
    return;
  }
  loading.value = true;
  try {
    const data = await getApprovalDetail({
      processInstanceId: props.processInstanceId,
    });
    activityNodes.value = data?.activityNodes ?? [];
  } catch (error) {
    // 流程实例可能已被清理，不阻断详情页展示
    console.error('[OA 公文] 加载审批进度失败', error);
    activityNodes.value = [];
  } finally {
    loading.value = false;
  }
}

watch(
  () => props.processInstanceId,
  () => {
    loadProcessInstance();
  },
  { immediate: true },
);
</script>

<template>
  <Spin :spinning="loading">
    <ProcessInstanceTimeline
      v-if="activityNodes.length > 0"
      :activity-nodes="activityNodes"
      :embedded="embedded"
    />
    <div v-else class="py-4 text-center text-sm text-gray-400">
      暂无审批进度记录
    </div>
  </Spin>
</template>
