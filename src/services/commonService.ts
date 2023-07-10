import stringConstants from '../common/stringConstants'
import { config } from '../config/config'
import createError from 'http-errors'

/**
 * Get pagination object
 * @param limit Number
 * @param page Number
 * @param totalCount Number
 * @returns
 */
const paginatorService = (limit: number, page: number, totalCount: number) => {
  const paginator: any = {
    currentPage: page,
    perPage: limit,
    slNo: (page - 1) * limit,
    totalItems: totalCount,
    totalPages: Math.ceil(totalCount / limit),
    hasPrevPage: false,
  }
  paginator['hasNextPage'] =
    paginator.currentPage < paginator.totalPages ? true : false
  if (paginator.totalPages > 1 && paginator.currentPage > 1) {
    paginator.hasPrevPage = true
  }
  return paginator
}

const isAdmin = (user: any) => {
  try {
    if (user.role !== config.userRolesObject.ADMIN) {
      throw createError(401, stringConstants.genericMessage.ONLY_ADMIN_ALLOWED)
    }
    return
  } catch (err) {
    return Promise.reject(err)
  }
}

export { paginatorService, isAdmin }
