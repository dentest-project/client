<template>
  <el-container class="App" direction="vertical">
    <Menu :light-mode="lightMode" @update:lightModeValue="v => { lightMode = v }" />
    <slot />
  </el-container>
</template>


<script setup lang="ts">
import 'element-plus/theme-chalk/dark/css-vars.css'
import '~/assets/css/theme.css'
import { useThemeStore } from '~/store/theme'

const { getTheme, setTheme } = useThemeStore()

const preferredDark = usePreferredDark()

const lightMode = ref<'light' | 'dark'>(getTheme() ?? (preferredDark.value ? 'dark' : 'light'))

useHead({
  htmlAttrs: {
    class: lightMode
  }
})

watch(lightMode, (newV, oldV) => {
  if (!oldV) {
    return
  }

  setTheme(lightMode.value)
})
</script>

<style>
.App {
  min-height: 100vh;
}
</style>
