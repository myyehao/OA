<script setup lang="ts">
import type { DocRow, FlowItem } from '../data/mock';

import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useAccess } from '@vben/access';
import { useVbenModal } from '@vben/common-ui';

import ScheduleDetail from '#/views/oa/schedule/list/modules/detail.vue';
import ScheduleForm from '#/views/oa/schedule/list/modules/form.vue';

import {
  flowCategory,
  formatDate,
  getAvailableProcessDefinitionList,
  getDoneTaskPage,
  getMailAccountList,
  getMailMessagePage,
  getMyNotifyMessagePage,
  getPortalSchedules,
  getProcessInstanceCopyPage,
  getReceivedAnnouncementPage,
  getTodoTaskPage,
} from '../api/portal';
import AppIcon from '../components/AppIcon.vue';
import PortalTopbar from '../components/PortalTopbar.vue';
import { usePortalSession } from '../composables/usePortalSession';
import { useToast } from '../composables/useToast';
import { agendaItems, agendaRange } from '../data/agenda';
import { processDetailPath } from '../data/links';
import { loadSections } from '../data/load-sections';
import { homeNav } from '../data/mock';
import { announcementNews, mergeNews, messageNews, type NewsItem } from '../data/news';
import { PORTAL_ROUTES } from '../data/routes';

const { toast } = useToast();
const { isRealSession } = usePortalSession();
const router = useRouter();
const { hasAccessByCodes } = useAccess();
const [ScheduleModal, scheduleModalApi] = useVbenModal({ connectedComponent: ScheduleDetail, destroyOnClose: true });
const [ScheduleFormModal, scheduleFormModalApi] = useVbenModal({ connectedComponent: ScheduleForm, destroyOnClose: true });
const iconSprite = '/portal-icons.svg';

type DocKey = 'mine' | 'reading' | 'todo';
const activeTab = ref<DocKey>('todo');
const counts = ref<Record<DocKey, null | number>>({ todo: null, reading: null, mine: null });
const docRows = ref<Record<DocKey, DocRow[]>>({ todo: [], reading: [], mine: [] });
const flowItems = ref<(FlowItem & { id: string })[]>([]);
const inboxCount = ref<null | number>(null);
const mailAccountBound = ref<boolean | null>(null);
const loading = ref(false);
const loadError = ref('');
const failedSections = ref<string[]>([]);
const agenda = ref<ReturnType<typeof agendaItems>>([]);
const announcements = ref<NewsItem[]>([]);
const messages = ref<NewsItem[]>([]);
const newsItems = computed(() => mergeNews(announcements.value, messages.value));
const docAccess = computed<Record<DocKey, boolean>>(() => ({
  todo: hasAccessByCodes(['bpm:task:query']),
  mine: hasAccessByCodes(['bpm:task:query']),
  reading: hasAccessByCodes(['bpm:process-instance-cc:query']),
}));
const canReadAnnouncements = computed(() => hasAccessByCodes(['oa:announcement:query']));
const canReadMail = computed(() => hasAccessByCodes(['oa:mail-account:query']));
const canReadSchedule = computed(() => hasAccessByCodes(['oa:schedule:query']));
const canStartProcess = computed(() => hasAccessByCodes(['bpm:process-instance:query']) && router.hasRoute('BpmProcessInstanceCreate'));
const canViewProcessDetail = computed(() => hasAccessByCodes(['bpm:process-instance:query', 'bpm:task:query']));
const countLabel = (key: DocKey) => docAccess.value[key] ? (counts.value[key] ?? '—') : '未开通';
const docTabs = computed(() => [
  { key: 'todo', label: `待办事项(${countLabel('todo')})` },
  { key: 'reading', label: `抄送我的(${countLabel('reading')})` },
  { key: 'mine', label: `已办事项(${countLabel('mine')})` },
] as { key: DocKey; label: string }[]);
const rows = computed(() => docRows.value[activeTab.value]);
const activeListPath = computed(() => {
  const tab = { todo: 'todo', reading: 'copy', mine: 'done' }[activeTab.value];
  return `${PORTAL_ROUTES.approval}?tab=${tab}`;
});

