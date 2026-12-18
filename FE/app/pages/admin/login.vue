<template>
  <main class="auth">
    <div class="acard">
      <div class="aart">
        <AuthArt kind="gate" />
        <p class="kana aj">しはん</p>
        <p class="atag">Lối vào dành cho người soạn bài.</p>
      </div>
      <form class="aform" novalidate @submit.prevent="submit">
        <h1>Đăng nhập quản trị</h1>
        <p class="sub">Chỉ tài khoản quản trị viên đăng nhập được.</p>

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
          {{ busy ? 'Đang vào…' : 'Vào soạn bài' }}
        </button>
        <p class="aswitch"><NuxtLink to="/">Về trang học</NuxtLink></p>
      </form>
    </div>
  </main>
</template>

<script setup lang="ts">
/** The editor's sign-in (docs/spec/08-public-learning.md, K3): no sign-up link, goes to /admin. */
definePageMeta({ layout: 'auth' })
const { username, password, showPassword, togglePassword, busy, error, submit } = useLoginPage({ admin: true })
</script>
