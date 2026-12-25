<template>
  <div v-if="user" ref="root" class="acc">
    <button class="accbtn" type="button" aria-haspopup="menu" :aria-expanded="open" :aria-label="`Tài khoản: ${name}`" @click="toggle">
      <span class="ava"><AppIcon name="user" /></span>
      <span class="accname">{{ name }}</span>
      <AppIcon name="down" />
    </button>
    <div v-if="open" class="accmenu" role="menu">
      <p class="accwho"><b>{{ user.fullName }}</b><BeltBadge :level="user.level" :role="user.role" size="sm" text /></p>
      <NuxtLink v-if="user.canEdit" to="/admin" class="acci" role="menuitem"><AppIcon name="edit" />Soạn bài</NuxtLink>
      <NuxtLink to="/settings" class="acci" role="menuitem"><AppIcon name="settings" />Cài đặt</NuxtLink>
      <button class="acci" type="button" role="menuitem" :disabled="leaving" @click="logout">
        <AppIcon name="logout" />{{ leaving ? 'Đang đăng xuất…' : 'Đăng xuất' }}
      </button>
    </div>
  </div>
  <NuxtLink v-else to="/settings" class="setbtn" aria-label="Cài đặt" title="Cài đặt"><AppIcon name="settings" /></NuxtLink>
</template>

<script setup lang="ts">
const { user, name, open, toggle, leaving, logout } = useAppAccount()
</script>
