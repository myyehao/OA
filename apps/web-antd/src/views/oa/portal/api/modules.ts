/** 门户模块页的通用分页请求：门户自己消化后端数据，不跳到后台系统的页面 */
import { requestClient } from '#/api/request';

export interface PageResult<T> {
  list: T[];
  total: number;
}

export function getModulePage(
  endpoint: string,
  params: Record<string, string | number | undefined>,
) {
  return requestClient.get<PageResult<any>>(endpoint, { params });
}

