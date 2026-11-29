import {reactive, ref} from 'vue'
import {ElMessage, ElNotification} from 'element-plus'

// editWindowType 编辑窗口状态 确认传入的是编辑还是新增 true为编辑 false为新增
export function useForm(defaultData, submitFn, updateFn) {
    const editVisible = ref(false) // 窗口开关 为true 窗口打开
    const editWindowType = ref(false) // 确认窗口是否为编辑 true为编辑 false为新增
    const formData = reactive({...defaultData})

    const resetForm = () => {
        // Create a deep copy of defaultData
        const deepCopy = JSON.parse(JSON.stringify(defaultData))

        // Reset all existing properties in formData
        for (const key in formData) {
            // If the key exists in defaultData, use that value
            if (key in deepCopy) {
                formData[key] = deepCopy[key]
            } else {
                // For properties that don't exist in defaultData but exist in formData
                // (like in the virtual server case), reset them appropriately
                if (Array.isArray(formData[key])) {
                    formData[key] = []
                } else if (typeof formData[key] === 'object' && formData[key] !== null) {
                    formData[key] = {}
                } else if (typeof formData[key] === 'number') {
                    formData[key] = 0
                } else if (typeof formData[key] === 'string') {
                    formData[key] = ''
                } else if (typeof formData[key] === 'boolean') {
                    formData[key] = false
                }
            }
        }

        // Ensure all properties from defaultData are present in formData
        for (const key in deepCopy) {
            if (!(key in formData)) {
                formData[key] = deepCopy[key]
            }
        }
    }

    // 编辑按钮
    const handleEdit = (row) => {
        editVisible.value = true // 窗口打开
        editWindowType.value = true // 编辑模式
        Object.assign(formData, row)

    }

    // 新增按钮
    const handleAdd = () => {
        resetForm()
        editVisible.value = true // 窗口打开
        editWindowType.value = false // 新增模式
    }

    const handleSubmit = async () => {
        try {
            const fn = editWindowType.value ? updateFn : submitFn

            // 先排除时间字段
            const {created_at, updated_at, ...tempData} = formData

            // 如果是新增,再排除 id
            let submitData
            if (editWindowType.value) {
                // 编辑:保留 id
                submitData = tempData
            } else {
                // 新增:排除 id
                const {id, ...newData} = tempData
                submitData = newData
            }

            const response = await fn(submitData)
            if (response && response.data && response.data.result) {
                ElMessage.success('提交成功')
                if (response.data.message !== "" && response.data.message !== "success") {
                    ElNotification({
                        title: '解析器推送异常',
                        message: response.data.message,
                        type: 'error',
                        duration: 0
                    })
                }

                resetForm()
                editWindowType.value = false
                editVisible.value = false
                return response.data
            } else {
                ElMessage.error(response?.data?.message || '提交失败')
                return false
            }
        } catch (error) {
            ElMessage.error(error.response?.data?.message || '提交失败')
        }
        return false
    }
    const handleClose = () => {
        resetForm()
    }

    return {
        editVisible,
        editWindowType,
        formData,
        handleEdit,
        handleAdd,
        handleSubmit,
        handleClose
    }
}
