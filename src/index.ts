#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  GetInterfaceInput,
  GetInterfaceSchema,
  GetProjectInput,
  GetProjectSchema,
  ListCategoriesInput,
  ListCategoriesSchema,
  ListInterfacesByCategoryInput,
  ListInterfacesByCategorySchema
} from "./schemas.js";
import { getBaseUrl, getDefaultToken, getTokenMap } from "./constants.js";
import { makeYapiRequest } from "./services/yapi.js";
import {
  formatCategoriesMarkdown,
  formatInterfaceDetailMarkdown,
  formatInterfaceListMarkdown,
  formatProjectMarkdown,
  finalizeResponse
} from "./utils/format.js";
import {
  YapiCategory,
  YapiInterfaceDetail,
  YapiInterfaceSummary,
  YapiListCatResponse,
  YapiProject
} from "./types.js";

const server = new McpServer({
  name: "yapi-mcp-server",
  version: "1.0.0"
});

function resolveToken(inputToken?: string, projectKey?: string): string {
  if (inputToken) {
    return inputToken;
  }

  if (projectKey) {
    const map = getTokenMap();
    const mapped = map[projectKey];
    if (!mapped) {
      throw new Error(
        `Unknown project_key '${projectKey}'. Check YAPI_TOKENS mapping.`
      );
    }
    return mapped;
  }

  const token = getDefaultToken();
  if (!token) {
    throw new Error(
      "YApi token is required. Provide 'token', 'project_key', or set YAPI_TOKEN."
    );
  }
  return token;
}

function toolError(message: string) {
  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: message
      }
    ]
  };
}

function toolTextResult(text: string) {
  return {
    content: [
      {
        type: "text" as const,
        text
      }
    ]
  };
}

server.registerTool(
  "yapi_get_project",
  {
    title: "获取 YApi 项目信息",
    description: `使用项目 Token 获取 YApi 项目元数据。

参数：
  - token (string, 可选)：YApi 项目 Token；不传则使用环境变量 YAPI_TOKEN。
  - project_key (string, 可选)：项目别名，从 YAPI_TOKENS 映射中取 Token。
  - response_format ('markdown' | 'json')：输出格式（默认：'markdown'）。

返回：
  项目信息的 Markdown 摘要或 JSON 对象。

示例：
  - 适用：只想查看当前 Token 对应的项目信息
  - 不适用：需要接口详情（请用 yapi_get_interface）。`,
    inputSchema: GetProjectSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  async (params: GetProjectInput) => {
    try {
      const token = resolveToken(params.token, params.project_key);
      const data = await makeYapiRequest<YapiProject>(
        "/api/project/get",
        {},
        token
      );
      const markdown = formatProjectMarkdown(data);
      const json = data;
      const result = finalizeResponse(params.response_format, markdown, json);
      return toolTextResult(result);
    } catch (error) {
      return toolError(
        error instanceof Error ? error.message : "Error: Unknown failure."
      );
    }
  }
);

server.registerTool(
  "yapi_list_categories",
  {
    title: "获取分类列表",
    description: `列出指定项目的接口分类。

参数：
  - project_id (number)：YApi 项目 ID。
  - token (string, 可选)：YApi 项目 Token；不传则使用环境变量 YAPI_TOKEN。
  - project_key (string, 可选)：项目别名，从 YAPI_TOKENS 映射中取 Token。
  - response_format ('markdown' | 'json')：输出格式（默认：'markdown'）。

返回：
  分类的 Markdown 列表或 JSON 数组（包含 id 和 name）。

示例：
  - 适用：先获取分类 ID，再按分类列出接口`,
    inputSchema: ListCategoriesSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  async (params: ListCategoriesInput) => {
    try {
      const token = resolveToken(params.token, params.project_key);
      const data = await makeYapiRequest<YapiCategory[]>(
        "/api/interface/getCatMenu",
        { project_id: params.project_id },
        token
      );
      const markdown = formatCategoriesMarkdown(data ?? []);
      const json = data ?? [];
      const result = finalizeResponse(params.response_format, markdown, json);
      return toolTextResult(result);
    } catch (error) {
      return toolError(
        error instanceof Error ? error.message : "Error: Unknown failure."
      );
    }
  }
);

server.registerTool(
  "yapi_list_interfaces_by_category",
  {
    title: "按分类列出接口",
    description: `按分类（catid）分页列出接口概要。

参数：
  - catid (number)：分类 ID。
  - page (number)：页码，从 1 开始（默认：1）。
  - limit (number)：每页数量（默认：20，最大：200）。
  - token (string, 可选)：YApi 项目 Token；不传则使用环境变量 YAPI_TOKEN。
  - project_key (string, 可选)：项目别名，从 YAPI_TOKENS 映射中取 Token。
  - response_format ('markdown' | 'json')：输出格式（默认：'markdown'）。

返回：
  带分页信息的 Markdown 列表或 JSON 对象。

示例：
  - 适用：查看某个分类下的全部接口`,
    inputSchema: ListInterfacesByCategorySchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  async (params: ListInterfacesByCategoryInput) => {
    try {
      const token = resolveToken(params.token, params.project_key);
      const data = await makeYapiRequest<YapiListCatResponse>(
        "/api/interface/list_cat",
        { catid: params.catid, page: params.page, limit: params.limit },
        token
      );
      const items: YapiInterfaceSummary[] = data?.list ?? [];
      const total =
        typeof data?.total === "number"
          ? data.total
          : typeof data?.count === "number"
          ? data.count
          : undefined;
      const markdown = formatInterfaceListMarkdown(items, {
        total,
        count: items.length,
        page: params.page,
        limit: params.limit
      });
      const json = {
        total,
        count: items.length,
        page: params.page,
        limit: params.limit,
        items
      };
      const result = finalizeResponse(params.response_format, markdown, json);
      return toolTextResult(result);
    } catch (error) {
      return toolError(
        error instanceof Error ? error.message : "Error: Unknown failure."
      );
    }
  }
);

server.registerTool(
  "yapi_get_interface",
  {
    title: "获取接口详情",
    description: `按接口 ID 获取完整接口文档。

参数：
  - id (number)：接口 ID。
  - token (string, 可选)：YApi 项目 Token；不传则使用环境变量 YAPI_TOKEN。
  - project_key (string, 可选)：项目别名，从 YAPI_TOKENS 映射中取 Token。
  - response_format ('markdown' | 'json')：输出格式（默认：'markdown'）。

返回：
  含请求/响应体的 Markdown 或完整 JSON 接口记录。

示例：
  - 适用：需要查看接口请求/响应结构`,
    inputSchema: GetInterfaceSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  async (params: GetInterfaceInput) => {
    try {
      const token = resolveToken(params.token, params.project_key);
      const data = await makeYapiRequest<YapiInterfaceDetail>(
        "/api/interface/get",
        { id: params.id },
        token
      );
      const markdown = formatInterfaceDetailMarkdown(data);
      const json = data;
      const result = finalizeResponse(params.response_format, markdown, json);
      return toolTextResult(result);
    } catch (error) {
      return toolError(
        error instanceof Error ? error.message : "Error: Unknown failure."
      );
    }
  }
);

async function main(): Promise<void> {
  try {
    getBaseUrl();
  } catch (error) {
    console.error(
      error instanceof Error ? `ERROR: ${error.message}` : "ERROR: Invalid config."
    );
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("YApi MCP server running via stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
