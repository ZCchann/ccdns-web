<script setup>
import {query_login_log} from "@/api/dns-log.js";
import {onMounted, onUnmounted, reactive, ref, nextTick} from "vue";
import {ElMessage} from "element-plus";
import {Search, RefreshLeft} from '@element-plus/icons-vue'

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
  username: '',
  sourceIp: '',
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
]

// 登录状态选项
const statusOptions = [
  {label: '全部', value: ''},
  {label: '成功', value: 1},
  {label: '失败', value: 0}
]

// 计算表格高度
const calculateTableHeight = () => {
  nextTick(() => {
    const windowHeight = window.innerHeight
    const searchCardHeight = 200
    const otherHeight = 200

    tableHeight.value = windowHeight - searchCardHeight - otherHeight

    if (tableHeight.value < 500) {
      tableHeight.value = 500
    }
  })
}

// 获取登录日志
const getLoginLog = async () => {
  loading.value = true

  try {
    const requestData = {
      page: pagination.page,
      page_size: pagination.pageSize,
      username: queryForm.username || undefined,
      source_ip: queryForm.sourceIp || undefined,
      status: queryForm.status === '' ? undefined : queryForm.status,
      start_time: queryForm.startTime ? queryForm.startTime.toISOString() : undefined,
      end_time: queryForm.endTime ? queryForm.endTime.toISOString() : undefined
    }

    const response = await query_login_log(requestData)

    if (response.data && response.data.result) {
      tableData.value = response.data.data.list || []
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
    console.error('查询登录日志失败:', error)
    ElMessage.error('查询登录日志失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getLoginLog()
}

// 重置
const handleReset = () => {
  queryForm.username = ''
  queryForm.sourceIp = ''
  queryForm.status = ''
  queryForm.startTime = new Date(new Date().getTime() - 24 * 60 * 60 * 1000)
  queryForm.endTime = new Date()
  pagination.page = 1
  getLoginLog()
}

// 分页大小改变
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  getLoginLog()
}

// 当前页改变
const handleCurrentChange = (val) => {
  pagination.page = val
  getLoginLog()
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

onMounted(() => {
  getLoginLog()
  calculateTableHeight()
  window.addEventListener('resize', calculateTableHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', calculateTableHeight)
})
</script>

<template>
  <div class="login-log-container">
    <!-- 查询表单 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <span class="card-title">登录日志</span>
      </template>

      <el-form :model="queryForm" label-width="100px" @submit.prevent="handleSearch">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="用户名">
              <el-input
                  v-model="queryForm.username"
                  placeholder="请输入用户名"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="登录IP">
              <el-input
                  v-model="queryForm.sourceIp"
                  placeholder="如: 192.168.1.1"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="登录状态">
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
        </el-row>

        <el-row :gutter="20">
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

          <el-col :span="12">
            <el-form-item label-width="0">
              <el-button type="primary" @click="handleSearch" :loading="loading">
                <el-icon><Search/></el-icon>
                查询
              </el-button>
              <el-button @click="handleReset">
                <el-icon><RefreshLeft/></el-icon>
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
          <el-table-column prop="username" label="用户名" width="150"/>
          <el-table-column prop="source_ip" label="登录IP" width="150"/>

          <el-table-column prop="status" label="登录状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="fail_reason" label="失败原因" width="180" show-overflow-tooltip/>

          <el-table-column prop="created_at" label="登录时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.created_at) }}
            </template>
          </el-table-column>

          <el-table-column prop="user_agent" label="客户端信息" min-width="300" show-overflow-tooltip/>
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
  </div>
</template>

<style scoped>
.login-log-container {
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

@media (max-width: 768px) {
  .login-log-container {
    padding: 10px;
  }
}
</style>