<template>
  <el-form label-position="top" @submit.prevent="onSubmit">
    <el-form-item label="Username or email">
      <el-input
        v-model="subject"
        autocomplete="username"
        required
      />
    </el-form-item>
    <el-form-item label="Password">
      <el-input
        v-model="password"
        type="password"
        autocomplete="current-password"
        maxlength="64"
        show-password
        required
      />
    </el-form-item>
    <el-button class="AuthCard-submit" type="primary" native-type="submit">Log in</el-button>
  </el-form>
</template>

<script setup lang="ts">
import type { LoginParams } from '~/api/ketal'

const subject = ref('')
const password = ref('')

const emit = defineEmits<{
  submit: [value: LoginParams]
}>()

const onSubmit = () => {
  emit('submit', {
    subject: subject.value,
    password: password.value,
  })
}
</script>
