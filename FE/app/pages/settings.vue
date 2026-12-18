<template>
  <main class="page">
    <PageHead to="/" label="Trang chủ" />
    <h1 style="margin-top:14px">Cài đặt</h1>
    <p class="sub">Cài đặt được lưu trên trình duyệt này.</p>

    <section v-if="account" class="box set">
      <h2>Tài khoản</h2>
      <p class="acct"><b>{{ account.fullName }}</b><span>Username: {{ account.username }}</span><BeltBadge :level="account.level" :role="account.role" text /></p>
      <div class="btns"><button class="btn ghost sm" style="flex:none" :disabled="leaving" @click="logout">{{ leaving ? 'Đang đăng xuất…' : 'Đăng xuất' }}</button></div>
    </section>

    <section class="box set">
      <h2>Giao diện</h2>
      <p class="sub">Chọn màu sáng hoặc tối cho cả app.</p>
      <div class="seg three3" role="radiogroup" aria-label="Giao diện">
        <button
          v-for="o in themes" :key="o.value" class="sg" :class="{ on: theme === o.value }" role="radio"
          :aria-checked="theme === o.value" @click="theme = o.value"
        >
          {{ o.label }}<small>{{ o.note }}</small>
        </button>
      </div>
    </section>

    <section class="box set">
      <h2>Thời gian mỗi câu</h2>
      <p class="sub">Áp dụng cho mọi bài luyện và kiểm tra. Hết giờ thì câu đó tính là sai.</p>
      <label class="tsel">
        <span>Mỗi câu</span>
        <select v-model.number="seconds">
          <option v-for="o in limits" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </label>
    </section>

    <section class="box set">
      <h2>Cửa chào mừng</h2>
      <p class="sub">Cửa shoji mở ra khi bạn vào app lần đầu mỗi ngày.</p>
      <label class="chk"><input v-model="doorOn" type="checkbox">Hiện cửa chào mừng</label>
      <div class="btns"><button class="btn ghost sm" style="flex:none" @click="previewDoor">Xem thử</button></div>
    </section>
  </main>
</template>

<script setup lang="ts">
const { account, leaving, logout, theme, themes, limits, seconds, doorOn, previewDoor } = useSettings()
</script>
