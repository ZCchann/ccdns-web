<script setup>
import {query_operation_log} from "@/api/dns-log.js";
import {onMounted, onUnmounted, reactive, ref, nextTick} from "vue";
import {ElMessage} from "element-plus";
import {Search, RefreshLeft, View} from '@element-plus/icons-vue'

// 表格数据
const tableData = ref([])
const loading = ref(false)
const tableRef = ref(null)

// 表格高度
const tableHeight = ref(600)

// 分页数据
const pagination = reactive({
  page: 1,
  pageSize: 50,
  total: 0
})

// 查询表单
const queryForm = reactive({
  operator: '',
  sourceIp: '',
  module: '',
  action: '',
  resourceType: '',
  resourceName: '',
  status: '',
  startTime: new Date(new Date().getTime() - 24 * 60 * 60 * 1000),
  endTime: new Date()
})

// 快捷时间选项
const startShortcuts = [
  {
    text: '1小时前', value: () => {
      const d = new Date();
      d.setTime(d.getTime() - 3600 * 1000);
      return d
    }
  },
  {
    text: '24小时前', value: () => {
      const d = new Date();
      d.setTime(d.getTime() - 3600 * 1000 * 24);
      return d
    }
  },
  {
    text: '7天前', value: () => {
      const d = new Date();
      d.setTime(d.getTime() - 3600 * 1000 * 24 * 7);
      return d
    }
  },
  {
    text: '30天前', value: () => {
      const d = new Date();
      d.setTime(d.getTime() - 3600 * 1000 * 24 * 30);
      return d
    }
  },
]

// 模块选项
const moduleOptions = [
  {label: '全部', value: ''},
  {label: 'DNS Zone', value: 'dns-zone'},
  {label: 'DNS 记录', value: 'dns-record'},
  {label: '转发规则', value: 'forward_rule'},
  {label: '解析器节点', value: 'resolver'},
  {label: 'API 用户', value: 'api_user'},
  {label: '后台用户', value: 'web_user'},
  {label: 'Geosite 规则', value: 'geosite'},
]

// 操作类型选项
const actionOptions = [
  {label: '全部', value: ''},
  {label: '新增', value: 'add'},
  {label: '更新', value: 'update'},
  {label: '删除', value: 'delete'},
  {label: '强制删除', value: 'force_delete'},
  {label: '推送', value: 'push'},
]

// action 标签类型
const actionTagType = (value) => {
  const typeMap = {
    add: 'success',
    update: 'primary',
    delete: 'danger',
    force_delete: 'danger',
    push: 'info'
  }
  return typeMap[value] || 'info'
}

// 状态选项
const statusOptions = [
  {label: '全部', value: ''},
  {label: '成功', value: 1},
  {label: '失败', value: 0}
]

// 详情弹窗
const detailDialogVisible = ref(false)
const currentDetail = ref(null)

// 计算表格高度
const calculateTableHeight = () => {
  nextTick(() => {
    const windowHeight = window.innerHeight
    const searchCardHeight = 260
    const otherHeight = 200

    tableHeight.value = windowHeight - searchCardHeight - otherHeight

    if (tableHeight.value < 500) {
      tableHeight.value = 500
    }
  })
}

