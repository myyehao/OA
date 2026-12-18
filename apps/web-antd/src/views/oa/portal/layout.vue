<script lang="ts" setup>
import { onBeforeUnmount, onMounted } from 'vue';
import { useRouter } from 'vue-router';

import Toast from './components/Toast.vue';
import { useToast } from './composables/useToast';
import './portal.css';

defineOptions({ name: 'OaPortalLayout' });

const router = useRouter();
const { toast } = useToast();

/**
 * 门户内部导航：站内 /portal 链接与 data-toast 提示统一接管，避免整页刷新。
 * 与管理后台的路由共用同一个 vue-router 实例，登录态、权限、请求层共用同一套。
 */
function onDocumentClick(event: MouseEvent) {
  if (event.defaultPrevented) return;
  const target = event.target as HTMLElement;
  const toastTarget = target.closest('[data-toast]');
  if (toastTarget) {
    event.preventDefault();
    toast(toastTarget.getAttribute('data-toast') ?? '');
  }
  const link = target.closest('a[href^="/portal"]') as HTMLAnchorElement | null;
  if (!link) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  void router.push(link.getAttribute('href') ?? '/portal/home');
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick));
</script>

<template>
  <div class="portal-root">
    <RouterView />
    <Toast />
  </div>
</template>
