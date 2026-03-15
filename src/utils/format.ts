import { CHARACTER_LIMIT } from "../constants.js";
import {
  ResponseFormat,
  YapiCategory,
  YapiInterfaceDetail,
  YapiInterfaceSummary,
  YapiProject
} from "../types.js";

export function finalizeResponse(
  format: ResponseFormat,
  markdown: string,
  json: unknown
): string {
  const payload = format === "json" ? JSON.stringify(json, null, 2) : markdown;
  if (payload.length <= CHARACTER_LIMIT) {
    return payload;
  }
  const truncated = payload.slice(0, CHARACTER_LIMIT);
  return `${truncated}\n\n[Truncated to ${CHARACTER_LIMIT} characters. Narrow the request for more detail.]`;
}

export function formatProjectMarkdown(project: YapiProject): string {
  const lines: string[] = [];
  lines.push(`# Project: ${project.name} (${project._id})`);
  if (project.basepath) {
    lines.push(`- Base Path: ${project.basepath}`);
  }
  if (project.project_type) {
    lines.push(`- Type: ${project.project_type}`);
  }
  if (project.desc) {
    lines.push(`- Description: ${project.desc}`);
  }
  return lines.join("\n");
}

export function formatCategoriesMarkdown(categories: YapiCategory[]): string {
  const lines: string[] = ["# Categories", ""];
  for (const cat of categories) {
    const desc = cat.desc ? ` - ${cat.desc}` : "";
    lines.push(`- ${cat.name} (${cat._id})${desc}`);
  }
  return lines.join("\n");
}

export function formatInterfaceListMarkdown(
  items: YapiInterfaceSummary[],
  meta: {
    total?: number;
    count?: number;
    page?: number;
    limit?: number;
  }
): string {
  const lines: string[] = ["# Interfaces", ""];
  const totalText =
    typeof meta.total === "number" ? `Total: ${meta.total}` : "Total: unknown";
  const countText =
    typeof meta.count === "number" ? `Count: ${meta.count}` : "Count: unknown";
  const pageText =
    typeof meta.page === "number" ? `Page: ${meta.page}` : "Page: unknown";
  const limitText =
    typeof meta.limit === "number" ? `Limit: ${meta.limit}` : "Limit: unknown";
  lines.push(`${totalText} | ${countText} | ${pageText} | ${limitText}`);
  lines.push("");

  for (const item of items) {
    lines.push(`## ${item.title} (${item._id})`);
    lines.push(`- ${item.method?.toUpperCase() ?? "GET"} ${item.path}`);
    if (item.desc) {
      lines.push(`- ${item.desc}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

export function formatInterfaceDetailMarkdown(
  detail: YapiInterfaceDetail
): string {
  const lines: string[] = [];
  lines.push(`# Interface: ${detail.title} (${detail._id})`);
  lines.push(`- ${detail.method?.toUpperCase() ?? "GET"} ${detail.path}`);
  if (detail.desc) {
    lines.push(`- Description: ${detail.desc}`);
  }
  if (detail.req_body_type) {
    lines.push(`- Request Body Type: ${detail.req_body_type}`);
  }
  if (detail.res_body_type) {
    lines.push(`- Response Body Type: ${detail.res_body_type}`);
  }
  if (detail.req_body_other) {
    lines.push("");
    lines.push("## Request Body (raw)");
    lines.push("```json");
    lines.push(detail.req_body_other);
    lines.push("```");
  }
  if (detail.res_body) {
    lines.push("");
    lines.push("## Response Body");
    lines.push("```json");
    lines.push(detail.res_body);
    lines.push("```");
  }
  return lines.join("\n");
}
