<script setup>
import {ref} from 'vue'
import {ElMessage, ElNotification} from 'element-plus'
import {DeleteCache} from "@/api/control-api.js";

const textarea = ref('')
const submit = async () => {

  const list = textarea.value
      .split('\n')
      .map(item => item.trim())
      .filter(item => item)

  try {
    const response = await DeleteCache(list)

    if (response.data.result) {
      const cacheResult = response.data.data
      let message = cacheResult.map(item => {
        if (item.error) {
          return `${item.resolver_ip} 删除失败: ${item.error}`
        }
        return `${item.resolver_ip} 删除成功: ${item.delete_count} 条`
      }).join('\n')

      ElNotification({
        title: 'DNS缓存清理结果',
        message: message,
        type: 'success',
        duration: 5000,
      })

    }

  } catch (error) {
    ElMessage.error('查询失败: ' + error.response.data.message)
  }
}
</script>

<template>
  <div class="dns-page">

    <el-card shadow="never" class="dns-card">

      <template #header>
        <div class="card-header">
          <span>DNS缓存删除</span>
          <span class="sub">
            输入需要清理的DNS记录，每行一个域名
          </span>
        </div>
      </template>


      <div class="section">

        <div class="section-title">
          DNS列表
        </div>

        <el-input
            v-model="textarea"
            :rows="8"
            type="textarea"
            placeholder="例如:
www.baidu.com
www.qq.com"
        />

      </div>


      <el-alert
          class="doc-alert"
          type="info"
          show-icon
          :closable="false"
      >
        支持批量删除，每行一个域名，提交后自动处理
      </el-alert>


      <div class="actions">
        <el-button
            type="primary"
            size="large"
            @click="submit"
        >
          提交清理
        </el-button>
      </div>


    </el-card>

  </div>
</template>


<style scoped>

.dns-page {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}


.dns-card {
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
  margin-bottom: 20px;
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

</style>