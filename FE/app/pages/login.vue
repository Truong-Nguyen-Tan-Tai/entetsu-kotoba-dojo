<template>
  <main class="auth">
    <div class="acard">
      <div class="aart">
        <AuthArt kind="gate" />
        <p class="kana aj">ようこそ</p>
        <p class="atag">Mỗi ngày một chút, võ đường luôn chờ bạn.</p>
      </div>
      <form class="aform" novalidate @submit.prevent="submit">
        <h1>Đăng nhập</h1>
        <p class="sub">Chào mừng bạn trở lại võ đường!</p>

        <label class="fld">
          <span>Username</span>
          <input
            v-model="username" v-autofocus name="username" autocomplete="username" autocapitalize="none"
            spellcheck="false" maxlength="50" required
          >
        </label>
        <label class="fld">
          <span>Mật khẩu</span>
          <span class="pw">
            <input v-model="password" :type="showPassword ? 'text' : 'password'" name="password" autocomplete="current-password" maxlength="50" required>
            <button type="button" class="eye" :aria-pressed="showPassword" @click="togglePassword">{{ showPassword ? 'Ẩn' : 'Hiện' }}</button>
          </span>
        </label>

        <p v-if="error" class="ferr" role="alert">{{ error }}</p>
        <button class="btn" type="submit" :disabled="busy || !username || !password">
          {{ busy ? 'Đang vào…' : 'Vào võ đường' }}
        </button>

        <p class="aswitch">Chưa có tài khoản? <NuxtLink :to="registerLink">Đăng ký</NuxtLink></p>
        <p class="ahint">Quên mật khẩu? Báo người quản lý để được đặt lại.</p>
      </form>
    </div>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })
const { username, password, showPassword, togglePassword, busy, error, submit, registerLink } = useLoginPage()
</script>
