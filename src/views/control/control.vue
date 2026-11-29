<script setup>
import {useTableData} from "/src/composables/useTableData.js";
import {useForm} from "@/composables/useForm.js";
import {add_resolver, delete_resolver, get_all_resolver, GetByIP, update_resolver} from "@/api/control-api.js";
import {ElMessage, ElMessageBox} from "element-plus";
import {onMounted, ref} from "vue";
import {Delete, Edit, Plus, Search} from "@element-plus/icons-vue";
import BaseEditDialog from "@/components/common/BaseEditDialog.vue";
import Control_edit from "@/views/control/control_edit.vue";
import {formatDate} from "@/utils/data.js";
import StatusTag from "@/views/control/statusTag.vue";

const searchText = ref('')

const defaultFormData = {
  id: 0,
  ip: '',
  port: 5000,
  status: ''
}

const {
  tableData,
  page_struct,
  loadData,
  handleSizeChange,
  handleCurrentChange
} = useTableData(get_all_resolver)

const {
  editVisible,
  formData,
  handleEdit,
  handleAdd,
  handleSubmit,
  handleClose
} = useForm(defaultFormData, add_resolver, update_resolver)

// 包装一下时间
const formatDateTime = (row, column, cellValue) => formatDate(cellValue, 'datetime')

// 搜索方法
const search = async () => {
  if (searchText.value === '') {
    await loadData()
  } else {
    try {
      // 导入结构体 后端需要传入结构体
      // defaultFormData.zone = searchText.value
      // 向后端发送post请求
      const response = await GetByIP(searchText)
      console.log(response.data.data)  // 加这行看结构
      if (response.data.result) {
        // 清空当前搜索结果
        tableData.length = 0
        tableData.push(...response.data.data)
      }
    } catch (error) {
      ElMessage.error('查询失败: ' + error.response?.data?.message)
    }
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？')
    await delete_resolver(row)
    ElMessage.success('删除成功')
    await loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + error.response?.data?.message)
    }
  }
}

// 处理表单提交
const onFormSubmit = async () => {
  const success = await handleSubmit()
  if (success) {
    await loadData()
  }
}


onMounted(async () => {
  await loadData()
})

</script>

<template>
  <div class="search">
    <el-form :inline="true" @submit.prevent="">
      <el-form-item>
        <el-button type="success" @click="handleAdd" :icon="Plus">新增解析器</el-button>
      </el-form-item>
      <el-form-item>
        <el-input
            v-model="searchText"
            style="width: 400px"
            placeholder="请输入解析器IP"
            @keydown.enter=""
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search" :icon="Search">查询</el-button>
      </el-form-item>
    </el-form>
  </div>
  <div class="resolver_data">
    <div class="form">
      <el-table :data="tableData" style="width: 100%" height="100%">
        <el-table-column prop="ip" label="主机IP"/>
        <el-table-column prop="port" label="端口号"/>
        <el-table-column prop="status" label="当前状态">
          <template #default="scope">
            <statusTag :status="scope.row.status"/>
          </template>
        </el-table-column>
        <el-table-column prop="online" label="主机在线状态" align="center">
          <template #default="scope">
            <div class="online-status">
              <span class="dot" :class="scope.row.online ? 'dot-online' : 'dot-offline'"></span>
              <span>{{ scope.row.online ? '在线' : '离线' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="node_version" label="解析器版本"/>
        <el-table-column prop="node_git_commit" label="解析器更新内容"/>
        <el-table-column prop="last_seen" label="心跳时间" :formatter="formatDateTime"/>
        <el-table-column prop="created_at" label="创建时间" :formatter="formatDateTime"/>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" @click="handleEdit(scope.row)" :icon="Edit">
              编辑
            </el-button>
            <el-button type="danger" @click="handleDelete(scope.row)" :icon="Delete">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>

  <!-- 编辑弹窗 -->
  <!-- BaseEditDialog 外框 公共部分 -->
  <BaseEditDialog
      v-model:visible="editVisible"
      :title="formData.id ? '编辑解析器' : '新增解析器'"
      width="600px"
      @submit="onFormSubmit"
      @keydown.enter="onFormSubmit"
      @close="handleClose"
  >
    <!--  DnsForm 内框  -->
    <control_edit :form-data="formData"/>
  </BaseEditDialog>
</template>

<style scoped>
.online-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-online {
  background: #67c23a;
  box-shadow: 0 0 6px rgba(103, 194, 58, 0.6);
  animation: blink 2s ease-in-out infinite;
}

.dot-offline {
  background: #909399;
}

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}
</style>