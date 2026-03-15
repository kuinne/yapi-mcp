export type ResponseFormat = "markdown" | "json";

export interface YapiApiResponse<T> {
  errcode: number;
  errmsg: string;
  data: T;
}

export interface YapiProject {
  _id: number;
  name: string;
  basepath?: string;
  desc?: string;
  project_type?: string;
  [key: string]: unknown;
}

export interface YapiCategory {
  _id: number;
  name: string;
  desc?: string;
  list?: YapiCategory[];
  [key: string]: unknown;
}

export interface YapiInterfaceSummary {
  _id: number;
  title: string;
  path: string;
  method: string;
  desc?: string;
  catid?: number;
  [key: string]: unknown;
}

export interface YapiInterfaceDetail extends YapiInterfaceSummary {
  req_body_other?: string;
  res_body?: string;
  req_body_type?: string;
  res_body_type?: string;
  req_query?: unknown[];
  req_headers?: unknown[];
  res_body_is_json_schema?: boolean;
  [key: string]: unknown;
}

export interface YapiListCatResponse {
  count?: number;
  total?: number;
  list?: YapiInterfaceSummary[];
  [key: string]: unknown;
}
