import {reactive, nextTick} from 'vue'
import {ElMessage} from 'element-plus'

// useTableData
export function useTableData(getAllFunc, extraParams = {}, tableRef = null) {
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
            const params = {...page_struct, ...extraParams}
            const response = await getAllFunc(params)
            if (response.data && response.data.result) {
                tableData.length = 0
                tableData.push(...response.data.data.list)
                page_struct.total = response.data.data.total

                // 滚动到顶部
                await nextTick(() => {
                    tableRef?.value?.scrollTo({top: 0})
                })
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
