<script setup lang="ts">
defineProps<{ name: string; size?: 'sm' | 'lg' }>();
</script>

<template>
  <svg class="icon" :class="size ? `icon-${size}` : undefined" aria-hidden="true">
    <use :href="`/portal-icons.svg#ic-${name}`"></use>
  </svg>
</template>