/**
 * 用户相关 API
 * 来源：YApi project/11 cat_18
 */

import { get, post } from '../../utils/request'
import type { UserPaginationReq, UserPaginationRes, UserDetailRes } from './types'
import { getMockUserPagination, getMockUserDetail } from './mock'

const BASE = '/admin/v1/user'
const BASE_USER = '/user'

/** 为 true 时接口返回 mock 数据，不请求后端。可通过 .env 中 VITE_USE_MOCK 配置 */
export const useMock =
  typeof import.meta.env?.VITE_USE_MOCK !== 'undefined'
    ? import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.VITE_USE_MOCK === true
    : false

/**
 * 分页获取用户列表
 * @see http://localhost:40001/project/11/interface/api/11
 */
export function fetchUserPaginationApi(params: UserPaginationReq): Promise<UserPaginationRes> {
  if (useMock) {
    return Promise.resolve(getMockUserPagination(params))
  }
  return post<UserPaginationRes>(`${BASE}/pagination`, params)
}

/**
 * 获取用户详情
 * @see http://localhost:40001/project/11/interface/api/19
 */
export function fetchUserDetailApi(id: string): Promise<UserDetailRes> {
  if (useMock) {
    return Promise.resolve(getMockUserDetail(id))
  }
  return get<UserDetailRes>(`${BASE_USER}/detail/${id}`)
}
