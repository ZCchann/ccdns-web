<script setup>
import {Delete, Edit, Plus, Search} from "@element-plus/icons-vue";
import {onMounted, ref} from "vue";
import {forward_get_all, forward_add, forward_update, forward_del, forward_query} from "@/api/dns-v2-forward.js";
import {useTableData} from "../useTableData.js";
import {formatDate} from "@/utils/data.js";
import {useForm} from "@/composables/useForm.js";
import BaseEditDialog from "@/components/common/BaseEditDialog.vue";
import Forward_edit from "@/views/dns-v2/forward/forward_edit.vue";
import {ElMessage, ElMessageBox} from "element-plus";

const searchText = ref('')
const formatDateTime = (row, column, cellValue) => formatDate(cellValue, 'datetime')

const defaultFormData = {
  id: 0,
  name: '',
  pattern: '',
  match_type: '',
  upstream_type: '',
  upstream_dns: [],
  upstream_gfw_type: '',
  upstream_gfw_dns: [],
  priority: 10,
  enabled: false,
  description: '',
  default_ttl: 600
}

// 页面函数
const {
  tableData,
  page_struct,
  loadData,
  handleSizeChange,
  handleCurrentChange
} = useTableData(forward_get_all)

const {
  editVisible,
  formData,
  handleEdit,
  handleAdd,
  handleSubmit,
  handleClose
} = useForm(defaultFormData, forward_add, forward_update)


// 搜索方法
const search = async () => {
  if (searchText.value === '') {
    await loadData()
  } else {
    try {
      // 导入结构体 后端需要传入结构体
      // defaultFormData.zone = searchText.value
      // 向后端发送post请求
      const response = await forward_query(searchText.value)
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

// 处理表单提交
const onFormSubmit = async () => {
  const success = await handleSubmit()
  if (success) {
    await loadData()
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？')
    await forward_del(row)
    ElMessage.success('删除成功')
    await loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + error.response?.data?.message)
    }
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
        <el-button type="success" @click="handleAdd" :icon="Plus">新增转发规则</el-button>
      </el-form-item>
      <el-form-item>
        <el-input
            v-model="searchText"
            style="width: 400px"
            placeholder="请输入域名"
            @keydown.enter="search"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search" :icon="Search">查询</el-button>
      </el-form-item>
    </el-form>
  </div>

  <!-- 主体表格 -->
  <div class="main-container">
    <div class="form">
      <el-table :data="tableData" style="width: 100%" height="100%">
        <el-table-column prop="name" label="规则名称"/>
        <el-table-column prop="pattern" label="域名名称"/>
        <el-table-column prop="priority" label="优先级"/>
        <el-table-column prop="enabled" label="是否启用">
          <template #default="scope">
            <el-switch
                v-model="scope.row.enabled"
                @change="update_recursion(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="description" label="用途"/>
        <el-table-column prop="created_at" label="创建时间" :formatter="formatDateTime"/>
        <el-table-column prop="updated_at" label="最后更新时间" :formatter="formatDateTime"/>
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

  <!-- 编辑弹窗 -->
  <!-- BaseEditDialog 外框 公共部分 -->
  <BaseEditDialog
      v-model:visible="editVisible"
      :title="formData.id ? '编辑转发规则' : '新增转发规则'"
      width="800px"
      @submit="onFormSubmit"
      @close="handleClose"
  >
    <!--  DnsForm 内框  -->
    <forward_edit :form-data="formData"/>
  </BaseEditDialog>

</template>

<style scoped>
.search {
  margin-bottom: 20px;
}

.main-container {
  height: calc(109vh - 230px);
  display: flex;
  flex-direction: column;
  margin: 0 20px;
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.form {
  flex: 1;
  overflow: hidden;
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  margin-top: 16px;
  flex-shrink: 0;
}
</style>