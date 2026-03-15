<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-layout">
    <header class="app-header">
      <nav class="nav">
        <RouterLink to="/device" active-class="active">设备列表</RouterLink>
        <RouterLink to="/user" active-class="active">用户列表</RouterLink>
      </nav>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.app-header {
  padding: 12px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
}
.nav {
  display: flex;
  gap: 16px;
}
.nav a {
  color: var(--text);
  text-decoration: none;
  padding: 6px 12px;
  border-radius: 6px;
}
.nav a:hover {
  color: var(--accent);
  background: var(--accent-bg);
}
.nav a.active {
  color: var(--accent);
  font-weight: 500;
}
.app-main {
  flex: 1;
}
</style>
