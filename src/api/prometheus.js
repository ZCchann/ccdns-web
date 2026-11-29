// src/services/prometheus.js
import axios from 'axios'

const PROMETHEUS_URL = import.meta.env.VITE_PROMETHEUS_API // 改成你的 Prometheus 地址

export class PrometheusService {
    // 查询即时数据
    async query(promQL) {
        try {
            const response = await axios.get(`${PROMETHEUS_URL}/api/v1/query`, {
                params: { query: promQL }
            })

            
            // 检查响应状态
            if (response.data.status !== 'success') {
                throw new Error(`Prometheus 错误: ${response.data.error || response.data.status}`)
            }
            
            return response.data.data.result
        } catch (error) {
            console.error('Prometheus query 失败:', error)
            
            // 如果是网络错误
            if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
                throw new Error(`无法连接到 Prometheus (${PROMETHEUS_URL}). 请检查: 1) Prometheus是否运行 2) 地址是否正确 3) 是否有CORS跨域问题`)
            }
            
            // 如果是 Prometheus 返回的错误
            if (error.response?.data?.error) {
                throw new Error(`Prometheus 错误: ${error.response.data.error}`)
            }
            
            throw error
        }
    }

    // 查询时间范围数据
    async queryRange(promQL, start, end, step = '15s') {
        try {
            const url = `${PROMETHEUS_URL}/api/v1/query_range`
            const params = {
                query: promQL,
                start: start,
                end: end,
                step: step
            }
            
            // console.log('Prometheus query_range:', { url, params })
            
            const response = await axios.get(url, { params })
            
            // console.log('Prometheus query_range response:', response.data)
            
            // 检查响应状态
            if (response.data.status !== 'success') {
                const errorMsg = response.data.error || response.data.errorType || '未知错误'
                throw new Error(`Prometheus 返回错误: ${errorMsg}`)
            }
            
            // 检查是否有结果
            if (!response.data.data || !response.data.data.result) {
                console.warn('查询返回空结果:', promQL)
                return []
            }
            
            return response.data.data.result
            
        } catch (error) {
            console.error('Prometheus query_range 失败:', error)
            console.error('URL:', `${PROMETHEUS_URL}/api/v1/query_range`)
            console.error('Query:', promQL)
            
            // 如果是网络错误
            if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
                throw new Error(`无法连接到 Prometheus (${PROMETHEUS_URL})。\n可能原因:\n1. Prometheus 服务未运行\n2. IP地址或端口错误\n3. 浏览器 CORS 跨域限制`)
            }
            
            // 如果是 CORS 错误
            if (error.message.includes('CORS')) {
                throw new Error('CORS 跨域错误。解决方案:\n1. 使用 Vue 代理配置\n2. 或在 Prometheus 启动时添加: --web.cors.origin="*"')
            }
            
            // 如果是 404
            if (error.response?.status === 404) {
                throw new Error(`API 端点不存在 (404)。请检查 Prometheus 地址: ${PROMETHEUS_URL}`)
            }
            
            // 如果是 Prometheus 返回的错误
            if (error.response?.data?.error) {
                throw new Error(`Prometheus 错误: ${error.response.data.error}`)
            }
            
            throw error
        }
    }
    
    // 测试连接
    async testConnection() {
        try {
            await this.query('up')
            return { success: true, message: '连接成功!' }
        } catch (error) {
            return { success: false, message: error.message }
        }
    }
}

export default new PrometheusService()
