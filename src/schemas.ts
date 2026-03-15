import { z } from "zod";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "./constants.js";

export const ResponseFormatSchema = z
  .enum(["markdown", "json"])
  .default("markdown")
  .describe("输出格式：'markdown' 为可读文本，'json' 为结构化数据");

export const TokenSchema = z
  .string()
  .min(6, "Token 至少 6 个字符")
  .max(200, "Token 不能超过 200 个字符")
  .optional()
  .describe("YApi 项目 Token；不传则使用环境变量 YAPI_TOKEN。");

export const ProjectKeySchema = z
  .string()
  .min(1, "项目别名不能为空")
  .max(100, "项目别名不能超过 100 个字符")
  .optional()
  .describe("项目别名，对应环境变量 YAPI_TOKENS 中的映射键。");

export const ProjectIdSchema = z
  .number()
  .int()
  .positive()
  .describe("YApi 项目 ID，例如 42。");

export const CategoryIdSchema = z
  .number()
  .int()
  .positive()
  .describe("YApi 分类 ID（catid）。");

export const InterfaceIdSchema = z
  .number()
  .int()
  .positive()
  .describe("YApi 接口 ID。");

export const PaginationSchema = z
  .object({
    page: z
      .number()
      .int()
      .min(1)
      .default(1)
      .describe("页码，从 1 开始。"),
    limit: z
      .number()
      .int()
      .min(1)
      .max(MAX_PAGE_SIZE)
      .default(DEFAULT_PAGE_SIZE)
      .describe(`每页数量（1-${MAX_PAGE_SIZE}）。`)
  })
  .strict();

export const BaseSchema = z
  .object({
    project_key: ProjectKeySchema,
    token: TokenSchema,
    response_format: ResponseFormatSchema
  })
  .strict();

export const GetProjectSchema = BaseSchema;

export const ListCategoriesSchema = BaseSchema.extend({
  project_id: ProjectIdSchema
}).strict();

export const ListInterfacesByCategorySchema = BaseSchema.merge(PaginationSchema)
  .extend({
    catid: CategoryIdSchema
  })
  .strict();

export const GetInterfaceSchema = BaseSchema.extend({
  id: InterfaceIdSchema
}).strict();

export type GetProjectInput = z.infer<typeof GetProjectSchema>;
export type ListCategoriesInput = z.infer<typeof ListCategoriesSchema>;
export type ListInterfacesByCategoryInput = z.infer<
  typeof ListInterfacesByCategorySchema
>;
export type GetInterfaceInput = z.infer<typeof GetInterfaceSchema>;
