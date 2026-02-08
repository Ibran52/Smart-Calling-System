/**
 * Authentication Service
 * Handles login, register, and token management
 */
import axios from 'axios'
import { API_BASE_URL, ENDPOINTS } from '../config/api'

interface RegisterData {
    username: string
    email: string
    password: string
    full_name?: string
    phone_number?: string
    role?: string
}

interface LoginData {
    username: string
    password: string
}

interface User {
    id: number | string
    username: string
    email: string
    full_name?: string
    role: string
}

interface TokenResponse {
    access_token: string
    token_type: string
}

export const authService = {
    /**
     * Register a new user
     */
    async register(data: RegisterData): Promise<User> {
        try {
            const response = await axios.post(ENDPOINTS.REGISTER, data, {
                headers: {
                    'Content-Type': 'application/json',
                },
            })
            return response.data
        } catch (error: any) {
            console.error('Registration error:', error)
            throw error
        }
    },

    /**
     * Login user and get access token
     */
    async login(data: LoginData): Promise<{ user: User; token: string }> {
        try {
            // Create URLSearchParams for OAuth2 password flow
            const formData = new URLSearchParams()
            formData.append('username', data.username)
            formData.append('password', data.password)

            const response = await axios.post<TokenResponse>(
                ENDPOINTS.LOGIN,
                formData,
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                }
            )

            const { access_token } = response.data

            // Decode JWT to get user info (simple base64 decode)
            const payload = JSON.parse(atob(access_token.split('.')[1]))

            const user: User = {
                id: payload.sub,
                username: payload.username || data.username,
                email: payload.email || '',
                full_name: payload.full_name || '',
                role: payload.role || 'caller',
            }

            return { user, token: access_token }
        } catch (error: any) {
            console.error('Login error:', error)
            throw error
        }
    },

    /**
     * Logout user
     */
    logout(): void {
        localStorage.removeItem('access_token')
        localStorage.removeItem('user')
    },

    /**
     * Get current user from token
     */
    getCurrentUser(): User | null {
        const token = localStorage.getItem('access_token')
        if (!token) return null

        try {
            const payload = JSON.parse(atob(token.split('.')[1]))
            return {
                id: payload.sub,
                username: payload.username,
                email: payload.email || '',
                full_name: payload.full_name || '',
                role: payload.role || 'caller',
            }
        } catch (error) {
            console.error('Error decoding token:', error)
            return null
        }
    },

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        const token = localStorage.getItem('access_token')
        if (!token) return false

        try {
            const payload = JSON.parse(atob(token.split('.')[1]))
            const exp = payload.exp * 1000 // Convert to milliseconds
            return Date.now() < exp
        } catch (error) {
            return false
        }
    },
}

export default authService