function isMarked(title: string) {
  return title.includes('【督查督办】') || title.includes('【事务审批】');
}

function openTab(key: DocKey, message: string) {
  activeTab.value = key;
  toast(message);
}

/** 各栏目独立加载，单个接口失败不影响其他工作信息。 */
async function loadPortalData() {
  if (loading.value) return;
  if (!isRealSession.value) { loadError.value = '请登录后查看工作信息'; return; }
  loading.value = true;
  loadError.value = '';
  failedSections.value = [];
  function loadSection(label: string, run: () => Promise<void>) {
    return { label, run };
  }
  const failures = await loadSections([
    loadSection('待办事项', async () => {
      if (!docAccess.value.todo) { counts.value.todo = null; docRows.value.todo = []; return; }
      const todo = await getTodoTaskPage(1, 6);
      counts.value.todo = todo.total;
      docRows.value.todo = todo.list.map((task) => ({
        title: `【${task.processInstance?.name ?? '流程'}】${task.name}`,
        owner: task.processInstance?.startUser?.nickname ?? '—',
        date: formatDate(task.createTime),
        step: task.name,
        pill: 'blue',
        path: processDetailPath(task.processInstance?.id ?? task.processInstanceId, task.id)
          ?? PORTAL_ROUTES.approval + '?tab=todo',
      }));
    }),
    loadSection('抄送我的', async () => {
      if (!docAccess.value.reading) { counts.value.reading = null; docRows.value.reading = []; return; }
      const copies = await getProcessInstanceCopyPage(1, 6);
      counts.value.reading = copies.total;
      docRows.value.reading = copies.list.map((copy) => ({
        title: `【抄送】${copy.processInstanceName}`,
        owner: copy.startUser?.nickname ?? copy.createUser?.nickname ?? '—',
        date: formatDate(copy.createTime),
        step: '抄送',
        pill: 'blue',
        path: processDetailPath(copy.processInstanceId, undefined, copy.activityId)
          ?? PORTAL_ROUTES.approval + '?tab=copy',
      }));
    }),
    loadSection('已办事项', async () => {
      if (!docAccess.value.mine) { counts.value.mine = null; docRows.value.mine = []; return; }
      const done = await getDoneTaskPage(1, 6);
      counts.value.mine = done.total;
      docRows.value.mine = done.list.map((task) => ({
        title: `【${task.processInstance?.name ?? '流程'}】${task.name}`,
        owner: task.processInstance?.startUser?.nickname ?? '—',
        date: formatDate(task.createTime),
        step: '已办',
        path: processDetailPath(task.processInstance?.id ?? task.processInstanceId, task.id)
          ?? PORTAL_ROUTES.approval + '?tab=done',
      }));
    }),
    loadSection('流程列表', async () => {
      const definitions = await getAvailableProcessDefinitionList();
      const colors: FlowItem['color'][] = ['y', 'g', 'r', 'b'];
      flowItems.value = definitions.slice(0, 9).map((definition, index) => ({
        id: definition.id,
        name: definition.name,
        category: flowCategory(definition.key, definition.category),
        color: colors[index % colors.length]!,
      }));
    }),
    loadSection('公告', async () => {
      if (!canReadAnnouncements.value) { announcements.value = []; return; }
      const notices = await getReceivedAnnouncementPage(1, 4);
      announcements.value = notices.list.map(announcementNews);
    }),
    loadSection('站内信', async () => {
      const page = await getMyNotifyMessagePage(1, 4);
      messages.value = page.list.map(messageNews);
    }),
    loadSection('收件箱', async () => {
      if (!canReadMail.value) { inboxCount.value = null; mailItems.value = []; mailAccountBound.value = null; return; }
      const accounts = await getMailAccountList();
      const account = accounts.find((item) => item.defaultStatus) ?? accounts[0];
      if (!account?.id) {
        inboxCount.value = 0;
        mailItems.value = [];
        mailAccountBound.value = false;
        return;
      }
      const inbox = await getMailMessagePage({
        accountId: account.id,
        folderKey: 'INBOX',
        pageNo: 1,
        pageSize: 4,
      });
      inboxCount.value = inbox.total;
      mailAccountBound.value = true;
      mailItems.value = inbox.list.map((mail) => ({
        text: mail.subject,
        strong: !mail.readStatus,
        from: mail.sender ?? '—',
        org: account.mail,
        date: typeof mail.receiveTime === 'number' ? formatDate(mail.receiveTime) : (mail.receiveTime ?? '').slice(0, 10),
        path: mail.id
          ? `${PORTAL_ROUTES.mail}?from=portal&accountId=${encodeURIComponent(account.id!)}&messageId=${encodeURIComponent(mail.id)}`
          : PORTAL_ROUTES.mail,
      }));
    }),
    loadSection('近期日程', async () => {
      if (!canReadSchedule.value) { agenda.value = []; return; }
      agenda.value = agendaItems(await getPortalSchedules(agendaRange()));
    }),
  ]);
  if (failures.length) {
    failedSections.value = failures;
    loadError.value = `加载失败：${failures.join('、')}。已显示上次成功获取的数据（如有），请重试。`;
  }
  loading.value = false;
}

