import {ServiceDnsV2 as http} from './index.js'  // 改用新实例
import {Interface} from '../config/interface.js'

export const get_geosite_code = () => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_geosite.get_code}`,
            method: "get",
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}

export const get_geosite_rule = () => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_geosite.get_rules}`,
            method: "get",

        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}


export const update_geosite_rule = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_geosite.update}`,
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