import {ServiceDnsV2 as http} from './index.js'  // 改用新实例
import {Interface} from '../config/interface.js'


export const zone_get_all = (params) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_zone.zone_get_all}`,
            method: "get",
            params: {
                page: params.page || 1,
                page_size: params.page_size || 100,
            },
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}
// zone_get_by_name 根据name获取zone信息
export const zone_get_by_name = (params) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_zone.zone_get_by_name}/${params.zone.trim()}`,
            method: "get",
            params: {
                //     // page: params.page || 1,
                //     // page_size: params.page_size || 100,
            },
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })


}
export const zone_update = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_zone.zone_update}`,
            method: "post",
            data: data,
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}
export const zone_add = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_zone.zone_add}`,
            method: "post",
            data: data,
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}
export const zone_del = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_zone.zone_del}`,
            method: 'post',
            data: data,
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}

export const record_get_by_zoneID = (params) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_record.record_get_by_zone_id}/${params.zone_id}`,
            method: "get",
            params: {
                page: params.page || 1,
                page_size: params.page_size || 100,
            },
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}
export const record_update = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_record.record_update}`,
            method: "post",
            data: data,
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}
export const record_delete = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_record.record_delete}`,
            method: "post",
            data: data,
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}
export const record_add = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_record.record_add}`,
            method: "post",
            data: [data],
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}
export const record_query_for_host = (params) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_record.record_query_for_host}`,
            method: "get",
            params: {
                host: params.host,
                zone_id: params.zone_id,
                //     // page: params.page || 1,
                //     // page_size: params.page_size || 100,
            },
            // headers: headers,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}