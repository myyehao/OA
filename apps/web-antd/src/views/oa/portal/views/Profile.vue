<script setup lang="ts">
import { computed } from 'vue';

import AppIcon from '../components/AppIcon.vue';
import PortalTopbar from '../components/PortalTopbar.vue';
import { usePortalSession } from '../composables/usePortalSession';
import { profileNav } from '../data/mock';
import { PORTAL_ROUTES } from '../data/routes';

const { menuCount, permissions, roles, user } = usePortalSession();
const accountName = computed(() => user.value?.nickname ?? '用户');
const accountLogin = computed(() => user.value?.username ?? '—');

const ROLE_LABELS: Record<string, string> = {
  admin: '管理员',
  common: '普通角色',
  super_admin: '超级管理员',
};
const adminTags = computed(() => [
  ...roles.value.map((role: string) => ROLE_LABELS[role] ?? role),
  `菜单 ${menuCount.value} 项`,
  `权限 ${permissions.value.length} 项`,
]);
</script>

<template>
  <div>
    <PortalTopbar :nav="profileNav" tools="simple" simple-menu />

    <main class="wrap">
      <div class="page-head"><h1>个人中心</h1><span>账号资料与已开通的系统入口</span></div>
      <div class="profile-grid">
        <section class="card profile-card">
          <span class="avatar-photo lg"></span>
          <h2>{{ accountName }}</h2>
          <p class="role">{{ user?.username ?? '—' }} · 协同办公</p>
          <dl class="kv">
            <div><dt>登录名</dt><dd>{{ accountLogin }}</dd></div>
            <div><dt>邮箱</dt><dd>{{ user?.email || '—' }}</dd></div>
            <div><dt>用户编号</dt><dd>{{ user?.userId ?? user?.id ?? '—' }}</dd></div>
            <div><dt>后台菜单</dt><dd>{{ menuCount }} 项</dd></div>
            <div><dt>权限点</dt><dd>{{ permissions.length }} 项</dd></div>
          </dl>
          <a class="btn-line" :href="PORTAL_ROUTES.home" style="display: inline-flex; align-items: center; justify-content: center; margin-top: 18px; width: 100%">返回门户首页</a>
        </section>

        <div>
          <section class="card" style="padding: 20px">
            <div class="perm-head"><h2>系统入口</h2><span>实际访问权限以系统配置为准</span></div>
            <div class="gate">
              <span class="gate-ico"><AppIcon name="tabler-settings-outline" /></span>
              <div class="gate-txt">
                <h3>系统工作台</h3>
                <p>进入系统工作台，查看当前账号可用的菜单。</p>
              </div>
              <a class="btn-primary" href="/dashboard/workspace">进入工作台</a>
            </div>
            <div class="gate" style="background: var(--surface-2); border-color: var(--line)">
              <span class="gate-ico" style="background: #3a8f8c"><AppIcon name="tabler-file-outline" /></span>
              <div class="gate-txt"><h3>协同办公门户</h3><p>公文办理、事务审批、通知公告、安全邮件、会议与常用流程</p></div>
              <a class="btn-line" :href="PORTAL_ROUTES.home">前往门户</a>
            </div>
          </section>

          <section class="card perm-card" style="margin-top: 16px">
            <h3>账号已分配的角色与权限</h3>
            <div class="perm-tags">
              <span v-for="item in adminTags" :key="item" class="hi">{{ item }}</span>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