// 获取操作日志
const getOperationLog = async () => {
  loading.value = true

  try {
    const requestData = {
      page: pagination.page,
      page_size: pagination.pageSize,
      operator: queryForm.operator || undefined,
      source_ip: queryForm.sourceIp || undefined,
      module: queryForm.module || undefined,
      action: queryForm.action || undefined,
      resource_type: queryForm.resourceType || undefined,
      resource_name: queryForm.resourceName || undefined,
      status: queryForm.status === '' ? undefined : queryForm.status,
      start_time: queryForm.startTime ? queryForm.startTime.toISOString() : undefined,
      end_time: queryForm.endTime ? queryForm.endTime.toISOString() : undefined
    }

    const response = await query_operation_log(requestData)

    if (response.data && response.data.result) {
      tableData.value = response.data.data.logs || []
      pagination.total = response.data.data.total || 0

      await nextTick(() => {
        tableRef.value?.scrollTo({top: 0})
      })

      if (tableData.value.length === 0) {
        ElMessage.info('未查询到相关日志')
      }
    } else {
      ElMessage.error(response.data?.message || '查询失败')
    }
  } catch (error) {
    console.error('查询操作日志失败:', error)
    ElMessage.error('查询操作日志失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getOperationLog()
}

// 重置
const handleReset = () => {
  queryForm.operator = ''
  queryForm.sourceIp = ''
  queryForm.module = ''
  queryForm.action = ''
  queryForm.resourceType = ''
  queryForm.resourceName = ''
  queryForm.status = ''
  queryForm.startTime = new Date(new Date().getTime() - 24 * 60 * 60 * 1000)
  queryForm.endTime = new Date()
  pagination.page = 1
  getOperationLog()
}

// 分页大小改变
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getOperationLog()
}

// 当前页改变
const handleCurrentChange = (val) => {
  pagination.page = val
  getOperationLog()
}

// 查看详情
const handleViewDetail = (row) => {
  currentDetail.value = row
  detailDialogVisible.value = true
}

// 格式化时间
const formatTime = (time) => {
  if (!time) return '-'
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 格式化 JSON 数据用于详情展示
const formatJson = (jsonStr) => {
  if (!jsonStr) return '-'
  try {
    const obj = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr
    return JSON.stringify(obj, null, 2)
  } catch (e) {
    return jsonStr
  }
}

// module 展示文本
const moduleText = (value) => {
  const found = moduleOptions.find(item => item.value === value)
  return found ? found.label : value
}

// action 展示文本
const actionText = (value) => {
  const found = actionOptions.find(item => item.value === value)
  return found ? found.label : value
}

onMounted(() => {
  getOperationLog()
  calculateTableHeight()
  window.addEventListener('resize', calculateTableHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', calculateTableHeight)
})
</script>

<template>
  <div class="operation-log-container">
    <!-- 查询表单 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <span class="card-title">操作日志</span>
      </template>

      <el-form :model="queryForm" label-width="90px" @submit.prevent="handleSearch">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="操作人">
              <el-input
                  v-model="queryForm.operator"
                  placeholder="用户名或 apikey"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="来源IP">
              <el-input
                  v-model="queryForm.sourceIp"
                  placeholder="如: 192.168.1.1"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="模块">
              <el-select
                  v-model="queryForm.module"
                  placeholder="请选择"
                  clearable
                  style="width: 100%"
              >
                <el-option
                    v-for="item in moduleOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="操作类型">
              <el-select
                  v-model="queryForm.action"
                  placeholder="请选择"
                  clearable
                  style="width: 100%"
              >
                <el-option
                    v-for="item in actionOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="资源名称">
              <el-input
                  v-model="queryForm.resourceName"
                  placeholder="支持模糊搜索"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="操作结果">
              <el-select
                  v-model="queryForm.status"
                  placeholder="请选择"
                  clearable
                  style="width: 100%"
              >
                <el-option
                    v-for="item in statusOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="时间范围">
              <el-date-picker
                  v-model="queryForm.startTime"
                  type="datetime"
                  placeholder="开始时间"
                  :shortcuts="startShortcuts"
                  style="width: 48%; margin-right: 4%"
              />
              <el-date-picker
                  v-model="queryForm.endTime"
                  type="datetime"
                  placeholder="结束时间"
                  style="width: 48%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24" style="text-align: right">
            <el-form-item label-width="0">
              <el-button type="primary" @click="handleSearch" :loading="loading">
                <el-icon>
                  <Search/>
                </el-icon>
                查询
              </el-button>
              <el-button @click="handleReset">
                <el-icon>
                  <RefreshLeft/>
                </el-icon>
                重置
              </el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <div class="table-wrapper">
        <el-table
            ref="tableRef"
            :data="tableData"
            border
            stripe
            v-loading="loading"
            :height="tableHeight"
            style="width: 100%"
            :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
        >
          <el-table-column prop="created_at" label="操作时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.created_at) }}
            </template>
          </el-table-column>

          <el-table-column prop="operator" label="操作人" width="150" show-overflow-tooltip/>
          <el-table-column prop="source_ip" label="来源IP" width="100"/>

          <el-table-column prop="module" label="模块" width="120" align="center">
            <template #default="{ row }">
              <el-tag size="small">{{ moduleText(row.module) }}</el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="action" label="操作类型" width="110" align="center">
            <template #default="{ row }">
              <el-tag :type="actionTagType(row.action)" size="small">
                {{ actionText(row.action) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="resource_type" label="资源类型" width="110"/>
          <el-table-column prop="resource_name" label="资源名称" min-width="130" show-overflow-tooltip/>

          <el-table-column prop="status" label="结果" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="error_msg" label="错误信息" min-width="250" show-overflow-tooltip/>

          <el-table-column label="操作" width="90" fixed="right" align="center">
            <template #default="{ row }">
              <el-button type="primary" link @click="handleViewDetail(row)">
                <el-icon>
                  <View/>
                </el-icon>
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[20, 50, 100, 200, 500]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
        v-model="detailDialogVisible"
        title="操作详情"
        width="800px"
    >
      <template v-if="currentDetail">
        <el-descriptions :column="2" border size="large">
          <el-descriptions-item label="操作时间">{{ formatTime(currentDetail.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="操作人">{{ currentDetail.operator }}</el-descriptions-item>
          <el-descriptions-item label="来源IP">{{ currentDetail.source_ip }}</el-descriptions-item>
          <el-descriptions-item label="结果">
            <el-tag :type="currentDetail.status === 1 ? 'success' : 'danger'" size="small">
              {{ currentDetail.status === 1 ? '成功' : '失败' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="模块">{{ moduleText(currentDetail.module) }}</el-descriptions-item>
          <el-descriptions-item label="操作类型">{{actionText(currentDetail.action)}}
          </el-descriptions-item>
          <el-descriptions-item label="资源类型">{{ currentDetail.resource_type }}</el-descriptions-item>
          <el-descriptions-item label="资源名称">{{ currentDetail.resource_name }}</el-descriptions-item>
          <el-descriptions-item label="User-Agent" :span="2">{{
              currentDetail.user_agent || '-'
            }}
          </el-descriptions-item>
          <el-descriptions-item v-if="currentDetail.error_msg" label="错误信息" :span="2">
            <span style="color: #f56c6c">{{ currentDetail.error_msg }}</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-row :gutter="16" style="margin-top: 16px" v-if="currentDetail.before_data || currentDetail.after_data">
          <el-col :span="12" v-if="currentDetail.before_data">
            <div class="diff-title">变更前</div>
            <pre class="diff-content">{{ formatJson(currentDetail.before_data) }}</pre>
          </el-col>
          <el-col :span="12" v-if="currentDetail.after_data">
            <div class="diff-title">变更后</div>
            <pre class="diff-content">{{ formatJson(currentDetail.after_data) }}</pre>
          </el-col>
        </el-row>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.operation-log-container {
  height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-top: -10px;
  padding: 0 20px 20px;
}

.search-card {
  margin-bottom: 12px;
  flex-shrink: 0;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
}

.table-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-top: 0;
}

.table-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
}

.table-wrapper {
  flex: 1;
  overflow: hidden;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 16px 0 0 0;
  border-top: 1px solid #ebeef5;
  margin-top: 16px;
  flex-shrink: 0;
}

.diff-title {
  font-weight: 600;
  margin-bottom: 8px;
  color: #606266;
}

.diff-content {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 12px;
  font-size: 12px;
  max-height: 300px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

@media (max-width: 768px) {
  .operation-log-container {
    padding: 10px;
  }
}
</style>