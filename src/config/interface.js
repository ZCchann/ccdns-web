export const Interface = {
    dnsv2_zone: {
        zone_add: '/api/web/zone/add',
        zone_del: '/api/web/zone/del',
        zone_update: '/api/web/zone/update',
        zone_get_all: '/api/web/zone/get_all',
        zone_get_by_name: '/api/web/zone/name'
    },
    dnsv2_record: {
        record_add: '/api/web/record/add',
        record_get_all: '/api/web/record/get_all',
        record_get_by_zone_id: '/api/web/record/zone',
        record_update: '/api/web/record/update',
        record_delete: '/api/web/record/del',
        record_query_for_host: '/api/web/record/host',
    },
    // 转发规则相关
    dnsv2_forward: {
        get_all: '/api/web/control/get_forward_rule',
        add: '/api/web/control/add_forward_rule',
        update: '/api/web/control/update_forward_rule',
        delete: '/api/web/control/delete_forward_rule',
        query: '/api/web/control/query_forward_rule',
        check: '/api/web/control/check',
    },

    // 海外规则组接口
    dnsv2_geosite: {
        get_code: '/api/web/geosite/codes/get_all',
        get_rules: '/api/web/geosite/codes/get_rule',
        add: '/api/web/geosite/codes/add',
        update: '/api/web/geosite/codes/update'
    },
    // 日志接口
    dnsv2_log: {
        log: '/api/web/log/query',
        login_log: '/api/web/log/login_log',
        operation_log:'/api/web/log/operation_log'
    },
    // web登录
    login: {
        login: '/api/web/login'
    },
    // 用户相关
    user: {
        get_all: '/api/web/user/get_all',
        add: '/api/web/user/add',
        update: '/api/web/user/update',
        delete: '/api/web/user/delete'
    },
    // apikey相关
    api_key: {
        get_all: '/api/web/api_user/get_all',
        add: '/api/web/api_user/add',
        update: '/api/web/api_user/update',
        delete: '/api/web/api_user/delete',
    },
    control: {
        get_all: '/api/web/resolver/get_all',
        get_by_ip: '/api/web/resolver/get_by_ip',
        add: '/api/web/resolver/add',
        update: '/api/web/resolver/update',
        delete: '/api/web/resolver/delete',
    },
    cache: {
        delete: '/api/web/resolver/delete_cache'
    }
}

export default Interface;
