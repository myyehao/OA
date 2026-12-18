<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAccess } from '@vben/access';
import { confirm, useVbenModal } from '@vben/common-ui';

import { message, Modal } from 'ant-design-vue';

import { submitMeetingRoomBooking } from '#/api/oa/meetingroom/booking';
import { submitOfficialDocReceive } from '#/api/oa/officialdoc/receive';
import { submitOfficialDocSend } from '#/api/oa/officialdoc/send';
import { getNotice, type SystemNoticeApi } from '#/api/system/notice';
import { updateNotifyMessageRead } from '#/api/system/notify/message';
import AnnouncementDetail from '#/views/oa/announcement/list/modules/detail.vue';
import BookingDetail from '#/views/oa/meetingroom/booking/modules/detail.vue';
import BookingForm from '#/views/oa/meetingroom/booking/modules/form.vue';
import ReceiveDetail from '#/views/oa/officialdoc/receive/modules/detail.vue';
import ReceiveForm from '#/views/oa/officialdoc/receive/modules/form.vue';
import SendDetail from '#/views/oa/officialdoc/send/modules/detail.vue';
import SendForm from '#/views/oa/officialdoc/send/modules/form.vue';
import ScheduleDetail from '#/views/oa/schedule/list/modules/detail.vue';
import ScheduleForm from '#/views/oa/schedule/list/modules/form.vue';
import NotifyDetail from '#/views/system/notify/my/modules/detail.vue';

import { getModulePage } from '../api/modules';
import { getMailAccountList } from '../api/portal';
import AppIcon from '../components/AppIcon.vue';
import PortalTopbar from '../components/PortalTopbar.vue';
import { usePortalSession } from '../composables/usePortalSession';
import { canReadPage } from '../data/access';
import { businessKind, canEditBusiness } from '../data/business-actions';
import { homeNav } from '../data/mock';
import { findModule, type TabDef } from '../data/modules';
import { PORTAL_ROUTES } from '../data/routes';

const props = defineProps<{ moduleKey: string }>();
const route = useRoute();
const router = useRouter();
const { isRealSession, user } = usePortalSession();
const { hasAccessByCodes } = useAccess();

const module = computed(() => findModule(props.moduleKey));
const activeTabKey = ref('');
const activeTab = computed<TabDef | undefined>(() =>
  module.value?.tabs.find((tab) => tab.key === activeTabKey.value) ??
  module.value?.tabs[0],
);

const keyword = ref('');
const appliedKeyword = ref('');
const pageNo = ref(1);
const pageSize = 10;
const rows = ref<Record<string, string>[]>([]);
const rawRows = ref<any[]>([]);
const total = ref(0);
const loading = ref(false);
const loadError = ref('');
let requestId = 0;
const openingDetail = ref(false);
const boardDetail = ref<SystemNoticeApi.Notice>();
const boardVisible = ref(false);
const submitting = ref(false);

const [AnnouncementModal, announcementModalApi] = useVbenModal({ connectedComponent: AnnouncementDetail, destroyOnClose: true });
const [ScheduleModal, scheduleModalApi] = useVbenModal({ connectedComponent: ScheduleDetail, destroyOnClose: true });
const [ScheduleFormModal, scheduleFormModalApi] = useVbenModal({ connectedComponent: ScheduleForm, destroyOnClose: true });
const [NotifyModal, notifyModalApi] = useVbenModal({ connectedComponent: NotifyDetail, destroyOnClose: true });
const refreshOnDetailClose = (isOpen: boolean) => { if (!isOpen) void load(); };
const [SendDetailModal, sendDetailApi] = useVbenModal({ connectedComponent: SendDetail, destroyOnClose: true, onOpenChange: refreshOnDetailClose });
const [ReceiveDetailModal, receiveDetailApi] = useVbenModal({ connectedComponent: ReceiveDetail, destroyOnClose: true, onOpenChange: refreshOnDetailClose });
const [BookingDetailModal, bookingDetailApi] = useVbenModal({ connectedComponent: BookingDetail, destroyOnClose: true });
const [SendFormModal, sendFormApi] = useVbenModal({ connectedComponent: SendForm, destroyOnClose: true });
const [ReceiveFormModal, receiveFormApi] = useVbenModal({ connectedComponent: ReceiveForm, destroyOnClose: true });
const [BookingFormModal, bookingFormApi] = useVbenModal({ connectedComponent: BookingForm, destroyOnClose: true });

