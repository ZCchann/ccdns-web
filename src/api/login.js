import {ServiceDnsV2 as http} from "@/api/index.js";
import Interface from "@/config/interface.js";

export const login_api = (data) => {
    return new Promise((resolve, reject) => {
        http({
            url: `${Interface.login.login}`,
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