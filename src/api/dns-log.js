import {ServiceDnsV2 as http} from "@/api/index.js";
import Interface from "@/config/interface.js";

// query_log 请求解析日志
export const query_log = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_log.log}`,
            method: "post",
            data: data,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}

// query_login_log 请求登录日志
export const query_login_log = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_log.login_log}`,
            method: "get",
            params: data,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}

export const query_operation_log = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_log.operation_log}`,  // 按你实际的路由路径改
            method: "get",
            params: data,
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}