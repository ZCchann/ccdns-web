//  创建axios实例
import axios from "axios";

const ServiceDnsV2 = axios.create({
    baseURL: import.meta.env.VITE_DNSV2_API,
    timeout: 60000,
    headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
    },
});

ServiceDnsV2.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// 处理 401（token 过期时自动跳回登录页）
ServiceDnsV2.interceptors.response.use(
    res => res,
    err => {
        if (err.response?.status === 401) {
            localStorage.removeItem('token')
            window.location.href = '/users'
        }
        return Promise.reject(err)
    }
)


export {ServiceDnsV2};
