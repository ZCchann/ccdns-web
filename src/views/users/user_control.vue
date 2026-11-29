<script setup>
import {onMounted, reactive, ref} from "vue";
import {get_all_user, user_add, user_delete, user_update} from "@/api/users.js";
import {useTableData} from "/src/composables/useTableData.js";
import {Delete, Edit, Plus, Search} from "@element-plus/icons-vue";
import {useForm} from "@/composables/useForm.js";
import BaseEditDialog from "@/components/common/BaseEditDialog.vue";
import User_edit from "@/views/users/user_edit.vue";
import {apiKey_add, apiKey_delete, apiKey_update, get_all_apiKey} from "@/api/api_key.js";
import Apikey_edit from "@/views/users/apikey_edit.vue";
import {ElMessage, ElMessageBox} from "element-plus";

const searchText = ref('')
const form = reactive({
  old_password: '',
  new_password: '',
})

const defaultFormData = {
  id: 0,
  username: '',
  password: ''
}

const ApiKeyFormData = {
  id: 0,
  api_key: '',
  ip_allowed: false,
  ip_allowed_list: '',
  comment: ''
}

const {
  tableData,
  page_struct,
  loadData,
  handleSizeChange,
  handleCurrentChange
} = useTableData(get_all_user)

const {
  tableData: api_tableData,
  page_struct: api_page_struct,
  loadData: api_loadData,
  handleSizeChange: api_handleSizeChange,
  handleCurrentChange: api_handleCurrentChange
} = useTableData(get_all_apiKey)

const {
  editVisible,
  formData,
  handleEdit,
  handleAdd,
  handleSubmit,
  handleClose
} = useForm(defaultFormData, user_add, user_update)

const {
  editVisible: api_editVisible,
  formData: api_formData,
  handleEdit: api_handleEdit,
  handleAdd: api_handleAdd,
  handleSubmit: api_handleSubmit,
  handleClose: api_handleClose
} = useForm(ApiKeyFormData, apiKey_add, apiKey_update)

const onFormSubmit = async () => {
  const success = await handleSubmit()
  if (success) await loadData()
}

const drawerVisible = ref(false)
const newApiKey = ref('')

function copyApiKey() {
  const text = newApiKey.value

  // HTTPS 环境用 clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      ElMessage.success('已复制到剪贴板')
    })
    return
  }

  // HTTP 环境降级方案
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()
  try {
    document.execCommand('copy')
    ElMessage.success('已复制到剪贴板')
  } catch (e) {
    ElMessage.error('复制失败，请手动复制')
  } finally {
    document.body.removeChild(textarea)
  }
}

const api_onFormSubmit = async () => {
  const result = await api_handleSubmit()
  if (result) {
    await api_loadData()
    if (result.data?.api_key) {
      newApiKey.value = result.data.api_key
      drawerVisible.value = true
    }
  }
}

const api_HandleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？')
    await apiKey_delete(row)
    ElMessage.success('删除成功')
    await api_loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + error.response?.data?.message)
    }
  }
}


const UserHandleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？')
    await user_delete(row)
    ElMessage.success('删除成功')
    await loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + error.response?.data?.message)
    }
  }
}

const headerStyle = {background: '#f5f7fa', color: '#606266', fontWeight: 600}
onMounted(() => {
  loadData()
  api_loadData()
})
</script>

