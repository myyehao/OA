<script lang="ts" setup>
import type { OaOfficialDocReceiveApi } from '#/api/oa/officialdoc/receive';

import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';
import { parseId } from '@vben/utils';

import { Button, Card, message, Spin } from 'ant-design-vue';

import { readOfficialDocReceive } from '#/api/oa/officialdoc/action';
import { getOfficialDocReceive } from '#/api/oa/officialdoc/receive';
import { useDescription } from '#/components/description';
import { FilePreview } from '#/components/file-preview';
import { FileUpload } from '#/components/upload';

import ArchiveModalComponent from '../../components/archive-modal.vue';
import InstructionModalComponent from '../../components/instruction-modal.vue';
import ProcessTimeline from '../../components/process-timeline.vue';
import SendDetailContent from '../../send/detail/index.vue';
import { useDetailSchema } from '../data';

defineOptions({ name: 'OaOfficialDocReceiveBusinessDetail' });

const props = defineProps<{ id?: number | string }>();
const route = useRoute();
const router = useRouter();
const loading = ref(false); // 详情加载状态
const detail = ref<OaOfficialDocReceiveApi.OfficialDocReceive>({}); // 公文详情

const [Descriptions] = useDescription({
  bordered: true,
  column: 2,
  schema: useDetailSchema(),
});

const [SendDetailModal, sendDetailModalApi] = useVbenModal();
const [InstructionModal, instructionModalApi] = useVbenModal({
  connectedComponent: InstructionModalComponent,
  destroyOnClose: true,
});
const [ArchiveModal, archiveModalApi] = useVbenModal({
  connectedComponent: ArchiveModalComponent,
  destroyOnClose: true,
});

/** 查看关联发文 */
function openSendDetail() {
  sendDetailModalApi.open();
}

/** 领导批阅 */
function handleInstruction() {
  instructionModalApi.setData({ receiveId: detail.value.id }).open();
}

/** 阅办签收 */
async function handleRead() {
  await readOfficialDocReceive(detail.value.id!);
  message.success('阅办签收成功');
  await getInfo();
}

/** 归档收文 */
function handleArchive() {
  archiveModalApi.setData({ id: detail.value.id, businessType: 2 }).open();
}

/** 跳转流程详情页查看完整审批记录 */
function handleProcessDetail() {
  if (!detail.value.processInstanceId) {
    return;
  }
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: { id: detail.value.processInstanceId, ...(route.path.startsWith('/portal/') ? { from: 'portal' } : {}) },
  });
}

/** 查询详情 */
async function getInfo() {
  const id = parseId(props.id || route.query.id);
  if (!id) {
    return;
  }
  loading.value = true;
  try {
    detail.value = await getOfficialDocReceive(id);
  } finally {
    loading.value = false;
  }
}

/** 初始化及切换公文 */
watch(
  () => props.id || route.query.id,
  () => {
    getInfo();
  },
  { immediate: true },
);
</script>

<template>
  <Spin :spinning="loading">
    <div class="mb-[16px] flex items-center gap-2">
      <Button
        v-if="detail.processInstanceId"
        @click="handleProcessDetail"
      >
        审批进度
      </Button>
      <Button
        v-if="detail.id"
        v-access:code="['oa:officialdoc-instruction:create']"
        type="primary"
        @click="handleInstruction"
      >
        领导批阅
      </Button>
      <Button
        v-if="detail.receiveType === 2 && detail.readStatus !== 1"
        v-access:code="['oa:officialdoc-receive:read']"
        @click="handleRead"
      >
        阅办签收
      </Button>
      <Button
        v-if="detail.handleStatus === 3 && detail.archiveStatus !== 1"
        v-access:code="['oa:officialdoc-receive:archive']"
        @click="handleArchive"
      >
        归档
      </Button>
    </div>
    <Descriptions :data="detail">
      <template #fileUrls="{ data }">
        <FileUpload
          v-if="data?.fileUrls?.length"
          :model-value="data.fileUrls"
          disabled
          multiple
        />
        <span v-else>-</span>
      </template>
      <template #formalFileUrl="{ data }">
        <FileUpload
          v-if="data?.formalFileUrl"
          :model-value="data.formalFileUrl"
          disabled
        />
        <span v-else>-</span>
      </template>
      <template #sendDoc>
        <Button type="link" @click="openSendDetail">查看关联发文</Button>
      </template>
    </Descriptions>

    <!-- 正式公文预览 -->
    <FilePreview
      v-if="detail.formalFileUrl"
      class="mt-[16px]"
      :url="detail.formalFileUrl"
      downloadable
    />

    <!-- 审批进度 -->
    <Card
      v-if="detail.processInstanceId"
      class="mt-[16px]"
      title="审批进度"
    >
      <ProcessTimeline
        :process-instance-id="detail.processInstanceId"
        embedded
      />
    </Card>

    <!-- 领导批示留痕 -->
    <Card
      v-if="detail.instruction"
      class="mt-[16px]"
      title="领导批示"
    >
      <div class="whitespace-pre-wrap text-sm">
        {{ detail.instruction }}
      </div>
    </Card>

    <!-- 关联发文详情弹窗 -->
    <SendDetailModal
      title="公文发文详情"
      class="w-2/3"
      :show-cancel-button="false"
      :show-confirm-button="false"
    >
      <SendDetailContent
        v-if="detail.sendId"
        :id="detail.sendId"
        :key="detail.sendId"
      />
    </SendDetailModal>

    <!-- 领导批阅弹窗 -->
    <InstructionModal @success="getInfo" />
    <!-- 归档弹窗 -->
    <ArchiveModal @success="getInfo" />
  </Spin>
</template>
