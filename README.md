# YApi MCP Server

MCP server for reading YApi documentation via the YApi Open API.

## Requirements

- Node.js 18+
- YApi instance reachable from this machine
- YApi project token

## Setup

```bash
npm install
```

## Environment

- `YAPI_BASE_URL` (required): e.g. `https://yapi.example.com`
- `YAPI_TOKEN` (optional): default token used when tool input omits `token`
- `YAPI_TOKENS` (optional): multiple project tokens mapping. Supports JSON or `key=token` pairs.

Examples:

```
YAPI_TOKENS='{"projectA":"tokenA","projectB":"tokenB"}'
```

```
YAPI_TOKENS='projectA=tokenA,projectB=tokenB'
```

## Build and Run

```bash
npm run build
npm start
```

## Tools

### `yapi_get_project`
Fetch project metadata by project ID.

### `yapi_list_categories`
List categories for a project.

### `yapi_list_interfaces_by_category`
List interfaces under a category with pagination.

### `yapi_get_interface`
Fetch full interface documentation by interface ID.

## Notes

- Tools are read-only and return Markdown or JSON based on `response_format`.
- Large responses are truncated to 25,000 characters.
