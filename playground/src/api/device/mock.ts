/**
 * 设备相关 API 的 Mock 数据
 */

import type {
  DevicePaginationReq,
  DevicePaginationRes,
  DeviceDetailRes,
} from './types'

const MOCK_LABEL_PAGINATION = '获取设备分页列表'
const MOCK_LABEL_DETAIL = '获取设备详情'

export function getMockDevicePagination(
  params: DevicePaginationReq
): DevicePaginationRes {
  console.log('[Mock]', MOCK_LABEL_PAGINATION, params)
  const { page, size } = params
  const totalPage = 3
  const total = totalPage * size
  const records = Array.from(
    { length: Math.min(size, Math.max(0, total - (page - 1) * size)) },
    (_, i) => {
      const idx = (page - 1) * size + i + 1
      return {
        id: `mock-device-${idx}`,
        name: `设备${idx}`,
        type: idx % 2 === 0 ? 'sensor' : 'gateway',
        status: (idx % 3) as 0 | 1 | 2,
      }
    }
  )
  const res = { records, page, size, totalPage }
  console.log('[Mock]', MOCK_LABEL_PAGINATION, '->', { ...res, recordsLength: res.records.length })
  return res
}

export function getMockDeviceDetail(id: string): DeviceDetailRes {
  console.log('[Mock]', MOCK_LABEL_DETAIL, { id })
  const res: DeviceDetailRes = {
    name: `设备-${id}`,
    type: 'sensor',
    status: 1,
  }
  console.log('[Mock]', MOCK_LABEL_DETAIL, '->', res)
  return res
}
