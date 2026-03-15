/**
 * 用户相关 API 的 Mock 数据
 */

import type { UserPaginationReq, UserPaginationRes, UserDetailRes } from './types'

const MOCK_LABEL_PAGINATION = '分页获取用户列表'
const MOCK_LABEL_DETAIL = '获取用户详情'

export function getMockUserPagination(params: UserPaginationReq): UserPaginationRes {
  console.log('[Mock]', MOCK_LABEL_PAGINATION, params)
  const { page, size } = params
  const totalPage = 3
  const total = totalPage * size
  const records = Array.from({ length: Math.min(size, Math.max(0, total - (page - 1) * size)) }, (_, i) => {
    const idx = (page - 1) * size + i + 1
    return {
      id: `mock-user-${idx}`,
      name: `用户${idx}`,
      emial: `user${idx}@example.com`,
      status: (idx % 2) as 0 | 1,
    }
  })
  const res = { records, page, size, totalPage }
  console.log('[Mock]', MOCK_LABEL_PAGINATION, '->', { ...res, recordsLength: res.records.length })
  return res
}

export function getMockUserDetail(id: string): UserDetailRes {
  console.log('[Mock]', MOCK_LABEL_DETAIL, { id })
  const res: UserDetailRes = {
    name: `用户-${id}`,
    emial: `user-${id}@example.com`,
    status: 1,
  }
  console.log('[Mock]', MOCK_LABEL_DETAIL, '->', res)
  return res
}
