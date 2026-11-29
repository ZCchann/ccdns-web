import {ServiceDnsV2 as http} from "@/api/index.js";
import Interface from "@/config/interface.js";

export const get_all_apiKey = () => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.api_key.get_all}`,
            method: "get",
            headers: {
                "Authorization": "Bearer " + localStorage.getItem("token")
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

export const apiKey_add = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.api_key.add}`,
            method: "post",
            data: data,
            headers: {
                "Authorization": "Bearer " + localStorage.getItem("token")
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


export const apiKey_update = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.api_key.update}`,
            method: "post",
            data: data,
            headers: {
                "Authorization": "Bearer " + localStorage.getItem("token")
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

export const apiKey_delete = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.api_key.delete}`,
            method: "post",
            data: data,
            headers: {
                "Authorization": "Bearer " + localStorage.getItem("token")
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