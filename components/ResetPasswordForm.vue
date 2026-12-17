<template>
  <el-form label-position="top" @submit.prevent="onSubmit">
    <el-form-item label="New password">
      <el-input
        v-model="password"
        type="password"
        autocomplete="new-password"
        minlength="8"
        maxlength="100"
        show-password
        show-word-limit
        required
      />
      <el-text class="AuthCard-hint" type="info" size="small">Use at least 8 characters.</el-text>
    </el-form-item>
    <el-button class="AuthCard-submit" type="primary" native-type="submit">Reset my password</el-button>
  </el-form>
</template>

<script setup lang="ts">
import type { ResetPasswordParams } from '~/api/ketal'

const password = ref('')

const emit = defineEmits<{
  submit: [value: Pick<ResetPasswordParams, 'password'>]
}>()

const onSubmit = () => {
  emit('submit', {
    password: password.value,
  })
}
</script>
