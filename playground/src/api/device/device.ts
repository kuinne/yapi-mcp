/**
 * 设备相关 API
 * 来源：YApi project/11 cat_25
 */

import { get, post } from '../../utils/request'
import type {
  DevicePaginationReq,
  DevicePaginationRes,
  DeviceDetailRes,
} from './types'
import { getMockDevicePagination, getMockDeviceDetail } from './mock'

const BASE = '/admin/v1/device'

/** 为 true 时接口返回 mock 数据，不请求后端。可通过 .env 中 VITE_USE_MOCK 配置 */
export const useMock =
  typeof import.meta.env?.VITE_USE_MOCK !== 'undefined'
    ? import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.VITE_USE_MOCK === true
    : false

/**
 * 获取设备分页列表
 * @see http://localhost:40001/project/11/interface/api/27
 */
export function fetchDevicePaginationApi(
  params: DevicePaginationReq
): Promise<DevicePaginationRes> {
  if (useMock) {
    return Promise.resolve(getMockDevicePagination(params))
  }
  return post<DevicePaginationRes>(`${BASE}/pagination`, params)
}

/**
 * 获取设备详情
 * @see http://localhost:40001/project/11/interface/api/35
 */
export function fetchDeviceDetailApi(id: string): Promise<DeviceDetailRes> {
  if (useMock) {
    return Promise.resolve(getMockDeviceDetail(id))
  }
  return get<DeviceDetailRes>(`${BASE}/detail/${id}`)
}
