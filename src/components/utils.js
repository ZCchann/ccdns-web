// validateIP IP地址验证规则
export const validateIP = (rule, value, callback) => {
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/
    if (!value) {
        callback(new Error('请输入IP地址'))
    } else if (!ipRegex.test(value)) {
        callback(new Error('请输入正确的IP地址格式'))
    } else {
        const parts = value.split('.')
        const valid = parts.every(part => {
            const num = parseInt(part)
            return num >= 0 && num <= 255
        })
        if (!valid) {
            callback(new Error('IP地址的每个数字必须在0-255之间'))
        } else {
            callback()
        }
    }
}