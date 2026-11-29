import {createRouter, createWebHistory} from 'vue-router'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/users',
            component: () => import('../views/users/login.vue'),
            meta: {layout: 'empty'}  // 标记为独立页面
        },
        {
            path: '/',
            name: '指标面板',
            component: () => import('../views/prometheus/DnsMonitorDashboard.vue'),
        },

        {
            path: '/dns-v2',
            name: 'DNS解析',
            component: () => import('../views/dns-v2/zone/dns-v2.vue'),
        },
        {
            path: '/dns-zone/:zoneId/records',  // 使用动态路由参数
            name: 'DnsRecordList',
            component: () => import('@/views/dns-v2/recode/dns_recode.vue'),
            props: true,  // 将路由参数作为 props 传递
            meta: {
                title: 'DNS记录详情',
                showInMenu: false,  // ← 关键:不在菜单显示
                parentRoute: 'dns-v2'  // 可选:标记父路由
            }
        },
        {
            path: '/dns-v2/forward',
            name: '转发规则',
            component: () => import('../views/dns-v2/forward/forward.vue'),
        },
        {
            path: '/dns-v2/geosite',
            name: '海外规则',
            component: () => import('../views/dns-v2/geosite/geosite.vue'),
        },
        {
            path: '/dns-v2/cache',
            name: '缓存管理',
            component: () => import('../views/dns-v2/cache/cache.vue'),
        },
        {
            path: '/dns-v2/logs',
            name: '解析日志',
            component: () => import('../views/dns-v2/log/log.vue'),
            meta: {group: '日志中心'}
        },
        {
            path: '/dns-v2/login_logs',
            name: '登录日志',
            component: () => import('../views/dns-v2/log/login_log.vue'),
            meta: {group: '日志中心'}
        },
        {
            path: '/dns-v2/operation_logs',
            name: '操作日志',
            component: () => import('../views/dns-v2/log/operation-log.vue'),
            meta: {group: '日志中心'}
        },
        {
            path: '/dns-v2/user',
            name: '用户中心',
            component: () => import('../views/users/user_control.vue'),
        },
        {
            path: '/dns-v2/control',
            name: '控制中心',
            component: () => import('../views/control/control.vue'),
        }

    ],
})

router.beforeEach((to, from) => {
    const token = localStorage.getItem('token')

    // 没有 token 且不是登录页，跳转到登录页
    if (!token && to.path !== '/users') {
        return {path: '/users'}
    }

    // 已登录还去登录页，跳转到首页
    if (token && to.path === '/users') {
        return {path: '/'}
    }

    // 其他情况正常放行
    return true
})

export default router
