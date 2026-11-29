<script setup>
import { ref, watch } from "vue"

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
})

// 本地维护 IP 列表数组
const ipList = ref([])

// 当 ip_allowed 变成 false 时清空列表
watch(() => props.formData.ip_allowed, (val) => {
  if (!val) {
    ipList.value = []
    props.formData.ip_allowed_list = ''
  }
})

// 编辑模式回显：把字符串转成数组
watch(() => props.formData.ip_allowed_list, (val) => {
  if (val && ipList.value.length === 0) {
    ipList.value = val.split(',').map(s => s.trim()).filter(Boolean)
  }
}, { immediate: true })

// 每次 ipList 变化同步回 formData
watch(ipList, (val) => {
  props.formData.ip_allowed_list = val.join(',')
}, { deep: true })

function addIP() {
  ipList.value.push('')
}

function removeIP(index) {
  ipList.value.splice(index, 1)
}
</script>

<template>
  <el-form>
    <el-form-item label="备注">
      <el-input v-model="formData.comment" />
    </el-form-item>

    <el-form-item label="限制信任主机">
      <el-switch v-model="formData.ip_allowed" />
    </el-form-item>

    <template v-if="formData.ip_allowed">
      <el-form-item label="IP 白名单" />

      <el-form-item
          v-for="(ip, index) in ipList"
          :key="index"
          label=" "
      >
        <div style="display:flex; gap:8px; width:100%">
          <el-input
              v-model="ipList[index]"
              placeholder="如 192.168.1.1 或 10.0.0.0/8"
              style="flex:1"
          />
          <el-button type="danger" @click="removeIP(index)">删除</el-button>
        </div>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="addIP">+ 添加 IP</el-button>
      </el-form-item>
    </template>
  </el-form>
</template>