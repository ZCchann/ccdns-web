<script setup>
import { ElMessageBox } from 'element-plus'

const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  },
  title: {
    type: String,
    default: '编辑'
  },
  width: {
    type: String,
    default: '500px'
  }

})

const emit = defineEmits(['update:visible', 'close', 'submit'])

// 点击取消按钮时显示确认框
const handleCancel = async () => {
  try {
    await ElMessageBox.confirm('确定要关闭这个窗口吗？')
    emit('close')
    emit('update:visible', false)
  } catch (error) {
    // User cancelled
  }
}

// 点击右上角关闭按钮时直接关闭
const handleClose = () => {
  handleCancel()
}

const handleSubmit = async () => {
  emit('submit')
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <slot></slot>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>
