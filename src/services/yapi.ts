import axios, { AxiosError } from "axios";
import { getBaseUrl } from "../constants.js";
import { YapiApiResponse } from "../types.js";

const REQUEST_TIMEOUT_MS = 30000;

export async function makeYapiRequest<T>(
  endpoint: string,
  params: Record<string, unknown>,
  token: string
): Promise<T> {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  try {
    const response = await axios.get<YapiApiResponse<T>>(url, {
      params: {
        ...params,
        token
      },
      timeout: REQUEST_TIMEOUT_MS,
      headers: {
        Accept: "application/json"
      }
    });

    const payload = response.data;
    if (!payload || typeof payload.errcode !== "number") {
      throw new Error("Unexpected YApi response format.");
    }
    if (payload.errcode !== 0) {
      throw new Error(`YApi error ${payload.errcode}: ${payload.errmsg}`);
    }
    return payload.data;
  } catch (error) {
    throw mapAxiosError(error);
  }
}

function mapAxiosError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    if (axiosError.response) {
      switch (axiosError.response.status) {
        case 401:
        case 403:
          return new Error(
            "Error: Permission denied. Check your YApi token and project access."
          );
        case 404:
          return new Error(
            "Error: Resource not found. Verify the ID or endpoint."
          );
        case 429:
          return new Error(
            "Error: Rate limit exceeded. Please wait before retrying."
          );
        default:
          return new Error(
            `Error: YApi request failed with status ${axiosError.response.status}.`
          );
      }
    }
    if (axiosError.code === "ECONNABORTED") {
      return new Error("Error: Request timed out. Please try again.");
    }
    if (axiosError.code === "ENOTFOUND") {
      return new Error(
        "Error: Host not found. Check YAPI_BASE_URL and network connectivity."
      );
    }
  }
  return new Error(
    `Error: Unexpected error occurred: ${
      error instanceof Error ? error.message : String(error)
    }`
  );
}
