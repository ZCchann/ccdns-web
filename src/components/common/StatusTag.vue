<script setup>
defineProps({
  status: {
    type: Boolean,
    required: true
  },
  successText: {
    type: String,
    default: '成功'
  },
  failText: {
    type: String,
    default: '失败'
  }
})
</script>

<template>
  <el-tag
    :type="status ? 'success' : 'danger'"
    effect="dark"
  >
    {{ status ? successText : failText }}
  </el-tag>
</template>
