/**
 * Authentication Store using Zustand
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
    id: number | string
    username: string
    email: string
    full_name?: string
    role: string
}

interface AuthState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
    login: (user: User, token: string) => void
    logout: () => void
    updateUser: (user: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,

            login: (user: User, token: string) => {
                localStorage.setItem('access_token', token)
                set({ user, token, isAuthenticated: true })
            },

            logout: () => {
                localStorage.removeItem('access_token')
                set({ user: null, token: null, isAuthenticated: false })
            },

            updateUser: (userData: Partial<User>) => {
                set((state) => ({
                    user: state.user ? { ...state.user, ...userData } : null
                }))
            },
        }),
        {
            name: 'auth-storage',
        }
    )
)
