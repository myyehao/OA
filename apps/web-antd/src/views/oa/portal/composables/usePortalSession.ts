import { computed } from 'vue';

import { useAccessStore, useUserStore } from '@vben/stores';

import { useAuthStore } from '#/store';

/**
 * 门户会话：完全复用管理后台的登录态与权限数据（accessStore / userStore），
 * 不再单独维护 token，也不再有跨系统 SSO。
 */
export function usePortalSession() {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const authStore = useAuthStore();

  const user = computed(() => userStore.userInfo);
  const isRealSession = computed(() => Boolean(accessStore.accessToken));
  const permissions = computed(() => accessStore.accessCodes ?? []);
  const menuCount = computed(() => accessStore.accessMenus?.length ?? 0);
  const roles = computed(() => userStore.userRoles ?? []);

  /** 个人中心「进入后台」的资格：后台有菜单，或具备管理角色 */
  const canEnterAdmin = computed(
    () =>
      menuCount.value > 0 ||
      roles.value.some((role: string) => ['super_admin', 'admin'].includes(role)),
  );

  async function logout() {
    await authStore.logout();
  }

  return {
    canEnterAdmin,
    isRealSession,
    logout,
    menuCount,
    permissions,
    roles,
    user,
  };
}