const activeBusiness = computed(() => businessKind(props.moduleKey, activeTabKey.value));
const permissionPrefix = { send: 'oa:officialdoc-send', receive: 'oa:officialdoc-receive', booking: 'oa:meeting-room-booking' } as const;
const canCreate = computed(() => activeBusiness.value && hasAccessByCodes([`${permissionPrefix[activeBusiness.value]}:create`]));
const canCreateSchedule = computed(() => props.moduleKey === 'meeting' && activeTabKey.value === 'schedule' && hasAccessByCodes(['oa:schedule:create']));
const canViewProcessDetail = computed(() => hasAccessByCodes(['bpm:process-instance:query', 'bpm:task:query']));
const createLabel = computed(() => ({ send: '新建发文', receive: '登记收文', booking: '预订会议室' })[activeBusiness.value ?? 'send']);

function rawFor(row: Record<string, string>) {
  return rawRows.value.find((item) => String(item.id) === row.recordId);
}

function rowCanEdit(row: Record<string, string>) {
  const kind = activeBusiness.value;
  const raw = rawFor(row);
  return Boolean(kind && raw && hasAccessByCodes([`${permissionPrefix[kind]}:update`]) && canEditBusiness(kind, raw, user.value?.id));
}

function rowCanSubmit(row: Record<string, string>) {
  const kind = activeBusiness.value;
  const raw = rawFor(row);
  const action = kind === 'booking' ? 'create' : 'update';
  return Boolean(kind && raw && hasAccessByCodes([`${permissionPrefix[kind]}:${action}`]) && canEditBusiness(kind, raw, user.value?.id));
}

function openBusinessForm(row?: Record<string, string>) {
  const kind = activeBusiness.value;
  if (!kind || (row ? !rowCanEdit(row) : !canCreate.value)) return;
  const raw = row ? rawFor(row) : null;
  const api = kind === 'send' ? sendFormApi : kind === 'receive' ? receiveFormApi : bookingFormApi;
  api.setData(raw ? { id: raw.id } : null).open();
}

async function submitBusiness(row: Record<string, string>) {
  const kind = activeBusiness.value;
  const raw = rawFor(row);
  if (!kind || !raw || !rowCanSubmit(row) || submitting.value) return;
  submitting.value = true;
  try {
    try { await confirm(kind === 'booking' ? '确定提交这条会议室预订吗？' : '确认提交当前公文？'); } catch { return; }
    if (kind === 'send') await submitOfficialDocSend(raw.id);
    else if (kind === 'receive') await submitOfficialDocReceive(raw.id);
    else await submitMeetingRoomBooking(raw.id);
    message.success('提交成功');
    await load();
  } finally {
    submitting.value = false;
  }
}

const canOpenDetail = computed(() =>
  (props.moduleKey === 'notice' && ['board', 'message', 'received'].includes(activeTabKey.value)) ||
  (props.moduleKey === 'meeting' && ['schedule', 'shared'].includes(activeTabKey.value)) || Boolean(activeBusiness.value),
);

async function openDetail(row: Record<string, string>) {
  const raw = rawRows.value.find((item) => String(item.id) === row.recordId);
  if (!raw || !canOpenDetail.value || openingDetail.value) return;
  const id = Number(raw.id);
  if (!Number.isSafeInteger(id) || id <= 0) return;
  const currentRequest = requestId;
  if (activeBusiness.value) {
    const api = activeBusiness.value === 'send' ? sendDetailApi : activeBusiness.value === 'receive' ? receiveDetailApi : bookingDetailApi;
    api.setData({ id }).open();
    return;
  }
  if (props.moduleKey === 'meeting') {
    scheduleModalApi.setData({ id }).open();
    return;
  }
  if (activeTabKey.value === 'received') {
    announcementModalApi.setData({ id, markAsRead: true }).open();
    return;
  }
  openingDetail.value = true;
  try {
    if (activeTabKey.value === 'board') {
      const notice = await getNotice(id);
      if (currentRequest !== requestId) return;
      boardDetail.value = notice;
      boardVisible.value = true;
    } else if (activeTabKey.value === 'message') {
      if (!raw.readStatus) {
        try {
          await updateNotifyMessageRead([id]);
          raw.readStatus = true;
          row.step = '已读';
          window.dispatchEvent(new Event('portal-notification-read'));
        } catch {
          message.warning('站内信已打开，但未能标记已读');
        }
      }
      if (currentRequest !== requestId) return;
      notifyModalApi.setData(raw).open();
    }
  } catch {
    message.error('详情加载失败，请重试');
  } finally {
    openingDetail.value = false;
  }
}

function openRequestedDetail() {
  const id = typeof route.query.id === 'string' ? route.query.id : '';
  if (!id || !canOpenDetail.value || loading.value) return;
  const row = rows.value.find((item) => item.recordId === id);
  // 消费详情参数，避免刷新或切换页面时重复打开。
  const query = { ...route.query };
  delete query.id;
  void router.replace({ query });
  if (row) void openDetail(row);
  else message.warning('该记录不在当前列表中，请刷新后重试');
}

