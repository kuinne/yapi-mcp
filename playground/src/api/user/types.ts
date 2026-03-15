/**
 * 用户相关 API 类型定义
 * 来源：YApi - 分页获取用户列表 (interface id: 11)
 */

/** 用户状态：0-禁用，1-启用 */
export type UserStatus = 0 | 1

/** 用户列表项 */
export interface UserRecord {
  /** 名称 */
  name: string
  /** 邮箱（接口字段为 emial） */
  emial: string
  /** 用户 ID */
  id: string
  /** 状态：0-禁用，1-启用 */
  status: UserStatus
}

/** 分页获取用户列表 - 请求参数 */
export interface UserPaginationReq {
  /** 页码 */
  page: number
  /** 页数（每页条数） */
  size: number
  /** 用户名称（可选筛选） */
  name?: string
  /** 状态：0-禁用，1-启用，不传-全部 */
  status?: UserStatus
}

/** 分页获取用户列表 - 响应数据 */
export interface UserPaginationRes {
  /** 用户记录列表 */
  records: UserRecord[]
  /** 当前页大小 */
  size: number
  /** 当前页码 */
  page: number
  /** 总页数 */
  totalPage: number
}

/** 获取用户详情 - 响应数据 */
export interface UserDetailRes {
  /** 名称 */
  name: string
  /** 邮箱（接口字段为 emial） */
  emial: string
  /** 状态：0-禁用，1-启用 */
  status: UserStatus
}
