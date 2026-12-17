<template>
  <el-form label-position="top" @submit.prevent="onSubmit">
    <el-form-item label="Username or email">
      <el-input
        v-model="subject"
        autocomplete="username"
        maxlength="255"
        required
      />
    </el-form-item>
    <el-button class="AuthCard-submit" type="primary" native-type="submit">
      Send me an email to reset my password
    </el-button>
  </el-form>
</template>

<script setup lang="ts">
import type { RequestPasswordResetParams } from '~/api/ketal'

const subject = ref('')

const emit = defineEmits<{
  submit: [value: RequestPasswordResetParams]
}>()

const onSubmit = () => {
  const value: RequestPasswordResetParams = { subject: subject.value }

  emit('submit', value)
}
</script>
