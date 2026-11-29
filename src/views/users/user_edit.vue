<script setup>
const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <el-form>
    <el-form-item label="用户名">
      <el-input
          v-model="formData.username"
      />
    </el-form-item>

    <el-form-item label="密码">
      <el-input
          v-model="formData.password"
          type="password"
      />
    </el-form-item>
  </el-form>
</template>

<style scoped>

</style>