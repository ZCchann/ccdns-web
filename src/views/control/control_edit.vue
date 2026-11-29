<script setup>
import {type} from "@/views/control/type.js";
import {validateIP} from "@/components/utils.js";

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
})
const rules = {
  ip: [{validator: validateIP, trigger: 'blur'}]
}
</script>

<template>
  <el-form :model="formData" :rules="rules" label-width="120px" label-position="right" @submit.prevent>
    <el-form-item label="主机IP" prop="ip">
      <el-input v-model="formData.ip" style="width: 240px" placeholder="请输入解析器IP地址"/>
    </el-form-item>
    <el-form-item label="API端口" prop="port" v-if="formData.id !== 0">
      <el-input-number v-model="formData.port" style="width: 240px" placeholder="请输入主机API端口号"/>
    </el-form-item>
    <el-form-item label="主机状态">
      <el-select v-model="formData.status" placeholder="请选择解析器状态" style="width: 240px">
        <el-option
            v-for="item in type"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="!formData.id && item.value !== 'pending'"
        />
      </el-select>
    </el-form-item>
  </el-form>
</template>

<style scoped>

</style>