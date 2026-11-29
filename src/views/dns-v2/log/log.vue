<script setup>
import {query_log} from "@/api/dns-log.js";
import {onMounted, onUnmounted, reactive, ref, nextTick} from "vue";
import {ElMessage} from 'element-plus';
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
  startTime: new Date(new Date().getTime() - 24 * 60 * 60 * 1000), // 默认24小时前
  endTime: new Date(), // 当前时间
  queryDomain: '',
  queryType: '',
  responseStatus: '',
  sourceAddress: '',
  parseNode: '',
  minLatency: null,
  maxLatency: null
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
    text: '6小时前', value: () => {
      const d = new Date();
      d.setTime(d.getTime() - 3600 * 1000 * 6);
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
    text: '3天前', value: () => {
      const d = new Date();
      d.setTime(d.getTime() - 3600 * 1000 * 24 * 3);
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

// 查询类型选项
const queryTypes = [
  {label: '全部', value: ''},
  {label: 'A', value: 'A'},
  {label: 'AAAA', value: 'AAAA'},
  {label: 'CNAME', value: 'CNAME'},
  {label: 'MX', value: 'MX'},
  {label: 'TXT', value: 'TXT'},
  {label: 'NS', value: 'NS'},
  {label: 'PTR', value: 'PTR'},
  {label: 'HTTPS', value: 'HTTPS'},
  {label: 'SVCB', value: 'SVCB'}
]

// 响应状态选项
const responseStatuses = [
  {label: '全部', value: ''},
  {label: 'NOERROR', value: 'NOERROR'},
  {label: 'NXDOMAIN', value: 'NXDOMAIN'},
  {label: 'SERVFAIL', value: 'SERVFAIL'},
  {label: 'REFUSED', value: 'REFUSED'}
]

// 计算表格高度
const calculateTableHeight = () => {
  nextTick(() => {
    // 获取窗口高度
    const windowHeight = window.innerHeight
    // 减去头部、搜索区域、卡片间距、分页器等高度
    const searchCardHeight = 320 // 搜索表单高度（包括 card header 和 padding）
    const otherHeight = 200 // 其他元素高度（容器 padding、分页器、间距等）

    tableHeight.value = windowHeight - searchCardHeight - otherHeight

    // 设置最小高度
    if (tableHeight.value < 500) {
      tableHeight.value = 500
    }
  })
}

// 获取日志数据
const GetLog = async () => {
  loading.value = true

  try {
    const reqdata = {
      page: pagination.page,
      page_size: pagination.pageSize,
      start_time: queryForm.startTime.toISOString(),
      end_time: queryForm.endTime.toISOString(),
      query_domain: queryForm.queryDomain || undefined,
      query_type: queryForm.queryType || undefined,
      response_status: queryForm.responseStatus || undefined,
      source_address: queryForm.sourceAddress || undefined,
      parse_node: queryForm.parseNode || undefined,
      min_latency: queryForm.minLatency || undefined,
      max_latency: queryForm.maxLatency || undefined
    }

    const response = await query_log(reqdata)

    if (response.data && response.data.result) {
      tableData.value = response.data.data.list || []
      pagination.total = response.data.data.total || 0

      // 数据更新后滚动到顶部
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
    console.error('查询日志失败:', error)
    ElMessage.error('查询日志失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1 // 重置到第一页
  GetLog()
}

// 重置
const handleReset = () => {
  queryForm.startTime = new Date(new Date().getTime() - 24 * 60 * 60 * 1000)
  queryForm.endTime = new Date()
  queryForm.queryDomain = ''
  queryForm.queryType = ''
  queryForm.responseStatus = ''
  queryForm.sourceAddress = ''
  queryForm.parseNode = ''
  queryForm.minLatency = null
  queryForm.maxLatency = null
  pagination.page = 1
  GetLog()
}

// 分页大小改变
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.page = 1
  GetLog()
}

// 当前页改变
const handleCurrentChange = (val) => {
  pagination.page = val
  GetLog()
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

// 格式化延迟（带颜色标识）
const getLatencyClass = (latency) => {
  if (latency < 50) return 'latency-fast'
  if (latency < 200) return 'latency-normal'
  return 'latency-slow'
}

// 格式化解析结果
const formatParseResult = (results) => {
  if (!results || results.length === 0) return '无解析结果'

  // 去掉每个结果的类型前缀（如 "A:", "CNAME:" 等）
  return results.map(result => {
    // 如果包含冒号，取冒号后面的部分
    const colonIndex = result.indexOf(':')
    if (colonIndex !== -1) {
      return result.substring(colonIndex + 1)
    }
    return result
  }).join(', ')
}

// 响应状态标签类型
const getStatusType = (status) => {
  const statusMap = {
    'NOERROR': 'success',
    'NXDOMAIN': 'warning',
    'SERVFAIL': 'danger',
    'REFUSED': 'info'
  }
  return statusMap[status] || 'info'
}

onMounted(() => {
  GetLog()
  calculateTableHeight()

  // 监听窗口大小变化
  window.addEventListener('resize', calculateTableHeight)
})

// 组件卸载时移除监听
onUnmounted(() => {
  window.removeEventListener('resize', calculateTableHeight)
})
</script>

<template>
  <div class="dns-log-container">
    <!-- 查询表单 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <span class="card-title">DNS 查询日志</span>
      </template>

      <el-form :model="queryForm" label-width="100px" @submit.prevent="handleSearch">
        <el-row :gutter="20">
          <!-- 时间范围 -->
          <el-col :span="12">
            <el-form-item label="时间范围">
              <el-date-picker
                  v-model="queryForm.startTime"
                  type="datetime"
                  placeholder="开始时间"
                  :shortcuts="startShortcuts"
                  style="width: 48%; margin-right: 4%"
                  @keyup.enter="handleSearch"
              />
              <el-date-picker
                  v-model="queryForm.endTime"
                  type="datetime"
                  placeholder="结束时间"
                  style="width: 48%"
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <!-- 查询域名 -->
          <el-col :span="12">
            <el-form-item label="查询域名">
              <el-input
                  v-model="queryForm.queryDomain"
                  placeholder="支持模糊搜索，如: google"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <!-- 查询类型 -->
          <el-col :span="6">
            <el-form-item label="查询类型">
              <el-select
                  v-model="queryForm.queryType"
                  placeholder="请选择"
                  clearable
                  style="width: 100%"
                  @keyup.enter="handleSearch"
              >
                <el-option
                    v-for="item in queryTypes"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 响应状态 -->
          <el-col :span="6">
            <el-form-item label="响应状态">
              <el-select
                  v-model="queryForm.responseStatus"
                  placeholder="请选择"
                  clearable
                  style="width: 100%"
                  @keyup.enter="handleSearch"
              >
                <el-option
                    v-for="item in responseStatuses"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 源地址 -->
          <el-col :span="6">
            <el-form-item label="源地址">
              <el-input
                  v-model="queryForm.sourceAddress"
                  placeholder="如: 192.168.1.1"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <!-- 解析节点 -->
          <el-col :span="6">
            <el-form-item label="解析节点">
              <el-input
                  v-model="queryForm.parseNode"
                  placeholder="如: 223.5.5.5"
                  clearable
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <!-- 延迟范围 -->
          <el-col :span="12">
            <el-form-item label="延迟范围(ms)">
              <el-input-number
                  v-model="queryForm.minLatency"
                  placeholder="最小"
                  :min="0"
                  :controls="false"
                  style="width: 48%; margin-right: 4%"
                  @keyup.enter="handleSearch"
              />
              <el-input-number
                  v-model="queryForm.maxLatency"
                  placeholder="最大"
                  :min="0"
                  :controls="false"
                  style="width: 48%"
                  @keyup.enter="handleSearch"
              />
            </el-form-item>
          </el-col>

          <!-- 操作按钮 -->
          <el-col :span="12">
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
          <el-table-column prop="response_time" label="请求时间" width="160">
            <template #default="{ row }">
              {{ formatTime(row.response_time) }}
            </template>
          </el-table-column>

          <el-table-column prop="query_domain" label="查询域名" min-width="180" show-overflow-tooltip/>

          <el-table-column prop="query_type" label="类型" width="80" align="center">
            <template #default="{ row }">
              <el-tag size="small">{{ row.query_type }}</el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="response_status" label="状态" width="110" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.response_status)" size="small">
                {{ row.response_status }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="parse_latency_ms" label="延迟(ms)" width="80" align="center">
            <template #default="{ row }">
              <span :class="getLatencyClass(row.parse_latency_ms)">
                {{ row.parse_latency_ms }}
              </span>
            </template>
          </el-table-column>

          <el-table-column prop="source_address" label="源地址" width="150" show-overflow-tooltip/>

          <el-table-column prop="parse_result" label="解析结果" min-width="270" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatParseResult(row.parse_result) }}
            </template>
          </el-table-column>

          <el-table-column prop="query_flags" label="客户端请求标签" width="130" show-overflow-tooltip/>
          <el-table-column prop="response_flags" label="服务器请求标签" width="130" show-overflow-tooltip/>
          <el-table-column prop="parse_node" label="解析节点" width="130" show-overflow-tooltip/>

          <el-table-column prop="protocol_type" label="协议" width="60" align="center"/>

          <el-table-column prop="dns_server_ip" label="DNS服务器" width="100" show-overflow-tooltip/>
        </el-table>
      </div>

      <!-- 分页固定在底部 -->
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
.dns-log-container {
  height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-top: -10px; /* 向上偏移 20px */
  /* 去掉顶部 padding */
  padding: 0 20px 20px;
}

.search-card {
  margin-bottom: 12px;
  flex-shrink: 0; /* 防止搜索卡片被压缩 */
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

/* 表格容器 */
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

/* 分页固定在底部 */
.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 16px 0 0 0;
  border-top: 1px solid #ebeef5;
  margin-top: 16px;
  flex-shrink: 0; /* 防止分页器被压缩 */
}

/* 延迟颜色标识 */
.latency-fast {
  color: #67c23a;
  font-weight: 600;
}

.latency-normal {
  color: #e6a23c;
  font-weight: 600;
}

.latency-slow {
  color: #f56c6c;
  font-weight: 600;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .dns-log-container {
    padding: 10px;
  }
}
</style>