onMounted(() => void loadPortalData());

const quickItems = [
  { label: '公文管理', icon: 'tabler-pencil-outline', color: 'orange', path: PORTAL_ROUTES.doc + '?tab=send' },
  { label: '事务审批', icon: 'tabler-pencil-outline', color: '', path: PORTAL_ROUTES.approval + '?tab=todo' },
  { label: '通知公告', icon: 'tabler-layout-grid-outline', color: 'yellow', path: PORTAL_ROUTES.notice + '?tab=received' },
  { label: '我的日程', icon: 'tabler-calendar-outline', color: '', path: PORTAL_ROUTES.meeting + '?tab=schedule' },
];

interface MailItem {
  text: string;
  strong: boolean;
  from: string;
  org: string;
  date: string;
  path?: string;
}

const mailItems = ref<MailItem[]>([]);
</script>

<template>
  <PortalTopbar :nav="homeNav" />
  <ScheduleModal @edit="(id: number) => scheduleFormModalApi.setData({ id }).open()" />
  <ScheduleFormModal @success="loadPortalData" />

  <main class="wrap">
    <div v-if="loadError" role="alert" style="padding: 12px 16px; margin-bottom: 16px; background: #fff7e6; color: #874d00; border-radius: 6px">
      {{ loadError }} <button style="margin-left: 12px; text-decoration: underline" :disabled="loading" @click="loadPortalData">重试</button>
    </div>
    <!-- 第一排：工作提醒 + 待办文件 -->
    <div class="row row-a">
      <section class="card">
        <div class="card-head"><span class="card-title">工作提醒</span></div>
        <div class="remind">
          <button class="tile-btn" title="待办事项" @click="openTab('todo', `待办事项：${!docAccess.todo ? '未开通' : counts.todo == null ? '数据未加载' : `共 ${counts.todo} 件`}`)">
            <span class="tile-box"><svg class="tile-glyph"><use :href="`${iconSprite}#ic-tabler-pencil-outline`" /></svg></span>
            <span class="tile-badge">{{ docAccess.todo ? (counts.todo ?? '—') : '—' }}</span>
            <span class="tile-label">待办事项</span>
          </button>
          <button class="tile-btn" title="抄送我的" @click="openTab('reading', `抄送我的：${!docAccess.reading ? '未开通' : counts.reading == null ? '数据未加载' : `共 ${counts.reading} 件`}`)">
            <span class="tile-box red"><svg class="tile-glyph"><use :href="`${iconSprite}#ic-tabler-file-outline`" /></svg></span>
            <span class="tile-label">抄送我的</span>
          </button>
        </div>
      </section>

      <section class="card">
        <div id="docTabs" class="tabs">
          <button
            v-for="tab in docTabs"
            :key="tab.key"
            :class="{ on: activeTab === tab.key }"
            @click="activeTab = tab.key"
          >
{{ tab.label }}
</button>
          <span class="tabs-tools">
            <RouterLink :to="activeListPath">查看全部</RouterLink>
            <RouterLink v-if="hasAccessByCodes(['bpm:process-instance:query'])" :to="`${PORTAL_ROUTES.approval}?tab=my`">我发起的</RouterLink>
            <button title="刷新" aria-label="刷新" :disabled="loading" @click="loadPortalData"><AppIcon name="tabler-refresh-outline" size="sm" /></button>
          </span>
        </div>
        <table class="dt">
          <colgroup><col /><col class="c-owner" /><col class="c-date" /><col class="c-step" /></colgroup>
          <thead><tr><th>标题</th><th class="c-owner">发起人</th><th class="c-date">日期</th><th class="c-step">审批环节</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in rows" :key="index">
              <td class="c-title">
                <RouterLink v-if="activeTab !== 'reading' || canViewProcessDetail || !row.path?.startsWith('/bpm/')" :to="row.path ?? PORTAL_ROUTES.approval">
                  <span v-if="isMarked(row.title)" class="mark">{{ row.title }}</span>
                  <template v-else>{{ row.title }}</template>
                </RouterLink>
                <span v-else title="当前账号未开通流程详情权限">{{ row.title }}</span>
              </td>
              <td class="c-owner">{{ row.owner }}</td>
              <td class="c-date">{{ row.date }}</td>
              <td class="c-step"><span class="pill" :class="row.pill">{{ row.step }}</span></td>
            </tr>
            <tr v-if="rows.length === 0">
              <td colspan="4" style="text-align: center; color: #8c9aab; padding: 24px">{{ !docAccess[activeTab] ? '当前账号未开通此栏目' : loading ? '加载中…' : (counts[activeTab] === null ? '数据未加载' : '暂无数据') }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>

    <!-- 第二排：快速新建 + 常用流程 -->
    <div class="row row-b">
      <section class="card">
        <div class="card-head">
          <span class="card-title">常用入口</span>
          <span class="card-tools">
          </span>
        </div>
        <div class="quick">
          <a v-for="item in quickItems" :key="item.label" class="tile-btn" :href="item.path">
            <span class="tile-box" :class="item.color"><svg class="tile-glyph"><use :href="`/portal-icons.svg#ic-${item.icon}`" /></svg></span>
            <span class="tile-label">{{ item.label }}</span>
          </a>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <span class="card-title">可发起流程</span>
          <span class="card-tools">
            <RouterLink v-if="canStartProcess" :to="{ name: 'BpmProcessInstanceCreate', query: { from: 'portal' } }">全部流程</RouterLink>
            <button title="刷新" aria-label="刷新" :disabled="loading" @click="loadPortalData"><AppIcon name="tabler-refresh-outline" size="sm" /></button>
          </span>
        </div>
        <div v-if="!loading && flowItems.length === 0" style="padding: 20px; color: #8c9aab">{{ failedSections.includes('流程列表') ? '流程加载失败' : '暂无流程' }}</div>
        <div class="flows">
          <button
            v-for="flow in flowItems"
            :key="flow.id"
            type="button"
            class="flow"
            :class="flow.color"
            :disabled="!canStartProcess"
            :title="canStartProcess ? `发起${flow.name}` : '当前账号暂无发起流程入口'"
            @click="router.push({ name: 'BpmProcessInstanceCreate', query: { definitionId: flow.id, from: 'portal' } })"
          >
            <span class="dot">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 6.6 L18 16.4 M6 16.4 L12 6.6 M6 16.4 L18 16.4" stroke="#fff" stroke-width="1.5" fill="none" />
                <circle cx="12" cy="6" r="2.5" fill="#fff" />
                <circle cx="6" cy="17" r="2.5" fill="#fff" />
                <circle cx="18" cy="17" r="2.5" fill="#fff" />
              </svg>
            </span>
            <span class="flow-txt"><b>{{ flow.name }}</b><span>{{ flow.category }}</span></span>
          </button>
        </div>
      </section>
    </div>

    <!-- 第三排：最新信息 + 收件箱 -->
    <div class="row row-c">
      <section class="card">
        <div class="card-head">
          <span class="card-title">最新信息</span>
          <span class="card-tools news-tools">
            <RouterLink v-if="canReadAnnouncements" :to="`${PORTAL_ROUTES.notice}?tab=received`">公告</RouterLink>
            <RouterLink :to="`${PORTAL_ROUTES.notice}?tab=message`">站内信</RouterLink>
            <button title="刷新" aria-label="刷新" :disabled="loading" @click="loadPortalData"><AppIcon name="tabler-refresh-outline" size="sm" /></button>
          </span>
        </div>
        <div v-if="!loading && newsItems.length === 0" style="padding: 20px; color: #8c9aab">{{ failedSections.includes('公告') || failedSections.includes('站内信') ? '部分信息加载失败' : '暂无信息' }}</div>
        <div class="list">
          <div v-for="item in newsItems" :key="item.key" class="list-row">
            <i class="bullet"></i><span class="lbl">{{ item.label }}</span>
            <a class="txt" :class="{ 'news-unread': item.unread }" :href="item.path">{{ item.text }}</a>
            <span class="date">{{ item.date }}</span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <span class="card-title">收件箱({{ inboxCount ?? '—' }})</span>
          <span class="card-tools">
            <button title="刷新" aria-label="刷新" :disabled="loading" @click="loadPortalData"><AppIcon name="tabler-refresh-outline" size="sm" /></button>
          </span>
        </div>
        <div v-if="!loading && mailItems.length === 0" style="padding: 20px; color: #8c9aab">{{ !canReadMail ? '当前账号未开通邮件' : failedSections.includes('收件箱') ? '邮件加载失败' : (mailAccountBound === false ? '尚未绑定邮箱账号' : '暂无邮件') }}</div>
        <div class="list">
          <div v-for="mail in mailItems" :key="mail.text" class="list-row">
            <AppIcon name="tabler-mail-outline" class="mail-ico" />
            <a class="txt" :href="mail.path ?? PORTAL_ROUTES.mail"><b v-if="mail.strong">{{ mail.text }}</b><template v-else>{{ mail.text }}</template></a>
            <span class="txt">{{ mail.from }}</span>
            <span class="txt">{{ mail.org }}</span>
            <span class="date">{{ mail.date }}</span>
          </div>
        </div>
      </section>
    </div>

    <section class="card agenda-card">
      <div class="card-head">
        <span class="card-title">未来 7 天日程</span>
        <span class="card-tools agenda-tools">
          <button v-if="hasAccessByCodes(['oa:schedule:create'])" type="button" class="agenda-create" @click="scheduleFormModalApi.setData(null).open()">新建日程</button>
          <RouterLink v-if="canReadSchedule" :to="`${PORTAL_ROUTES.meeting}?tab=schedule`">我的日程</RouterLink>
          <RouterLink v-if="canReadSchedule" :to="`${PORTAL_ROUTES.meeting}?tab=shared`">共享给我</RouterLink>
          <button title="刷新" aria-label="刷新日程" :disabled="loading" @click="loadPortalData"><AppIcon name="tabler-refresh-outline" size="sm" /></button>
        </span>
      </div>
      <div v-if="agenda.length === 0" class="agenda-empty">{{ !canReadSchedule ? '当前账号未开通日程' : loading ? '正在加载日程…' : (failedSections.includes('近期日程') ? '日程加载失败' : '未来 7 天暂无日程') }}</div>
      <div class="agenda-list">
        <button v-for="item in agenda" :key="item.id" type="button" class="agenda-item" @click="scheduleModalApi.setData({ id: item.id }).open()">
          <AppIcon name="tabler-calendar-outline" size="sm" />
          <span class="agenda-title">{{ item.title }}</span>
          <time>{{ item.time }}</time>
        </button>
      </div>
    </section>
  </main>
</template>
