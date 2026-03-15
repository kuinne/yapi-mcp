---
name: yapi-generate-api
description: 从 YApi 文档生成 TypeScript 接口类型与 API 定义。通过 YApi MCP 拉取接口/分类数据，按约定目录与命名生成 types.ts、fetchXxxApi、mock.ts。在用户提供 YApi 链接（如 project/11/interface/api/11 或 api/cat_18）、要求「生成接口定义」「根据 yapi 生成 api」等场景下使用。
---

# 从 YApi 生成 API 与类型定义

## 何时使用

- 用户提供 YApi 链接（单接口或分类）
- 用户要求「根据 YApi 生成接口/类型」「生成 api 定义」等
- 需要与现有 `request` 封装（get/post 等）对接并保持 mock 能力

## 前置条件

- 已启用 **user-yapi** MCP 服务
- 调用前先查看 MCP 工具 schema：`mcps/user-yapi/tools/*.json`，确认参数（如 `id`、`catid`、`response_format: 'json'`）

---

## 流程概览

1. **解析 URL** → 得到 `project_id`、`interface_id` 或 `catid`
2. **拉取数据** → 单接口用 `yapi_get_interface`，分类用 `yapi_list_interfaces_by_category` + 逐条 `yapi_get_interface`
3. **跳过已有** → 若当前项目已存在该接口的 API（如已有 `fetchUserPaginationApi`），则只补充缺失接口
4. **生成代码** → 按下方目录与命名规则生成/更新 `types.ts`、API 文件、`mock.ts`、`index.ts`

---

## 目录结构

按「模块」组织，一个 YApi 分类（或业务域）对应一个模块目录：

```
src/api/
└── <module>/           # 如 user、order，与 YApi 分类或业务对应
    ├── types.ts        # 该模块下所有请求/响应类型
    ├── <module>.ts     # API 函数（fetchXxxApi）
    ├── mock.ts         # 所有 mock 数据生成函数
    └── index.ts        # export * from types, export * from <module>
```

- 若项目已有 `src/api/<module>/`，只在该目录内增删改，不新建多余层级。
- 若项目使用 `@/` 别名，可在 API 文件中用 `@/utils/request`；否则用相对路径如 `../../utils/request`。

---

## 命名规则

| 对象 | 规则 | 示例 |
|------|------|------|
| API 函数 | `fetch{Name}Api` | `fetchUserPaginationApi`、`fetchUserDetailApi` |
| 请求类型 | `{接口含义}Req` | `UserPaginationReq` |
| 响应类型 | `{接口含义}Res` | `UserPaginationRes`、`UserDetailRes` |
| Mock 标志 | `useMock`（从 `VITE_USE_MOCK` 读取） | 为 true 时接口返回 mock，不请求后端 |
| Mock 函数 | `getMock{Name}`，仅内部或 mock.ts 使用 | `getMockUserPagination`、`getMockUserDetail` |

- 接口名可从 YApi 的 `title` 转成 PascalCase 再套入 `fetch{Name}Api`（如「分页获取用户列表」→ `fetchUserPaginationApi`）。
- 类型名与字段名与 YApi 文档保持一致（包括接口里拼写如 `emial`），必要时在注释中标明含义。

---

## MCP 调用说明

1. **单接口**（URL 含 `interface/api/<id>`）  
   - `yapi_get_interface`：`id` = 接口 ID，`response_format` = `'json'`  
   - 用返回的 `req_body_other` / `req_params` / `req_query`、`res_body` 生成类型与 API。

2. **按分类**（URL 含 `api/cat_<catid>` 或已知 catid）  
   - `yapi_list_interfaces_by_category`：`catid` = 分类 ID，`response_format` = `'json'`，`limit` 酌情调大  
   - 对 `items` 里每条记录的 `_id` 再调 `yapi_get_interface` 拿完整定义  
   - 若某条接口在当前代码中已有对应 `fetchXxxApi`，可跳过，只生成未实现的接口。

3. **从接口 JSON 提取信息**  
   - `method`、`path`：决定用 get/post/put/delete 和 URL（path 参数如 `{id}` 用模板替换）。  
   - `req_body_other`、`res_body`：多为 JSON Schema 字符串，需解析后转为 TypeScript 类型（object → interface，type/required、description 可写在注释）。  
   - `req_params`：path 参数；`req_query`：query；请求体用 `req_body_other`。

---

## 类型与 API 生成要点

- **JSON Schema → TypeScript**：`type: "object"` → interface；`type: "array"` → `T[]`，`items` → 元素类型；`type: "number"`/`"integer"` → number；`type: "string"` → string；`required` 决定是否加 `?`。  
- **请求**：有 body 用 `post`/`put`/`patch` 且 data 类型为对应 Req；GET 且 path 含 `{id}` 时用 `get(\`.../${id}\`)`。  
- **Mock**：每个接口在 `mock.ts` 中提供返回 `Res` 类型的函数；在 API 文件中当 `useMock` 为 true 时 `Promise.resolve(getMockXxx(...))`，否则走 `get`/`post`/…。**Mock 函数必须打日志**：日志描述使用 **YApi 接口的 title**（如「分页获取用户列表」「获取用户详情」），格式为 `console.log('[Mock]', 接口描述, 入参)` 与 `console.log('[Mock]', 接口描述, '->', 摘要)`，便于一眼看出是哪个接口的 mock。  
- **统一导出**：`index.ts` 只 `export * from './types'` 和 `export * from './<module>'`，一般不导出 `mock.ts`（仅内部使用）。

---

## 与现有 request 的对接

- 若项目已有 `request.ts`（或等价封装）并导出 `get`、`post` 等，且响应为 `Promise<T>`（T 为接口返回的 data 类型），则生成的 API 直接调用这些方法，泛型为对应的 `Res` 类型。  
- `useMock` 建议从 `import.meta.env.VITE_USE_MOCK` 解析（字符串 `'true'` 或布尔 true 视为开启）。

---

## 更新已有接口

当用户说「某 YApi 接口有更新」时：

1. 用 `yapi_get_interface(id, response_format: 'json')` 拉取最新定义。  
2. 对比当前 `types.ts` 与 API 文件，只更新有变化的请求/响应类型与 mock 字段，保持命名与目录结构不变。
