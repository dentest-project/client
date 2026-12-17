<template>
  <el-form label-position="top" @submit.prevent="onSubmit">
    <el-form-item label="Username">
      <el-input
        v-model="username"
        autocomplete="username"
        required
      />
    </el-form-item>
    <el-form-item label="Email">
      <el-input
        v-model="email"
        type="email"
        autocomplete="email"
        required
      />
    </el-form-item>
    <el-form-item label="Password">
      <el-input
        v-model="password"
        type="text"
        autocomplete="new-password"
        minlength="8"
        show-word-limit
        show-password
        required
      />
      <el-text class="AuthCard-hint" type="info" size="small">Use at least 8 characters.</el-text>
    </el-form-item>
    <el-button class="AuthCard-submit" type="primary" native-type="submit">Register</el-button>
  </el-form>
</template>

<script setup lang="ts">
import type { RegisterParams } from '~/api/ketal'

const username = ref('')
const email = ref('')
const password = ref('')

const emit = defineEmits<{
  submit: [value: RegisterParams]
}>()

const onSubmit = () => {
  emit('submit', {
    username: username.value,
    email: email.value,
    password: password.value,
  })
}
</script>
