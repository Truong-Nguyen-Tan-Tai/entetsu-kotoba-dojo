<template>
  <main class="auth">
    <div class="acard">
      <div class="aart">
        <AuthArt kind="tag" />
        <p class="kana aj">はじめまして</p>
        <p class="atag">Ghi danh vào võ đường để lưu lại hành trình học của bạn.</p>
      </div>

      <form v-if="step === 1" class="aform" novalidate @submit.prevent="checkName">
        <p class="steps">Bước 1/2</p>
        <h1>Đăng ký</h1>
        <p class="sub">Trước tiên, cho võ đường biết bạn là ai nhé.</p>

        <label class="fld">
          <span>Họ và tên</span>
          <input v-model="fullName" v-autofocus name="name" autocomplete="name" placeholder="Ví dụ: Nguyễn Văn An" maxlength="50" required>
          <small>Gõ đầy đủ họ tên; có dấu hay không dấu đều được.</small>
        </label>

        <p v-if="error" class="ferr" role="alert">
          {{ error }}
          <NuxtLink v-if="taken" :to="loginLink">Đăng nhập</NuxtLink>
        </p>
        <button class="btn" type="submit" :disabled="busy || !fullName.trim()">
          {{ busy ? 'Đang tìm…' : 'Tiếp tục' }}
        </button>
        <p class="aswitch">Đã có tài khoản? <NuxtLink :to="loginLink">Đăng nhập</NuxtLink></p>
      </form>

      <form v-else class="aform" novalidate @submit.prevent="create">
        <p class="steps">Bước 2/2</p>
        <div class="hello">
          Chào {{ greetingName }}! 👋<small>Đặt tài khoản để bắt đầu học nhé.</small>
          <p class="hbelt">Bạn nhập môn với <BeltBadge :level="level" text /></p>
        </div>

        <label class="fld" :class="{ bad: errors.username }">
          <span>Username</span>
          <input v-model="username" v-autofocus name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="50" required>
          <small :class="{ fe: errors.username }">{{ errors.username || 'Dùng để đăng nhập. Tối đa 50 ký tự' }}</small>
        </label>
        <label class="fld" :class="{ bad: errors.password }">
          <span>Mật khẩu</span>
          <span class="pw">
            <input v-model="password" :type="showPassword ? 'text' : 'password'" name="new-password" autocomplete="new-password" maxlength="50" required>
            <button type="button" class="eye" :aria-pressed="showPassword" @click="togglePassword">{{ showPassword ? 'Ẩn' : 'Hiện' }}</button>
          </span>
          <small :class="{ fe: errors.password }">{{ errors.password || 'Tối đa 50 ký tự' }}</small>
        </label>
        <label class="fld" :class="{ bad: errors.confirm }">
          <span>Nhập lại mật khẩu</span>
          <input v-model="confirm" :type="showPassword ? 'text' : 'password'" name="confirm" autocomplete="new-password" maxlength="50" required>
          <small v-if="errors.confirm" class="fe">{{ errors.confirm }}</small>
        </label>
        <label class="fld">
          <span>Biệt danh <em>(không bắt buộc)</em></span>
          <input v-model="nickname" name="nickname" maxlength="50" autocomplete="nickname">
          <small>Sau này có thể hiện trên bảng xếp hạng thay cho tên thật.</small>
        </label>

        <p v-if="error" class="ferr" role="alert">
          {{ error }}
          <NuxtLink v-if="taken" :to="loginLink">Đăng nhập</NuxtLink>
        </p>
        <button class="btn" type="submit" :disabled="busy">
          {{ busy ? 'Đang tạo…' : 'Tạo tài khoản' }}
        </button>
        <p class="aswitch">Không phải {{ listedName }}? <button type="button" class="linkbtn" @click="back">Nhập lại tên</button></p>
      </form>
    </div>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })
const {
  step, busy, error, taken, fullName, greetingName, listedName, level, username, password, confirm, nickname,
  showPassword, togglePassword, errors, checkName, create, back, loginLink,
} = useRegisterPage()
</script>
