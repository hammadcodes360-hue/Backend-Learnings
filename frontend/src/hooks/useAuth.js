import { useState, useCallback } from 'react'
import axios from 'axios'

const API = axios.create({
  baseURL: '/user',
  headers: { 'Content-Type': 'application/json' },
})

// Add token to requests if it exists
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function useAuth() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.post('/login', { email, password })
      if (data.token) {
        localStorage.setItem('accessToken', data.token)
      }
      return data
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async (name, email, password) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.post('/register', { name, email, password })
      return data
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Something went wrong'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const forgotPassword = useCallback(async (email) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.post('/forgot-password', { email })
      return data
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const resetPassword = useCallback(async (token, password) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.post('/reset-password', { token, password })
      return data
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const verifyEmail = useCallback(async (email, code) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.post('/verify-email', { email, code })
      return data
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const resendVerification = useCallback(async (email) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.post('/verify-email/resend', { email })
      return data
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken')
  }, [])

  const getToken = useCallback(() => {
    return localStorage.getItem('accessToken')
  }, [])

  return {
    login,
    register,
    forgotPassword,
    resetPassword,
    verifyEmail,
    resendVerification,
    logout,
    getToken,
    loading,
    error,
    setError,
  }
}
