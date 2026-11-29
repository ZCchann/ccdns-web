/**
 * 格式化日期时间
 * @param {string} dateString - ISO 格式的日期字符串
 * @param {string} format - 格式类型: 'datetime'(默认), 'date', 'time'
 * @returns {string} 格式化后的字符串
 */
export function formatDate(dateString, format = 'datetime') {
    if (!dateString) return ''

    const date = new Date(dateString)

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')

    switch (format) {
        case 'date':
            return `${year}年${month}月${day}日`
        case 'time':
            return `${hours}:${minutes}`
        case 'datetime':
            return `${year}年${month}月${day}日 ${hours}:${minutes}`
        case 'full':
            return `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`
        default:
            return `${year}年${month}月${day}日 ${hours}:${minutes}`
    }
}