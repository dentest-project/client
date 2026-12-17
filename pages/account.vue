<template>
  <el-main class="Page Account">
    <h1>Account settings</h1>
    <div class="Account-layout">
      <nav ref="nav" class="Account-nav" aria-label="Account settings">
        <NuxtLink
          v-for="section in sections"
          :key="section.to"
          :to="section.to"
          class="Account-navLink"
        >
          <el-icon><component :is="section.icon" /></el-icon>
          <span>{{ section.label }}</span>
        </NuxtLink>
      </nav>
      <div class="Account-content">
        <NuxtPage />
      </div>
    </div>
  </el-main>
</template>

<script setup lang="ts">
import { Connection, Key, Lock, User } from '@element-plus/icons-vue'

const { $routes } = useNuxtApp()
const route = useRoute()

const nav = ref<HTMLElement | null>(null)

const showCurrentSection = async (): Promise<void> => {
  await nextTick()
  nav.value
    ?.querySelector('.router-link-active')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

onMounted(showCurrentSection)
watch(() => route.path, showCurrentSection)

const sections = [
  { label: 'Profile', to: $routes.accountProfile(), icon: User },
  { label: 'Password', to: $routes.accountPassword(), icon: Lock },
  {
    label: 'Connected assistants',
    to: $routes.accountAssistants(),
    icon: Connection,
  },
  { label: 'Access tokens', to: $routes.accountAccessTokens(), icon: Key },
]
</script>

<style scoped>
.Account-layout {
  align-items: start;
  display: grid;
  gap: 1.5rem 3rem;
  grid-template-columns: 14rem minmax(0, 1fr);
  margin-top: 0.5rem;
}

.Account-nav {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  position: sticky;
  top: calc(var(--app-header-height) + 1rem);
}

.Account-navLink {
  align-items: center;
  border-radius: var(--el-border-radius-base);
  color: var(--el-text-color-regular);
  display: flex;
  gap: 0.625rem;
  line-height: 1.3;
  padding: 0.5625rem 0.75rem;
  text-decoration: none;
  transition:
    background-color 150ms ease-out,
    color 150ms ease-out;
}

.Account-navLink .el-icon {
  flex: none;
  font-size: 1.125rem;
}

.Account-navLink:hover {
  background: var(--el-fill-color);
  color: var(--el-text-color-primary);
}

.Account-navLink:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.Account-navLink.router-link-active {
  background: var(--el-color-primary-light-9);
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.Account-navLink.router-link-active .el-icon {
  color: var(--el-color-primary);
}

@media (max-width: 800px) {
  .Account-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .Account-nav {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 0.25rem;
    position: static;
  }

  .Account-navLink {
    flex: none;
    white-space: nowrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .Account-navLink {
    transition: none;
  }
}
</style>
