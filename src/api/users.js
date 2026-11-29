import {ServiceDnsV2 as http} from "@/api/index.js";
import Interface from "@/config/interface.js";
import CryptoJS from "crypto-js";


export const get_all_user = () => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.user.get_all}`,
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


export const user_add = (data) => {
    data.password = CryptoJS.SHA256(data.password).toString()
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.user.add}`,
            method: "post",
            data: data,
            headers: {
                "Authorization":"Bearer " + localStorage.getItem("token")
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


export const user_update = (data) => {
    data.password = CryptoJS.SHA256(data.password).toString()
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.user.update}`,
            method: "post",
            data: data,
            headers: {
                "Authorization":"Bearer " + localStorage.getItem("token")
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

export const user_delete = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.user.delete}`,
            method: "post",
            data: data,
            headers: {
                "Authorization":"Bearer " + localStorage.getItem("token")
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