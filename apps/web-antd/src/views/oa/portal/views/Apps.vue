<script setup lang="ts">
import AppIcon from '../components/AppIcon.vue';
import PortalTopbar from '../components/PortalTopbar.vue';
import { homeNav } from '../data/mock';
import { MODULES } from '../data/modules';
import { PORTAL_ROUTES } from '../data/routes';
</script>

<template>
  <PortalTopbar :nav="homeNav" />
  <main class="wrap">
    <div class="mod-head">
      <div>
        <h1>全部应用</h1>
        <p>查看办公应用，具体功能以当前账号的权限为准</p>
      </div>
      <a class="btn-line" :href="PORTAL_ROUTES.home">返回门户首页</a>
    </div>
    <div class="apps-grid">
      <a v-for="item in MODULES" :key="item.key" class="app-card card" :href="item.path">
        <span class="app-ico"><AppIcon :name="item.icon" size="lg" /></span>
        <span class="app-txt">
          <b>{{ item.title }}</b>
          <span>{{ item.desc }}</span>
        </span>
      </a>
    </div>
  </main>
</template>