<template>
  <div class="page-wrap">

    <!-- 普通用户卡片 -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">
          <span class="card-title-icon user-icon">
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.5"/><path
                d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </span>
          <span>管理用户</span>
          <el-tag size="small" type="info" style="margin-left:8px">{{ tableData?.length ?? 0 }}</el-tag>
        </div>
        <div class="card-actions">
          <el-input
              v-model="searchText"
              placeholder="搜索用户名"
              :prefix-icon="Search"
              style="width: 200px; margin-right: 10px"
          />
          <el-button type="primary" :icon="Plus" @click="handleAdd">新增用户</el-button>
        </div>
      </div>

      <el-table :data="tableData" style="width: 100%" :header-cell-style="headerStyle">
        <el-table-column prop="username" label="用户名"/>
        <el-table-column label="操作" width="220" align="right">
          <template #default="scope">
            <el-button type="primary" :icon="Edit" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" :icon="Delete" @click="UserHandleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- API Key 卡片 -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">
          <span class="card-title-icon api-icon">
            <svg viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor"
                                                       stroke-width="1.5"/><path
                d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke="currentColor" stroke-width="1.5"/><line x1="12"
                                                                                                             y1="12"
                                                                                                             x2="12"
                                                                                                             y2="16"
                                                                                                             stroke="currentColor"
                                                                                                             stroke-width="1.5"
                                                                                                             stroke-linecap="round"/><circle
                cx="12" cy="12" r="1" fill="currentColor"/></svg>
          </span>
          <span>API Key</span>
          <el-tag size="small" type="info" style="margin-left:8px">{{ api_tableData?.length ?? 0 }}</el-tag>
        </div>
        <el-button type="primary" :icon="Plus" @click="api_handleAdd">新增 API Key</el-button>
      </div>

      <el-table :data="api_tableData" style="width: 100%" :header-cell-style="headerStyle">
        <el-table-column prop="comment" label="备注"/>
        <el-table-column prop="ip_allowed" label="是否开启IP限制">
          <template #default="scope">
            <el-switch v-model="scope.row.ip_allowed" disabled/>
          </template>
        </el-table-column>
        <el-table-column prop="ip_allowed_list" label="允许 IP 段" show-overflow-tooltip/>
        <el-table-column label="操作" width="220" align="right">
          <template #default="scope">
            <el-button type="primary" :icon="Edit" @click="api_handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" :icon="Delete" @click="api_HandleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

  </div>

  <!-- API Key 抽屉 -->
  <el-drawer
      v-model="drawerVisible"
      title="API Key 创建成功"
      direction="rtl"
      size="480px"
      :close-on-click-modal="false"
  >
    <div class="apikey-drawer">
      <el-alert
          title="请妥善保存此 API Key，关闭后将无法再次查看"
          type="warning"
          :closable="false"
          style="margin-bottom: 24px"
      />
      <div class="apikey-label">你的 API Key</div>
      <div class="apikey-box">
        <code class="apikey-text">{{ newApiKey }}</code>
        <el-button type="primary" size="small" @click="copyApiKey">复制</el-button>
      </div>
    </div>
  </el-drawer>

  <!-- 用户编辑弹窗 -->
  <BaseEditDialog
      v-model:visible="editVisible"
      :title="formData.id ? '编辑用户' : '新增用户'"
      width="600px"
      @submit="onFormSubmit"
      @close="handleClose"
  >
    <user_edit :form-data="formData"/>
  </BaseEditDialog>

  <!-- API Key 编辑弹窗 -->
  <BaseEditDialog
      v-model:visible="api_editVisible"
      :title="api_formData.id ? '编辑 API Key' : '新增 API Key'"
      @submit="api_onFormSubmit"
      @close="api_handleClose"
  >
    <apikey_edit :form-data="api_formData"/>
  </BaseEditDialog>
</template>

<style scoped>
.page-wrap {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 4px 0;
}

.card {
  background: #fff;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafafa;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.card-title-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
}

.card-title-icon svg {
  width: 15px;
  height: 15px;
}

.user-icon {
  background: #ecf5ff;
  color: #409eff;
}

.api-icon {
  background: #f0f9eb;
  color: #67c23a;
}

.card-actions {
  display: flex;
  align-items: center;
}

/* 抽屉 */
.apikey-drawer {
  padding: 8px 4px;
}

.apikey-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.apikey-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  gap: 12px;
}

.apikey-text {
  font-family: 'Courier New', monospace;
  font-size: 13px;
  color: #303133;
  word-break: break-all;
  flex: 1;
}
</style>
