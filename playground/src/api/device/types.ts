/**
 * 设备相关 API 类型定义
 * 来源：YApi project/11 cat_25
 */

/** 设备状态：0-离线，1-在线，2-未绑定 */
export type DeviceStatus = 0 | 1 | 2

/** 设备列表项 */
export interface DeviceRecord {
  /** 设备 ID */
  id: string
  /** 设备名称 */
  name: string
  /** 设备类型 */
  type: string
  /** 设备状态：0-离线、1-在线、2-未绑定 */
  status: DeviceStatus
}

/** 获取设备分页列表 - 请求参数 */
export interface DevicePaginationReq {
  /** 页码 */
  page: number
  /** 页数（每页条数） */
  size: number
  /** 设备名称（可选筛选） */
  name?: string
  /** 设备类型（可选筛选） */
  type?: string
  /** 设备状态（可选筛选） */
  status?: DeviceStatus
}

/** 获取设备分页列表 - 响应数据 */
export interface DevicePaginationRes {
  /** 设备记录列表 */
  records: DeviceRecord[]
  /** 当前页大小 */
  size: number
  /** 当前页码 */
  page: number
  /** 总页数 */
  totalPage: number
}

/** 获取设备详情 - 响应数据 */
export interface DeviceDetailRes {
  /** 设备名称 */
  name: string
  /** 设备状态 */
  status: DeviceStatus
  /** 设备类型 */
  type: string
}
