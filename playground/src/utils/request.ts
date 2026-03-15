import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from 'axios'

/** 通用 API 响应结构 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message?: string
}

/** 请求配置，可扩展 */
export interface RequestConfig extends AxiosRequestConfig {
  /** 是否跳过通用错误处理 */
  skipErrorHandler?: boolean
}

/** 创建 axios 实例 */
const instance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

/** 请求拦截器 */
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 可从 localStorage / pinia 等读取 token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

/** 响应拦截器 */
instance.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const res = response.data
    // 按业务约定：code 非 0 视为业务错误
    if (res.code !== undefined && res.code !== 0) {
      console.error('[Request] 业务错误:', res.message ?? res.code)
      return Promise.reject(new Error(res.message ?? '请求失败'))
    }
    // 直接返回 data，便于业务层使用
    return response
  },
  (error) => {
    if (error.response) {
      const status = error.response.status
      const message = error.response.data?.message ?? error.message
      if (status === 401) {
        console.error('[Request] 未授权，请重新登录')
        // 可在此跳转登录页、清除 token 等
      } else if (status >= 500) {
        console.error('[Request] 服务端错误:', message)
      } else {
        console.error('[Request] 请求错误:', message)
      }
    } else {
      console.error('[Request] 网络错误:', error.message)
    }
    return Promise.reject(error)
  }
)

/** 封装请求方法，响应类型为 T（即接口返回的 data 类型） */
async function request<T = unknown>(config: RequestConfig): Promise<T> {
  const res = await instance.request<ApiResponse<T>>(config)
  return (res.data as ApiResponse<T>).data as T
}

/** GET */
export function get<T = unknown>(url: string, params?: object, config?: RequestConfig): Promise<T> {
  return request<T>({ ...config, method: 'GET', url, params })
}

/** POST */
export function post<T = unknown>(url: string, data?: object, config?: RequestConfig): Promise<T> {
  return request<T>({ ...config, method: 'POST', url, data })
}

/** PUT */
export function put<T = unknown>(url: string, data?: object, config?: RequestConfig): Promise<T> {
  return request<T>({ ...config, method: 'PUT', url, data })
}

/** PATCH */
export function patch<T = unknown>(url: string, data?: object, config?: RequestConfig): Promise<T> {
  return request<T>({ ...config, method: 'PATCH', url, data })
}

/** DELETE */
export function del<T = unknown>(url: string, params?: object, config?: RequestConfig): Promise<T> {
  return request<T>({ ...config, method: 'DELETE', url, params })
}

/** 导出实例，便于需要直接使用 axios 的场景 */
export { instance as requestInstance }

export default request
