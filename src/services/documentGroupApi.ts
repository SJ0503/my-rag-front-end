/** 문서 그룹 CRUD 및 그룹 지정 API. JWT 재발급 방식은 기존 프로젝트와 동일. */
import { ApiHttpError } from "@/services/appClient";
import { refreshAccessToken } from "@/services/authSession";
import { getAccessToken } from "@/storage/authStorage";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "");

export type DocumentGroup = { doc_group_id: number; group_name: string };

/** 인증이 필요한 요청 공통 함수. 401일 때 토큰 갱신 후 1회 재시도. */
async function authorizedRequest<T>(endpoint: string, method: string, body?: unknown): Promise<T> {
  if (!API_BASE_URL) throw new Error("FastAPI 서버 주소가 설정되지 않았습니다.");

  const send = (token: string) => fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  let token = await getAccessToken();
  if (!token) token = await refreshAccessToken();
  let response = await send(token);

  if (response.status === 401) {
    const latest = await getAccessToken();
    token = latest && latest !== token ? latest : await refreshAccessToken();
    response = await send(token);
  }

  if (response.status === 204) return undefined as T;

  const responseText = await response.text();
  let data: any = null;
  try { data = JSON.parse(responseText); } catch { /* 서버 비JSON 오류 대응 */ }
  if (!response.ok) {
    throw new ApiHttpError(response.status,
      typeof data?.detail === "string" ? data.detail : `요청 실패 (${response.status})`);
  }
  return data as T;
}

/** 사용자에게 속한 그룹만 가져온다. */
export const getDocumentGroups = () =>
  authorizedRequest<DocumentGroup[]>("/documents/groups", "GET");

/** 이름을 입력해 그룹 생성. */
export const createDocumentGroup = (group_name: string) =>
  authorizedRequest<DocumentGroup>("/documents/groups", "POST", { group_name });

/** 그룹명 변경. */
export const renameDocumentGroup = (groupId: number, group_name: string) =>
  authorizedRequest<DocumentGroup>(`/documents/groups/${groupId}`, "PATCH", { group_name });

/** 그룹 삭제. 문서는 지우지 않고 미분류가 된다. */
export const deleteDocumentGroup = (groupId: number) =>
  authorizedRequest<void>(`/documents/groups/${groupId}`, "DELETE");

/** 문서의 그룹을 지정(단일 그룹), null이면 미분류로 전환. */
export const assignDocumentGroup = (documentId: number, group_id: number | null) =>
  authorizedRequest<{ document_id: number; group_id: number | null }>(
    `/documents/${documentId}/group`, "PUT", { group_id }
  );

export const assignDocumentsToGroup = (groupId: number, documentIds: number[]) =>
  authorizedRequest<{ group_id: number; updated_count: number }>(
    `/documents/groups/${groupId}/documents`,
    "POST",
    { document_ids: documentIds }
  );