async function load() {
  const tab = activeTab.value;
  if (!tab) return;
  const currentRequest = ++requestId;
  if (!isRealSession.value) {
    rows.value = [];
    rawRows.value = [];
    total.value = 0;
    loading.value = false;
    loadError.value = '登录门户后可查看本系统数据';
    return;
  }
  if (!canReadPage(tab.endpoint, hasAccessByCodes)) {
    rows.value = [];
    rawRows.value = [];
    total.value = 0;
    loading.value = false;
    loadError.value = '当前账号未开通此栏目';
    return;
  }
  loading.value = true;
  loadError.value = '';
  try {
    let accountId: number | undefined;
    if (props.moduleKey === 'mail') {
      const accounts = await getMailAccountList();
      if (currentRequest !== requestId) return;
      accountId = (accounts.find((account) => account.defaultStatus) ?? accounts[0])?.id;
      if (!accountId) {
        rows.value = [];
        rawRows.value = [];
        total.value = 0;
        loadError.value = '尚未绑定邮箱账号';
        return;
      }
    }
    const page = await getModulePage(tab.endpoint, {
      ...tab.params,
      ...(accountId ? { accountId } : {}),
      ...(tab.search && appliedKeyword.value ? { [tab.search.field]: appliedKeyword.value } : {}),
      pageNo: pageNo.value,
      pageSize,
    });
    if (currentRequest !== requestId) return;
    rawRows.value = page.list ?? [];
    rows.value = rawRows.value.map((row) => ({
      ...tab.map(row),
      recordId: row.id == null ? '' : String(row.id),
    }));
    total.value = page.total ?? rows.value.length;
  } catch (error) {
    if (currentRequest !== requestId) return;
    rows.value = [];
    rawRows.value = [];
    total.value = 0;
    loadError.value = `接口暂不可用：${(error as Error).message}`;
  } finally {
    if (currentRequest === requestId) {
      loading.value = false;
      if (!loadError.value) openRequestedDetail();
    }
  }
}

function selectTab(key: string) {
  if (key === activeTabKey.value) return;
  const query = { ...route.query };
  query.tab = key;
  delete query.id;
  void router.replace({ query });
}

function goPage(page: number) {
  pageNo.value = page;
  rows.value = [];
  rawRows.value = [];
  void load();
}

function search() {
  if (!activeTab.value?.search) return;
  appliedKeyword.value = keyword.value.trim();
  keyword.value = appliedKeyword.value;
  pageNo.value = 1;
  rows.value = [];
  rawRows.value = [];
  void load();
}

function clearSearch() {
  keyword.value = '';
  if (activeTab.value?.search && appliedKeyword.value) {
    appliedKeyword.value = '';
    pageNo.value = 1;
    rows.value = [];
    rawRows.value = [];
    void load();
  }
}

const visibleRows = computed(() => {
  if (activeTab.value?.search) return rows.value;
  const key = keyword.value.trim().toLowerCase();
  if (!key) return rows.value;
  return rows.value.filter((row) =>
    activeTab.value?.columns.some((column) =>
      (row[column.key] ?? '').toLowerCase().includes(key),
    ),
  );
});

const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize)));
const pageNumbers = computed(() => {
  const start = Math.max(1, Math.min(pageNo.value - 2, pageCount.value - 4));
  return Array.from({ length: Math.min(5, pageCount.value) }, (_, index) => start + index);
});

watch(
  () => [props.moduleKey, String(route.query.tab ?? '')],
  () => {
    const requested = String(route.query.tab ?? '');
    activeTabKey.value =
      module.value?.tabs.some((tab) => tab.key === requested)
        ? requested
        : (module.value?.tabs[0]?.key ?? '');
    pageNo.value = 1;
    keyword.value = '';
    appliedKeyword.value = '';
    rows.value = [];
    rawRows.value = [];
    total.value = 0;
    void load();
  },
  { immediate: true },
);

watch(() => route.query.id, () => openRequestedDetail());

</script>

