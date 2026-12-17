<template>
  <el-header class="AppHeader" :height="'var(--app-header-height)'">
    <NuxtLink class="AppHeader-brand" :to="$routes.home()" aria-label="Dentest home">
      <BarLogo />
      <h1 v-if="$route.path === '/'" class="AppHeader-name">Dentest</h1>
      <span v-else class="AppHeader-name">Dentest</span>
    </NuxtLink>
    <el-space class="AppHeader-actions" :size="4">
      <el-button
        class="AppHeader-docs"
        tag="a"
        href="https://docs.dentest.tech"
        target="_blank"
        text
      >
        Docs
      </el-button>
      <el-tooltip :content="lightMode === 'light' ? 'Switch to dark theme' : 'Switch to light theme'" placement="bottom" :show-after="400">
        <span class="AppHeader-switch">
          <DarkModeSwitch
            :model-value="lightMode"
            aria-label="Light theme"
            @update:model-value="v => $emit('update:lightModeValue', v)"
          />
        </span>
      </el-tooltip>
      <el-dropdown v-if="loggedIn" trigger="click" placement="bottom-end" @command="onCommand">
        <el-button class="AppHeader-account" text>
          <el-icon><User /></el-icon>
          <span class="AppHeader-username">{{ username }}</span>
          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="account" :icon="Setting">Account settings</el-dropdown-item>
            <el-dropdown-item class="menu-logout" command="logout" :icon="SwitchButton" divided>Log out</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button v-else :tag="NuxtLink" :to="$routes.login()" text>Log in</el-button>
    </el-space>
  </el-header>
</template>

<script setup lang="ts">
import { ArrowDown, Setting, SwitchButton, User } from '@element-plus/icons-vue'
import { NuxtLink } from '#components'
import { isAuthenticated, loggedInUser } from '~/helpers/auth'

const { signOut, data, status } = useAuth()
const { $routes, $router } = useNuxtApp()

defineProps<{
  lightMode: 'light' | 'dark'
}>()

defineEmits<{ 'update:lightModeValue': [value: 'light' | 'dark'] }>()

const username = computed(() => isAuthenticated(status.value, data.value) ? loggedInUser(data.value).username : '')

const loggedIn = computed(() => isAuthenticated(status.value, data.value))

const onCommand = (command: string) => {
  if (command === 'logout') {
    signOut({ callbackUrl: '/' })
    return
  }

  $router.push($routes.accountProfile())
}
</script>

<style>
.AppHeader.el-header {
  --el-fill-color: var(--app-header-hover-bg);
  --el-fill-color-light: var(--app-header-hover-bg);
  --el-switch-off-color: #4a4380;
  --el-switch-on-color: #7c6ff0;
  --el-text-color-regular: var(--app-header-text);
  align-items: center;
  background-color: var(--app-header-bg);
  border-bottom: 1px solid var(--app-header-border, var(--app-header-bg));
  color: var(--app-header-text);
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  padding: 0 1.5rem;
  position: sticky;
  top: 0;
  z-index: 20;
}

.AppHeader-brand {
  align-items: center;
  color: inherit;
  display: inline-flex;
  gap: 0.625rem;
  text-decoration: none;
}

.AppHeader-brand:focus-visible {
  outline-color: var(--app-header-text);
}

.AppHeader-name {
  color: inherit;
  font-size: 1.0625rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  padding: 0;
}

.AppHeader-switch {
  align-items: center;
  display: inline-flex;
  padding: 0 0.5rem;
}

.AppHeader-username {
  max-width: 12rem;
  overflow: hidden;
  text-overflow: ellipsis;
}

.AppHeader .el-button:focus-visible {
  outline-color: var(--app-header-text);
}

@media (max-width: 640px) {
  .AppHeader.el-header {
    padding: 0 1rem;
  }

  .AppHeader-username {
    max-width: 4.5rem;
  }

  .AppHeader.el-header {
    gap: 0.5rem;
  }
}
</style>
