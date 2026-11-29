import { jwtDecode } from 'jwt-decode'

export function getUsername() {
    const token = localStorage.getItem('token')
    if (!token) return ''
    try {
        const decoded = jwtDecode(token)
        return decoded.username || ''
    } catch (e) {
        return ''
    }
}

export function getToken() {
    return localStorage.getItem('token')
}