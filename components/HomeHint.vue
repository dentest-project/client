<template>
  <div class="home-hint">
    <slot name="media">
      <img :src="image" :alt="alt" />
    </slot>
    <span>{{ content }}</span>
  </div>
</template>

<script setup type="ts">
const { image, alt, content } = defineProps({
  image: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: '',
  },
  content: {
    type: String,
    required: true,
  }
})
</script>

<style scoped>
.home-hint {
  align-items: center;
  color: var(--el-text-color-regular);
  display: flex;
  font-size: 0.875rem;
  gap: 0.75rem;
  line-height: 1.4;
}

.home-hint img {
  flex: none;
  height: 2.25rem;
  object-fit: contain;
  width: 2.25rem;
}
</style>
