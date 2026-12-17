<script lang="ts" setup>
import type { BpmProcessInstanceApi } from '#/api/bpm/processInstance';

import { computed, ref, watch } from 'vue';

import { Spin } from 'ant-design-vue';

import { getProcessInstance } from '#/api/bpm/processInstance';
import ProcessInstanceTimeline from '#/views/bpm/processInstance/detail/modules/time-line.vue';

defineOptions({ name: 'OaOfficialDocProcessTimeline' });

const props = defineProps<{
  /** 流程实例编号 */
  processInstanceId?: string;
  /** 紧凑模式：用于详情页内嵌展示 */
  embedded?: boolean;
}>();

const loading = ref(false);
const processInstance = ref<BpmProcessInstanceApi.ProcessInstance>();

/** 审批节点信息，来源于流程实例的节点视图 */
const activityNodes = computed<BpmProcessInstanceApi.ApprovalNodeInfo[]>(
  () => processInstance.value?.activityNodes ?? [],
);

/** 加载流程实例 */
async function loadProcessInstance() {
  if (!props.processInstanceId) {
    processInstance.value = undefined;
    return;
  }
  loading.value = true;
  try {
    processInstance.value = await getProcessInstance(
      Number(props.processInstanceId),
    );
  } catch (error) {
    // 流程实例可能已被清理，不阻断详情页展示
    console.error('[OA 公文] 加载审批进度失败', error);
    processInstance.value = undefined;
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
