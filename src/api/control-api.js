import {ServiceDnsV2 as http} from "@/api/index.js";
import Interface from "@/config/interface.js";

export const get_all_resolver = () => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.control.get_all}`,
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

export const add_resolver = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.control.add}`,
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


export const update_resolver = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.control.update}`,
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

export const delete_resolver = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.control.delete}`,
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

export const GetByIP = (ip) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.control.get_by_ip}`,
            method: "get",
            params: {
                'ip': ip.value
            }
        })
            .then(response => {
                resolve(response)
            })
            .catch(error => {
                reject(error)
            })
    })
}

export const DeleteCache = (domain_list) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.cache.delete}`,
            method: "post",
            data: {
                "domain":domain_list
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