<script setup>

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
})

const rules = {
  zone: [
    {required: true, message: '请输入域名', trigger: 'blur'}
  ]
}
</script>

<template>
  <el-form :model="formData" :rules="rules" label-width="160px">
    <el-form-item label="根域名" prop="zone">
      <el-input v-model="formData.zone"/>
    </el-form-item>
    <el-form-item label="是否开启递归查询" prop="recursion_enabled">
      <el-switch
          v-model="formData.recursion_enabled"
      />
    </el-form-item>
    <el-form-item label="是否开启IPV6递归查询" prop="ipv6_enabled">
      <el-switch
          v-model="formData.ipv6_enabled"
      />
    </el-form-item>
    <el-form-item label="备注" prop="comment">
      <el-input v-model="formData.comment"/>
    </el-form-item>
  </el-form>
</template>
