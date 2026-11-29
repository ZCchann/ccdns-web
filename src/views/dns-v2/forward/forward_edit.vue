<script setup>
import {forward_type, upsteram_type} from "@/views/dns-v2/forward/forward_types.js";
import {ref, watch} from "vue";

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
})

const rules = {
  name: [
    {required: true, message: '请输入规则名称', trigger: 'blur'}
  ]
}

const upstreamDnsText = ref('')
const upstreamGfwDnsText = ref('')

// 初始化 upstream_dns
if (Array.isArray(props.formData.upstream_dns)) {
  upstreamDnsText.value = props.formData.upstream_dns.join('\n')
}

// 初始化 upstream_gfw_dns
if (Array.isArray(props.formData.upstream_gfw_dns)) {
  upstreamGfwDnsText.value = props.formData.upstream_gfw_dns.join('\n')
}

// 只监听数组变化 → 文本(用于重置和编辑时回显)
watch(() => props.formData.upstream_dns, (newVal) => {
  if (Array.isArray(newVal) && newVal.length > 0) {
    upstreamDnsText.value = newVal.join('\n')
  } else if (Array.isArray(newVal) && newVal.length === 0) {
    upstreamDnsText.value = ''
  }
}, {deep: true})

watch(() => props.formData.upstream_gfw_dns, (newVal) => {
  if (Array.isArray(newVal) && newVal.length > 0) {
    upstreamGfwDnsText.value = newVal.join('\n')
  } else if (Array.isArray(newVal) && newVal.length === 0) {
    upstreamGfwDnsText.value = ''
  }
}, {deep: true})

// 改用失去焦点时更新数组
const handleUpstreamDnsBlur = () => {
  const arr = upstreamDnsText.value
      .split('\n')
      .map(v => v.trim())
      .filter(v => v.length > 0)

  if (!Array.isArray(props.formData.upstream_dns)) {
    props.formData.upstream_dns = []
  }

  props.formData.upstream_dns.length = 0
  props.formData.upstream_dns.push(...arr)
}

const handleUpstreamGfwDnsBlur = () => {
  const arr = upstreamGfwDnsText.value
      .split('\n')
      .map(v => v.trim())
      .filter(v => v.length > 0)

  if (!Array.isArray(props.formData.upstream_gfw_dns)) {
    props.formData.upstream_gfw_dns = []
  }

  props.formData.upstream_gfw_dns.length = 0
  props.formData.upstream_gfw_dns.push(...arr)
}

</script>

<template>
  <el-form :model="formData" :rules="rules" label-width="120px" label-position="right">
    <el-form-item label="规则名称" prop="name">
      <el-input v-model="formData.name" placeholder="请输入规则名称"/>
    </el-form-item>
    <el-form-item label="域名名称" prop="pattern">
      <el-input v-model="formData.pattern" placeholder="请输入域名 例: example.com"/>
    </el-form-item>
    <el-form-item label="优先级" prop="priority">
      <el-input-number v-model="formData.priority" :min="1" :max="999"/>
    </el-form-item>
    <el-form-item label="转发类型" prop="match_type">
      <el-select v-model="formData.match_type" placeholder="请选择转发类型">
        <el-option
            v-for="item in forward_type"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="转发目的的DNS选择策略" label-width="auto" prop="upstream_type">
      <el-select v-model="formData.upstream_type" placeholder="请选择转发类型">
        <el-option
            v-for="item in upsteram_type"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="上游DNS" prop="upstream_dns">
      <el-input
          v-model="upstreamDnsText"
          type="textarea"
          :rows="3"
          placeholder="请输入DNS服务器地址 一行一个&#10;例如:&#10;8.8.8.8&#10;1.1.1.1"
          @blur="handleUpstreamDnsBlur"
      />
    </el-form-item>
    <el-form-item
        label="是否启用海外域名转发"
        prop="enabled_upstream_gfw"
        label-width="auto"
    >
      <el-switch
          v-model="formData.enabled_upstream_gfw"
      />
    </el-form-item>
    <el-form-item label="海外转发策略" prop="upstream_gfw_type" v-if="formData.enabled_upstream_gfw === true">
      <el-select v-model="formData.upstream_gfw_type" placeholder="请选择转发策略">
        <el-option
            v-for="item in upsteram_type"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="海外域名DNS" prop="upstream_gfw_dns" v-if="formData.enabled_upstream_gfw === true">
      <el-input
          v-model="upstreamGfwDnsText"
          type="textarea"
          :rows="3"
          placeholder="请输入DNS服务器地址 一行一个&#10;例如:&#10;8.8.8.8&#10;1.1.1.1"
          @blur="handleUpstreamGfwDnsBlur"
      />
    </el-form-item>

    <el-form-item label="默认TTL" prop="enabled">
      <el-input-number v-model="formData.default_ttl" :min="1" :max="86400" />
    </el-form-item>
    <el-form-item label="是否启用" prop="enabled">
      <el-switch
          v-model="formData.enabled"
      />
    </el-form-item>
    <el-form-item label="用途" prop="description">
      <el-input v-model="formData.description" placeholder="请输入用途"/>
    </el-form-item>
  </el-form>
</template>

<style scoped>

</style>