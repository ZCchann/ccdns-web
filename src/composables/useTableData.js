import { reactive } from 'vue'
import { ElMessage } from 'element-plus'

// useTableData
export function useTableData(getAllFunc) {
  const tableData = reactive([])  // 后端返回表格数据
  // 分页栏信息
  const page_struct = reactive({
    page: 1,
    page_size: 100,
    total: 0
  })

  // loadData 读取页面所有数据信息
  const loadData = async () => {
    try {
      const response = await getAllFunc(page_struct)
      if (response.data) {
        tableData.length = 0
        tableData.push(...response.data.data)
        // page_struct.total = response.data.data.total
      }
    } catch (error) {
      ElMessage.error(error.message)
    }
  }

  // 页面单页显示数量切换事件
  const handleSizeChange = async (val) => {
    page_struct.page_size = val
    page_struct.page = 1
    await loadData()
  }
  // 页面切换事件
  const handleCurrentChange = async (val) => {
    page_struct.page = val
    await loadData()
  }

  return {
    tableData,
    page_struct,
    loadData,
    handleSizeChange,
    handleCurrentChange
  }
}
