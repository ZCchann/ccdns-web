<script setup>
import {ref, onMounted} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ArrowLeft, Delete, Edit, Plus, Search} from '@element-plus/icons-vue'
import {ElMessage, ElMessageBox, ElNotification} from 'element-plus'
import {
  record_get_by_zoneID,
  record_add,
  record_update,
  record_delete,
  record_query_for_host,
} from '@/api/dns-v2.js'  // 假设你有这个 API
import {formatDate} from '@/utils/data.js'
import {useTableData} from "../useTableData.js";
import {useForm} from "@/composables/useForm.js";
import BaseEditDialog from "@/components/common/BaseEditDialog.vue";
import DnsV2RecordForm from "@/views/dns-v2/components/DnsV2RecordForm.vue";

const searchText = ref('')
const route = useRoute()
const router = useRouter()
// 包装一下时间
const formatDateTime = (row, column, cellValue) => formatDate(cellValue, 'datetime')

//  声明路由接收的props
defineProps({
  zoneId: {
    type: [String, Number],
    default: null
  }
})

const defaultFormData = {
  id: 0,
  zone_id: 0,
  zone: '',
  host: '',
  type: '',
  data: '',
  ttl: 600,
  priority: 0,
  enabled: false,
  email: '',
  comment: ''
}

const {
  editVisible,
  formData,
  handleEdit,
  handleAdd,
  handleSubmit,
  handleClose
} = useForm(defaultFormData, record_add, record_update)

// 从路由获取参数
const zoneId = ref(route.params.zoneId)
const zoneName = ref(route.params.zoneName || route.query.zone)

const loading = ref(false)

// 返回列表页
const goBack = () => {
  router.back()
}


const update_enable = async (row) => {
  try {
    const response = await record_update({id: row.id, enabled: row.enabled})
    if (response.data.result) {
      ElMessage.success("更新域名状态成功")
      if (response.data.message !== "" && response.data.message !== "success")  {
        ElNotification({
          title: '解析器推送异常',
          message: response.data.message,
          type: 'error',
          duration: 0
        })
      }
    } else {
      ElMessage.error("更新域名状态失败 请检查: " + response.data.message)
    }

  } catch (error) {
    ElMessage.error("更新域名状态失败 请检查: " + error.data.message)
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？')
    const response = await record_delete({id: row.id, force: true})
    if (response.data.result) {
      ElMessage.success('删除成功')
      if (response.data.message !== "" && response.data.message !== "success")  {
        ElNotification({
          title: '解析器推送异常',
          message: response.data.message,
          type: 'error',
          duration: 0
        })
      }
    }else {
      ElMessage.error("删除失败 请检查: " + response.data.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + error.response?.data?.message)
    }
  }
  await loadData()
}

const handleAddRecord = () => {
  handleAdd()
  formData.zone_id = parseInt(zoneId.value)
  formData.zone = zoneName.value
}

const tableRef = ref(null)

// 页面函数
const {
  tableData,
  page_struct,
  loadData,
  handleSizeChange,
  handleCurrentChange
} = useTableData(record_get_by_zoneID, {zone_id: zoneId.value}, tableRef)

// 处理表单提交
const onFormSubmit = async () => {
  const success = await handleSubmit()
  if (success) {
    await loadData()
  }
}


// 搜索方法
const search = async () => {
  if (searchText.value === '') {
    await loadData()
  } else {
    try {
      const response = await record_query_for_host({host: searchText.value, zone_id: zoneId.value})
      if (response.data.result) {
        tableData.length = 0
        tableData.push(...response.data.data.list)  // 大写 L
        page_struct.total = response.data.data.total
      }
    } catch (error) {
      ElMessage.error('查询失败: ' + error.response?.data?.message)
    }
  }
}

onMounted(async () => {
  await loadData()
})
</script>

<template>
  <div class="record-container">
    <!-- 头部 -->
    <div class="header">
      <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
      <h2>{{ zoneName }} - DNS 记录列表</h2>
    </div>

    <div class="search">
      <el-form :inline="true" @submit.prevent="">
        <el-form-item>
          <el-button type="success" @click="handleAddRecord" :icon="Plus">新增域名</el-button>
        </el-form-item>
        <el-form-item>
          <el-input
              v-model="searchText"
              style="width: 400px"
              placeholder="请输入域名 例如www"
              @keydown.enter="search"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search" :icon="Search">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 记录表格 -->
    <div class="main-container">
      <el-table ref="tableRef" :data="tableData" v-loading="loading" style="width: 100%" height="calc(100vh - 280px)">
        <el-table-column prop="host" label="主机记录"/>
        <el-table-column prop="type" label="记录类型"/>
        <el-table-column prop="data" label="记录值"/>
        <el-table-column prop="ttl" label="TTL"/>
        <el-table-column prop="enabled" label="启用状态">
          <template #default="scope">
            <el-switch
                v-model="scope.row.enabled"
                @change="update_enable(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="email" label="资产人"/>
        <el-table-column prop="comment" label="用途"/>
        <el-table-column prop="created_at" label="创建时间" :formatter="formatDateTime"/>
        <el-table-column prop="updated_at" label="更新时间" :formatter="formatDateTime"/>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" :icon="Edit" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger"  :icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-bar">
        <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            v-model:current-page="page_struct.page"
            v-model:page-size="page_struct.page_size"
            :total="page_struct.total"
            :page-sizes="[20, 50, 100, 200]"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>

  <BaseEditDialog
      v-model:visible="editVisible"
      :title="formData.id ? '编辑DNS记录' : '新增DNS记录'"
      @submit="onFormSubmit"
      @close="handleClose"
  >
    <!--  DnsForm 内框  -->
    <DnsV2RecordForm
        :form-data="formData"
        :zone_id="zoneId"

    />
  </BaseEditDialog>
</template>

<style scoped>
.record-container {
  padding: 20px;
}

.header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.header h2 {
  margin: 0;
}

.main-container {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  height: calc(103vh - 230px); /* 和外层页面保持一致 */
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  margin-top: 16px; /* 去掉 auto，用固定间距 */
  flex-shrink: 0;
}
</style>