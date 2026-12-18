<script setup lang="ts">
import type { NavItem } from '../data/mock';

import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { getUnreadNotifyCount } from '../api/portal';
import { usePortalSession } from '../composables/usePortalSession';
import { PORTAL_ROUTES } from '../data/routes';
import AppIcon from './AppIcon.vue';
import BrandMark from './BrandMark.vue';

const props = withDefaults(
  defineProps<{
    nav: NavItem[];
    tools?: 'full' | 'simple';
    simpleMenu?: boolean;
  }>(),
  { tools: 'full', simpleMenu: false },
);

const { isRealSession, logout, user } = usePortalSession();
const route = useRoute();
const unreadCount = ref<null | number>(null);
const userMenuOpen = ref(false);
const navMenuOpen = ref(false);
let unreadRequestId = 0;

function toggleUserMenu() {
  userMenuOpen.value = !userMenuOpen.value;
}

function onDocumentClick(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (!target.closest('#userBtn')) userMenuOpen.value = false;
  if (!target.closest('#portalNavToggle') && !target.closest('#portalNavMenu')) navMenuOpen.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    navMenuOpen.value = false;
    userMenuOpen.value = false;
  }
}

function refreshUnreadCount() {
  if (props.tools !== 'full' || !isRealSession.value) return;
  const currentRequest = ++unreadRequestId;
  void getUnreadNotifyCount()
    .then((count) => { if (currentRequest === unreadRequestId) unreadCount.value = count; })
    .catch(() => {});
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('portal-notification-read', refreshUnreadCount);
  refreshUnreadCount();
});
onBeforeUnmount(() => {
  unreadRequestId++;
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onKeydown);
  window.removeEventListener('portal-notification-read', refreshUnreadCount);
});
</script>

<template>
  <header class="topbar">
    <BrandMark />
    <button id="portalNavToggle" class="portal-nav-toggle" type="button" :aria-expanded="navMenuOpen" aria-controls="portalNavMenu" :aria-label="navMenuOpen ? '关闭导航菜单' : '打开导航菜单'" @click="navMenuOpen = !navMenuOpen">
      <AppIcon name="tabler-layout-grid-outline" />
      <span>导航</span>
    </button>
    <nav class="nav" aria-label="主导航">
      <a
        v-for="item in props.nav"
        :key="item.label"
        :class="{ on: route.path === item.href }"
        :href="item.href"
      >
        <AppIcon :name="item.icon" />{{ item.label }}
      </a>
    </nav>
    <div class="top-tools">
      <template v-if="props.tools === 'full'">
        <a class="tool" :href="`${PORTAL_ROUTES.notice }?tab=message`" title="站内信" aria-label="站内信">
          <AppIcon name="tabler-bell-outline" />
          <span v-if="unreadCount !== null && unreadCount > 0" class="tool-badge">{{ unreadCount }}</span>
        </a>
      </template>
      <button id="userBtn" class="user-chip" title="个人中心" @click="toggleUserMenu">
        <span class="avatar-photo"></span><span>{{ user?.nickname ?? '用户' }}</span>
        <AppIcon name="tabler-chevron-down-outline" size="sm" />
      </button>
    </div>
  </header>

  <nav v-if="navMenuOpen" id="portalNavMenu" class="portal-nav-menu" aria-label="导航菜单">
    <a v-for="item in props.nav" :key="item.href" :href="item.href" :class="{ on: route.path === item.href }" @click="navMenuOpen = false">
      <AppIcon :name="item.icon" />{{ item.label }}
    </a>
  </nav>

  <div id="userMenu" class="dropdown" :class="{ open: userMenuOpen }">
    <div class="dd-head">
      <b>{{ user?.nickname ?? '用户' }}</b>
    </div>
    <a :href="PORTAL_ROUTES.profile"><AppIcon name="tabler-user-outline" size="sm" />个人中心</a>
    <a href="#" @click.prevent="logout"><AppIcon name="tabler-logout-outline" size="sm" />退出登录</a>
  </div>
</template>
