<script setup lang="ts">
import { useAccess } from '@vben/access';

import MailInbox from '#/views/oa/mail/inbox/index.vue';

import PortalTopbar from '../components/PortalTopbar.vue';
import { homeNav } from '../data/mock';

const { hasAccessByCodes } = useAccess();
</script>

<template>
  <div class="portal-mail-page">
    <PortalTopbar :nav="homeNav" />
    <main class="portal-mail-content">
      <MailInbox v-if="hasAccessByCodes(['oa:mail-account:query'])" />
      <div v-else class="wrap"><section class="card portal-access-empty">当前账号未开通邮件</section></div>
    </main>
  </div>
</template>
