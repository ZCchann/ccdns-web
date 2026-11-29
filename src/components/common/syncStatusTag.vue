<script setup>
defineProps({
  status: {
    type: Boolean,
    required: true
  },
  successText: {
    type: String,
    default: '同步完成'
  },
  failText: {
    type: String,
    default: '同步中'
  }
})
</script>

<template>
  <el-tag
    :type="status ? 'success' : 'primary'"
    effect="dark"
  >
    {{ status ? successText : failText }}
  </el-tag>
</template>
