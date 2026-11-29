import {ServiceDnsV2 as http} from "@/api/index.js";
import Interface from "@/config/interface.js";

export const forward_get_all = (params) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_forward.get_all}`,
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

export const forward_add = (data) => {
    const data2 = {
        ...data,
        upstream_gfw_dns: Array.isArray(data.upstream_gfw_dns)
            ? data.upstream_gfw_dns
            : [],
    }
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_forward.add}`,
            method: "post",
            data: data2,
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
export const forward_update = (data) => {
    const data2 = {
        ...data,
        upstream_gfw_dns: Array.isArray(data.upstream_gfw_dns)
            ? data.upstream_gfw_dns
            : [],
    }
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_forward.update}/${data.id}`,
            method: "post",
            data: data2,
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

export const forward_del = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_forward.delete}/${data.id}`,
            method: "delete",
            // data: data,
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

export const forward_query = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.dnsv2_forward.query}`,
            method: "get",
            params: {
                "pattern": data.value
            }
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