<script setup>
const props = defineProps({
  status: {
    type: String,
    required: true,
    validator: (val) => ['pending', 'activated', 'disabled'].includes(val)
  }
})

const statusMap = {
  pending:   { text: '待激活', type: 'warning' },
  activated: { text: '已启用', type: 'success' },
  disabled:  { text: '已禁用', type: 'danger'  },
}
</script>

<template>
  <el-tag :type="statusMap[status]?.type" size="small">
    {{ statusMap[status]?.text }}
  </el-tag>
</template>

<style scoped>

</style>