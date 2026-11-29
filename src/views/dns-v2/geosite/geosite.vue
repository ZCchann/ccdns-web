<script setup>
import {get_geosite_code, get_geosite_rule, update_geosite_rule} from "@/api/geosite.js";
import {ElMessage, ElNotification} from "element-plus";
import {computed, nextTick, onMounted, ref, watch} from "vue";


const rule_id = ref(null) // 后端发来数据的ID
const cn_list = ref([])  //后端发来的cn_list
const overseas_list = ref([]) //后端发来的overseas_list
const all_codes = ref([])  // 后端发来的所有海外的code
const forced_cn = ref([]) // 强制走国内
const forced_overseas = ref([]) //强制走海外

const get_all = async () => {
  try {
    const response = await get_geosite_code()
    if (response.data.result) {
      all_codes.value = response.data.data
    }
  } catch (error) {
    ElMessage.error('查询失败: ' + error.response.data.message)
  }
}

const get_rules = async () => {
  try {
    const response = await get_geosite_rule()
    if (response.data.result) {
      rule_id.value = response.data.data.id
      cn_list.value = response.data.data.cn_list
      overseas_list.value = response.data.data.overseas_list
      forced_cn.value = response.data.data.forced_cn
      forced_overseas.value = response.data.data.forced_overseas
    }
  } catch (error) {
    ElMessage.error('查询失败: ' + error.response.data.message)
  }
}

const update_rules = async () => {
  try {
    const payload = {
      id: rule_id.value,
      cn_list: cn_list.value,
      overseas_list: overseas_list.value,
      forced_cn: forced_cn.value,
      forced_overseas: forced_overseas.value
    }
    const response = await update_geosite_rule(payload)
    if (response.data.result) {
      ElMessage.success('数据保存成功')
      if (response.data.message !== "" && response.data.message !== "success") {
        ElNotification({
          title: '解析器推送异常',
          message: response.data.message,
          type: 'error',
          duration: 0
        })
      }
    }
  } catch (error) {
    ElMessage.error('保存失败: ' + error.response.data.message)
  }
}
const all_codes_options = computed(() =>
    all_codes.value.map(c => ({label: c, value: c}))
)

const clearSelectInput = async (selector) => {
  await nextTick()
  const input = document.querySelector(selector)
  if (input) {
    // 用 nativeSetter 绕过 Vue 的劫持直接触发响应
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    nativeSetter.call(input, '')
    input.dispatchEvent(new Event('input', {bubbles: true}))
  }
}

watch(cn_list, () => clearSelectInput('.cn-select input'))
watch(overseas_list, () => clearSelectInput('.overseas-select input'))

onMounted(async () => {
  await Promise.all([get_all(), get_rules()])
})
</script>
<template>
  <div class="rules-page">
    <el-card shadow="never" class="rules-card">
      <template #header>
        <div class="card-header">
          <span>🌐 分流规则配置</span>
          <span class="sub">选择需要的规则标签</span>
        </div>
      </template>

      <el-row :gutter="20">
        <!-- 优先国内规则 -->
        <el-col :xs="24" :md="12">
          <div class="section">
            <div class="section-title">🇨🇳 优先走国内</div>
            <el-select-v2
                class="forced_cn-select"
                v-model="forced_cn"
                multiple
                filterable
                :options="all_codes_options"
                placeholder="输入关键词搜索海外规则"
                style="width: 100%"
            />
          </div>
        </el-col>

        <!-- 优先海外规则 -->
        <el-col :xs="24" :md="12">
          <div class="section">
            <div class="section-title">🌍 优先走海外</div>
            <el-select-v2
                class="forced_overseas-select"
                v-model="forced_overseas"
                multiple
                filterable
                :options="all_codes_options"
                placeholder="输入关键词搜索海外规则"
                style="width: 100%"
            />
          </div>
        </el-col>
      </el-row>


      <el-row :gutter="20">
        <!-- 国内规则 -->
        <el-col :xs="24" :md="12">
          <div class="section">
            <div class="section-title">🇨🇳 国内规则</div>
            <el-select-v2
                class="cn-select"
                v-model="cn_list"
                multiple
                filterable
                :options="all_codes_options"
                placeholder="输入关键词搜索国内规则"
                style="width: 100%"
            />
          </div>
        </el-col>

        <!-- 海外规则 -->
        <el-col :xs="24" :md="12">
          <div class="section">
            <div class="section-title">🌍 海外规则</div>
            <el-select-v2
                class="overseas-select"
                v-model="overseas_list"
                multiple
                filterable
                :options="all_codes_options"
                placeholder="输入关键词搜索海外规则"
                style="width: 100%"
            />
          </div>
        </el-col>
      </el-row>

      <!-- DNS 规则优先级说明 -->
      <div class="rule-priority">
        <div class="rule-priority-title">📋 规则匹配优先级</div>
        <div class="rule-steps">
          <div class="rule-step">
            <span class="rule-badge overseas-force">优先海外</span>
            <span class="rule-arrow">→</span>
            <span class="rule-desc">最高优先，命中后直接走海外 DNS，用于修正国内宽泛规则的误伤</span>
          </div>
          <div class="rule-step">
            <span class="rule-badge cn-force">优先国内</span>
            <span class="rule-arrow">→</span>
            <span class="rule-desc">命中后直接走国内 DNS，用于业务强制指定域名</span>
          </div>
          <div class="rule-step">
            <span class="rule-badge overseas-default">海外规则</span>
            <span class="rule-arrow">→</span>
            <span class="rule-desc">GFW 等海外规则库宽泛匹配，命中走海外 DNS</span>
          </div>
          <div class="rule-step">
            <span class="rule-badge cn-default">国内规则</span>
            <span class="rule-arrow">→</span>
            <span class="rule-desc">国内白名单规则库，修正海外规则漏网的国内域名</span>
          </div>
          <div class="rule-step">
            <span class="rule-badge fallback">无命中</span>
            <span class="rule-arrow">→</span>
            <span class="rule-desc">未命中任何规则，默认走国内 DNS</span>
          </div>
        </div>
      </div>

      <el-alert
          class="doc-alert"
          type="info"
          show-icon
          :closable="false"
      >
        标签使用方法请参考：
        <a
            href="https://github.com/Loyalsoldier/v2ray-rules-dat?tab=readme-ov-file"
            target="_blank"
        >
          v2ray-rules-dat 文档
        </a>
      </el-alert>

      <div class="actions">
        <el-button type="primary" size="large" @click="update_rules">
          提交配置
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.rules-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.rules-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  flex-direction: column;
  font-size: 18px;
  font-weight: 600;
}

.card-header .sub {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.section {
  margin-bottom: 10px;
}

.section-title {
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 15px;
}

.doc-alert {
  margin-top: 20px;
}

.actions {
  margin-top: 20px;
  text-align: right;
}

.rule-priority {
  margin-top: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.rule-priority-title {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 12px;
}

.rule-steps {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rule-step {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rule-arrow {
  color: #c0c4cc;
  font-size: 14px;
}

.rule-badge {
  flex-shrink: 0;
  display: inline-block;
  padding: 2px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  width: 68px;
  text-align: center;
}

.rule-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

.overseas-force  { background: #fef0f0; color: #f56c6c; }
.cn-force        { background: #ecf5ff; color: #409eff; }
.overseas-default{ background: #fdf6ec; color: #e6a23c; }
.cn-default      { background: #f0f9eb; color: #67c23a; }
.fallback        { background: #f4f4f5; color: #909399; }
</style>