<template>
  <div class="portal-module">
    <PortalTopbar :nav="homeNav" />
    <AnnouncementModal @read="load" />
    <ScheduleModal @edit="(id: number) => scheduleFormModalApi.setData({ id }).open()" />
    <ScheduleFormModal @success="load" />
    <NotifyModal />
    <SendDetailModal />
    <ReceiveDetailModal />
    <BookingDetailModal />
    <SendFormModal @success="load" />
    <ReceiveFormModal @success="load" />
    <BookingFormModal @success="load" />
    <Modal v-model:open="boardVisible" :title="boardDetail?.title || '通知公告'" :footer="null" @after-close="boardDetail = undefined">
      <div v-dompurify-html="boardDetail?.content || ''" class="portal-notice-content"></div>
    </Modal>
    <main class="wrap">
      <div class="mod-head">
        <div>
          <h1>{{ module?.title ?? '模块' }}</h1>
          <p>{{ module?.desc }}</p>
        </div>
        <a class="btn-line" :href="PORTAL_ROUTES.home">返回门户首页</a>
      </div>

      <section class="card mod-card">
        <div class="tabs mod-tabs">
          <button
            v-for="tab in module?.tabs ?? []"
            :key="tab.key"
            :class="{ on: activeTab?.key === tab.key }"
            :title="canReadPage(tab.endpoint, hasAccessByCodes) ? tab.label : `${tab.label}（未开通）`"
            @click="selectTab(tab.key)"
          >
{{ tab.label }}
</button>
          <span class="tabs-tools">
            <button title="刷新" aria-label="刷新" @click="load"><AppIcon name="tabler-refresh-outline" size="sm" /></button>
          </span>
        </div>

        <div class="mod-filter">
          <button v-if="canCreate" type="button" class="btn-solid" @click="openBusinessForm()">{{ createLabel }}</button>
          <button v-if="canCreateSchedule" type="button" class="btn-solid" @click="scheduleFormModalApi.setData(null).open()">新建日程</button>
          <label class="mod-search">
            <AppIcon name="tabler-search-outline" size="sm" />
            <input v-model="keyword" type="search" :placeholder="activeTab?.search ? `搜索${activeTab.search.label}` : '筛选本页结果'" :aria-label="activeTab?.search ? `搜索${activeTab.search.label}` : '筛选本页结果'" @keydown.enter="search" />
          </label>
          <button v-if="activeTab?.search" type="button" class="btn-solid" @click="search">搜索</button>
          <button class="btn-text" @click="clearSearch">清除</button>
          <span class="mod-count">共 {{ total }} 条<template v-if="!activeTab?.search && keyword.trim() && !loading">，本页匹配 {{ visibleRows.length }} 条</template></span>
        </div>
        <div v-if="props.moduleKey === 'approval' && activeTabKey === 'copy' && !canViewProcessDetail" class="portal-permission-note">当前账号可查看抄送列表，查看流程详情需相应权限。</div>

        <div class="mod-table-scroll">
        <table class="dt mod-table">
          <thead>
            <tr>
              <th
                v-for="col in activeTab?.columns ?? []"
                :key="col.key"
                :style="col.width ? { width: col.width } : undefined"
              >
{{ col.label }}
</th>
              <th v-if="activeBusiness" style="width: 140px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in visibleRows" :key="index">
              <td
                v-for="col in activeTab?.columns ?? []"
                :key="col.key"
                :class="{ 'mod-title': col.key === 'title' }"
              >
<RouterLink v-if="col.key === 'title' && row.detailPath && (props.moduleKey !== 'approval' || canViewProcessDetail)" :to="row.detailPath">{{ row[col.key] ?? '—' }}</RouterLink><button v-else-if="col.key === 'title' && row.recordId && canOpenDetail" type="button" class="mod-detail-link" :disabled="openingDetail" @click="openDetail(row)">{{ row[col.key] ?? '—' }}</button><template v-else>{{ row[col.key] ?? '—' }}</template>
</td>
              <td v-if="activeBusiness">
                <button v-if="rowCanEdit(row)" type="button" class="mod-detail-link" @click="openBusinessForm(row)">编辑</button>
                <button v-if="rowCanSubmit(row)" type="button" class="mod-detail-link" style="margin-left: 12px" :disabled="submitting" @click="submitBusiness(row)">提交</button>
              </td>
            </tr>
            <tr v-if="visibleRows.length === 0">
              <td :colspan="(activeTab?.columns.length ?? 1) + (activeBusiness ? 1 : 0)" class="mod-empty">
                {{ loading ? '加载中…' : (loadError || (!activeTab?.search && keyword.trim() && total > 0 ? '本页无匹配结果' : '暂无数据')) }}
              </td>
            </tr>
          </tbody>
        </table>
        </div>

        <div class="pager mod-pager">
          <button :disabled="pageNo <= 1" @click="goPage(pageNo - 1)">上一页</button>
          <button
            v-for="page in pageNumbers"
            :key="page"
            :class="{ on: page === pageNo }"
            @click="goPage(page)"
          >
{{ page }}
</button>
          <button :disabled="pageNo >= pageCount" @click="goPage(pageNo + 1)">下一页</button>
          <span class="mod-page-info">第 {{ pageNo }} / {{ pageCount }} 页</span>
        </div>
      </section>
    </main>
  </div>
</template>
