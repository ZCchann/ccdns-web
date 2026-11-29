<script setup>
import {zone_get_all, zone_update, zone_del, zone_get_by_name, zone_add} from "@/api/dns-v2.js";
import {Delete, Edit, Plus, Search} from "@element-plus/icons-vue";
import {onMounted, ref} from "vue";
import {ElMessage, ElMessageBox} from "element-plus";
import Dnsv2Form from "@/views/dns-v2/components/Dnsv2Form.vue";
import BaseEditDialog from "@/components/common/BaseEditDialog.vue";
import {useForm} from "@/composables/useForm.js";
import {useTableData} from "../useTableData.js";
import {useRouter} from 'vue-router';
import {formatDate} from "@/utils/data.js";

const router = useRouter();
const searchText = ref('')

const formatDateTime = (row, column, cellValue) => formatDate(cellValue, 'datetime')

const defaultFormData = {
  id: 0,
  zone: '',
  recursion_enabled: false,
  comment: ''
}

// 页面函数
const {
  tableData,
  page_struct,
  loadData,
  handleSizeChange,
  handleCurrentChange
} = useTableData(zone_get_all)


const {
  editVisible,
  formData,
  handleEdit,
  handleAdd,
  handleSubmit,
  handleClose
} = useForm(defaultFormData, zone_add, zone_update)

// 添加:点击域名跳转到详情页
const handleZoneClick = (row) => {
  router.push({
    name: 'DnsRecordList',  // 目标路由名称
    params: {
      zoneId: row.id,
      zoneName: row.zone
    },
    query: {
      zone: row.zone  // 也可以通过 query 传参
    }
  })
}

// 递归开关 调用后端API
const update_recursion = async (row) => {
  try {
    const response = await zone_update({id: row.id, recursion_enabled: row.recursion_enabled})
    if (response.data.result) {
      ElMessage.success("更新递归状态成功")
    } else {
      ElMessage.error("更新递归状态失败 请检查: " + response.data.message)
    }

  } catch (error) {
    ElMessage.error("更新递归状态失败 请检查: " + error.data.message)
  }
}

// 删除事件
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？点击删除会删除此域名关联的所有二级域名')
    await zone_del({id: row.id, force: true})
    ElMessage.success('删除成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + error.response?.data?.message)
    }
  }
  await loadData()
}


// 搜索方法
const search = async () => {
  if (searchText.value === '') {
    await loadData()
  } else {
    try {
      // 导入结构体 后端需要传入结构体
      // defaultFormData.zone = searchText.value
      // 向后端发送post请求
      const response = await zone_get_by_name({zone: searchText.value})
      if (response.data) {

        // 清空当前搜索结果
        tableData.length = 0

        tableData.push(response.data.data)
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

onMounted(async () => {
  await loadData()
})
</script>

<template>
  <!--  搜索栏  -->
  <div class="search">
    <el-form :inline="true" @submit.prevent="">
      <el-form-item>
        <el-button type="success" @click="handleAdd" :icon="Plus">新增域名</el-button>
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
        <el-table-column prop="zone" label="域名">
          <template #default="scope">
            <span class="zone-link" @click="handleZoneClick(scope.row)">
              {{ scope.row.zone }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="record_count" label="记录数量"/>
        <el-table-column prop="recursion_enabled" label="是否开启递归">
          <template #default="scope">
            <el-switch
                v-model="scope.row.recursion_enabled"
                @change="update_recursion(scope.row)"
                :disabled="true"
            />
          </template>
        </el-table-column>
        <el-table-column prop="ipv6_enabled" label="是否开启IPV6递归">
          <template #default="scope">
            <el-switch
                v-model="scope.row.ipv6_enabled"
                @change="update_recursion(scope.row)"
                :disabled="true"
            />
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="用途"/>
        <el-table-column prop="created_at" label="创建时间" :formatter="formatDateTime"/>
        <el-table-column prop="updated_at" label="最后更新时间" :formatter="formatDateTime"/>

        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary"  @click="handleEdit(scope.row)" :icon="Edit">
              编辑
            </el-button>
            <el-button type="danger" @click="handleDelete(scope.row)" :icon="Delete">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页栏 -->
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
      :title="formData.id ? '编辑DNS记录' : '新增DNS记录'"
      @submit="onFormSubmit"
      @close="handleClose"
  >
    <!--  DnsForm 内框  -->
    <Dnsv2Form :form-data="formData"/>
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

.zone-link {
  color: #409eff;
  cursor: pointer;
  text-decoration: none;
}

.zone-link:hover {
  text-decoration: underline;
  color: #66b1ff;
}
</style>