<script setup>
import { computed } from 'vue'
import {dns_types} from "@/views/dns/types.js";
import {validateIP} from "@/components/utils.js";

const props = defineProps({
  formData: {
    type: Object,
    required: true
  },
  zoneId: {
    type: [String, Number],
    default: null
  }
})

if (!props.formData.zone_id && props.zoneId) {
  props.formData.zone_id = props.zoneId
}

// 需要IP验证的类型
const ipTypes = ['A', 'AAAA']
// data字段的label映射
const dataLabelMap = {
  'A': 'IP地址',
  'AAAA': 'IPv6地址',
  'CNAME': '目标域名',
  'MX': '邮件服务器',
  'NS': 'DNS服务器',
  'TXT': '文本内容',
  'PTR': '目标域名',
}
// data字段的placeholder映射
const dataPlaceholderMap = {
  'A': '请输入IPv4地址，如 1.2.3.4',
  'AAAA': '请输入IPv6地址，如 ::1',
  'CNAME': '请输入目标域名，如 example.com',
  'MX': '请输入邮件服务器域名',
  'NS': '请输入DNS服务器域名',
  'TXT': '请输入文本内容，如 v=spf1 ~all',
  'PTR': '请输入目标域名，如 server.internal.',
}

const currentDataLabel = computed(() => dataLabelMap[props.formData.type] || '记录值')
const currentPlaceholder = computed(() => dataPlaceholderMap[props.formData.type] || '请输入记录值')

const rules = computed(() => ({
  host: [
    {required: true, message: '请输入域名', trigger: 'blur'}
  ],
  type: [
    {required: true, message: '请选择记录类型', trigger: 'change'}
  ],
  data: [
    {required: true, message: `请输入${currentDataLabel.value}`, trigger: 'blur'},
    // 只有A/AAAA类型才验证IP格式
    ...(ipTypes.includes(props.formData.type) ? [{validator: validateIP, trigger: 'blur'}] : [])
  ],
  email: [
    {required: true, message: '请输入资产人邮箱', trigger: 'blur'}
  ],
  comment: [
    {required: true, message: '请输入域名用途', trigger: 'blur'}
  ]
}))

</script>

<template>
  <el-form :model="formData" :rules="rules" label-width="120px">
    <el-form-item label="域名" prop="host">
      <el-input
          v-model="formData.host"
          style="max-width: 600px"
          placeholder="请输入主机记录"
      >
        <template #append>{{ formData.zone }}</template>
      </el-input>
    </el-form-item>
    <el-form-item label="记录类型" prop="type">
      <el-select v-model="formData.type" placeholder="请选择记录类型">
        <el-option
            v-for="item in dns_types"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
      </el-select>
    </el-form-item>
    <el-form-item :label="currentDataLabel" prop="data">
      <!-- TXT类型用textarea -->
      <el-input
          v-if="formData.type === 'TXT'"
          v-model="formData.data"
          type="textarea"
          :rows="3"
          :placeholder="currentPlaceholder"
      />
      <el-input
          v-else
          v-model="formData.data"
          :placeholder="currentPlaceholder"
      />
    </el-form-item>
    <!-- MX记录需要优先级 -->
    <el-form-item v-if="formData.type === 'MX'" label="优先级" prop="priority">
      <el-input-number v-model="formData.priority" :min="1" :max="100"/>
    </el-form-item>
    <el-form-item label="TTL" prop="ttl">
      <el-select v-model="formData.ttl" placeholder="请选择TTL">
        <el-option label="1分钟 (60)" :value="60"/>
        <el-option label="5分钟 (300)" :value="300"/>
        <el-option label="10分钟 (600)" :value="600"/>
        <el-option label="30分钟 (1800)" :value="1800"/>
        <el-option label="1小时 (3600)" :value="3600"/>
      </el-select>
    </el-form-item>
    <el-form-item label="是否启用" prop="enabled">
      <el-switch v-model="formData.enabled"/>
    </el-form-item>
    <el-form-item label="资产人" prop="email">
      <el-input v-model="formData.email" placeholder="请输入资产人邮箱"/>
    </el-form-item>
    <el-form-item label="用途" prop="comment">
      <el-input v-model="formData.comment"/>
    </el-form-item>
  </el-form>
</template>