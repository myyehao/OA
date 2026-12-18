<script lang="ts" setup>
import type { OaOfficialDocSendApi } from '#/api/oa/officialdoc/send';
import type { OaOfficialDocTemplateApi } from '#/api/oa/officialdoc/template';

import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';
import { BpmProcessInstanceStatus } from '@vben/constants';
import { useUserStore } from '@vben/stores';
import { parseId } from '@vben/utils';

import { Button, Card, message, Spin } from 'ant-design-vue';

import {
  generateFormalFile,
  issueOfficialDocSend,
} from '#/api/oa/officialdoc/action';
import { getOfficialDocSend } from '#/api/oa/officialdoc/send';
import { getOfficialDocTemplate } from '#/api/oa/officialdoc/template';
import { useDescription } from '#/components/description';
import { FileUpload } from '#/components/upload';

import ArchiveModalComponent from '../../components/archive-modal.vue';
import BindSealModalComponent from '../../components/bind-seal-modal.vue';
import OfficialDocPreview from '../../components/preview.vue';
import ProcessTimeline from '../../components/process-timeline.vue';
import { useDetailSchema } from '../data';
import Form from '../modules/form.vue';

defineOptions({ name: 'OaOfficialDocSendBusinessDetail' });

const props = defineProps<{ id?: number | string }>();
const route = useRoute();
const router = useRouter();
const userStore = useUserStore(); // 当前用户
const loading = ref(false); // 详情加载状态
const detail = ref<OaOfficialDocSendApi.OfficialDocSend>({}); // 公文详情
const template = ref<OaOfficialDocTemplateApi.OfficialDocTemplate>(); // 套红模板

const [Descriptions] = useDescription({
  bordered: true,
  column: 2,
  schema: useDetailSchema(),
});

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [ArchiveModal, archiveModalApi] = useVbenModal({
  connectedComponent: ArchiveModalComponent,
  destroyOnClose: true,
});

const [BindSealModal, bindSealModalApi] = useVbenModal({
  connectedComponent: BindSealModalComponent,
  destroyOnClose: true,
});

/** 编辑未提交的草稿公文 */
function handleEdit() {
  formModalApi.setData({ id: detail.value.id }).open();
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

/** 印发公文 */
async function handleIssue() {
  try {
    await confirm('确认印发该公文？印发后将生成主送、抄送部门的收文记录。');
  } catch {
    return;
  }
  await issueOfficialDocSend(detail.value.id!);
  message.success('印发成功');
  await getInfo();
}

/** 归档公文 */
function handleArchive() {
  archiveModalApi.setData({ id: detail.value.id }).open();
}

/** 绑定用印申请 */
function handleBindSeal() {
  bindSealModalApi
    .setData({ id: detail.value.id, sealApplyId: detail.value.sealApplyId })
    .open();
}

/** 生成正式文件（红头文件） */
async function handleGenerateFormalFile() {
  const url = await generateFormalFile(detail.value.id!);
  if (!url) {
    message.error('正式文件生成失败');
    return;
  }
  message.success('正式文件生成成功');
  await getInfo();
  window.open(url, '_blank');
}

/** 查询详情 */
async function getInfo() {
  const id = parseId(props.id || route.query.id);
  if (!id) {
    return;
  }
  loading.value = true;
  try {
    detail.value = await getOfficialDocSend(id);
    template.value = detail.value.templateId
      ? await getOfficialDocTemplate(detail.value.templateId)
      : undefined;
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
        v-if="
          detail.status === BpmProcessInstanceStatus.NOT_START &&
          detail.creator === String(userStore.userInfo?.id)
        "
        v-access:code="['oa:officialdoc-send:update']"
        type="primary"
        @click="handleEdit"
      >
        编辑公文
      </Button>
      <Button
        v-if="detail.processInstanceId"
        @click="handleProcessDetail"
      >
        审批进度
      </Button>
      <Button
        v-if="
          detail.status === BpmProcessInstanceStatus.APPROVE &&
          detail.issueStatus !== 1
        "
        v-access:code="['oa:officialdoc-send:issue']"
        type="primary"
        @click="handleIssue"
      >
        印发
      </Button>
      <Button
        v-if="detail.issueStatus === 1 && detail.archiveStatus !== 1"
        v-access:code="['oa:officialdoc-send:archive']"
        @click="handleArchive"
      >
        归档
      </Button>
      <Button
        v-if="
          [BpmProcessInstanceStatus.NOT_START, BpmProcessInstanceStatus.RUNNING].includes(
            detail.status!,
          ) && detail.creator === String(userStore.userInfo?.id)
        "
        v-access:code="['oa:officialdoc-send:bind-seal']"
        @click="handleBindSeal"
      >
        {{ detail.sealApplyId ? '重新绑定用印' : '绑定用印' }}
      </Button>
      <Button
        v-access:code="['oa:officialdoc-send:formal-file']"
        @click="handleGenerateFormalFile"
      >
        生成正式文件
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
    </Descriptions>
    <OfficialDocPreview
      v-if="detail.id"
      :document="detail"
      :template="template"
    />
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
  </Spin>
  <FormModal @success="getInfo" />
  <ArchiveModal @success="getInfo" />
  <BindSealModal @success="getInfo" />
</template>
