/** 기존 문서 업로드/목록/제목변경 서비스 + 그룹 ID 필드만 추가. */
import { ApiHttpError, getJson } from "@/services/appClient";
import { refreshAccessToken } from "@/services/authSession";
import { getAccessToken } from "@/storage/authStorage";
import * as DocumentPicker from "expo-document-picker";
import { File, UploadType } from "expo-file-system";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "");
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export type UploadDocumentResponse = {
  document_id?: number;
  upload_id: string;
  filename: string;
  size_bytes: number;
  status: string;
};

export type MyDocument = {
  document_id: number;
  title: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  processing_status: string;
  created_at: string;
  group_ids?: number[]; // 새로 추가: 그룹 필터와 카드 태그에 사용
};

/** 아이폰 파일 앱에서 문서 1개 선택, 50MB 초과 파일은 차단 */
export async function pickDocument() {
  const result = await DocumentPicker.getDocumentAsync({
    type: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets.length) return null;
  const file = result.assets[0];
  if (file.size !== undefined && file.size > MAX_FILE_SIZE) {
    throw new Error("50MB 이하의 문서만 업로드할 수 있습니다.");
  }
  return file;
}

/** 기존에 정상 작동했던 Expo native File.upload로 전송 */
export async function uploadDocument(
  file: DocumentPicker.DocumentPickerAsset
): Promise<UploadDocumentResponse> {
  if (!API_BASE_URL) throw new Error("FastAPI 서버 주소가 설정되지 않았습니다.");
  const localFile = new File(file.uri);
  if (!localFile.exists) throw new Error("선택한 파일을 찾을 수 없습니다.");
  if (localFile.size > MAX_FILE_SIZE) throw new Error("50MB 이하의 파일만 업로드할 수 있습니다.");

  const sendFile = (token: string) => localFile.upload(`${API_BASE_URL}/documents/upload`, {
    httpMethod: "POST",
    uploadType: UploadType.MULTIPART,
    fieldName: "file",
    mimeType: file.mimeType ?? "application/octet-stream",
    headers: { Authorization: `Bearer ${token}` },
    sessionType: "foreground",
    // iOS 캐시 UUID가 아닌 실제 원본 파일명을 FastAPI에 함께 전달한다.
    parameters: { original_filename: file.name },
  });

  let token = await getAccessToken();
  if (!token) token = await refreshAccessToken();
  let response = await sendFile(token);
  if (response.status === 401) {
    const latest = await getAccessToken();
    token = latest && latest !== token ? latest : await refreshAccessToken();
    response = await sendFile(token);
  }

  let data: Record<string, any> = {};
  try { data = JSON.parse(response.body); } catch { /* HTTP 오류 응답이 JSON이 아닐 때 */ }
  if (response.status < 200 || response.status >= 300) {
    throw new ApiHttpError(response.status,
      typeof data.detail === "string" ? data.detail : `문서 업로드 실패 (${response.status})`);
  }
  return data as UploadDocumentResponse;
}

/** JWT 기반 사용자별 문서 목록 조회. Access Token 만료 시 1회 재발급 */
export async function getMyDocuments(): Promise<MyDocument[]> {
  let token = await getAccessToken();
  if (!token) token = await refreshAccessToken();
  try {
    return await getJson<MyDocument[]>("/documents", token);
  } catch (error) {
    if (!(error instanceof ApiHttpError) || error.status !== 401) throw error;
    const latest = await getAccessToken();
    const newToken = latest && latest !== token ? latest : await refreshAccessToken();
    return getJson<MyDocument[]>("/documents", newToken);
  }
}

/** 기존 문서 제목 변경 API를 그대로 유지한다. */
export async function updateDocumentTitle(documentId: number, title: string): Promise<void> {
  if (!API_BASE_URL) throw new Error("서버 주소가 설정되지 않았습니다.");
  const newTitle = title.trim();
  if (!newTitle || newTitle.length > 255) throw new Error("문서 제목은 1~255자로 입력해주세요.");
  const send = (token: string) => fetch(`${API_BASE_URL}/documents/${documentId}/title`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ title: newTitle }),
  });
  let token = await getAccessToken();
  if (!token) token = await refreshAccessToken();
  let response = await send(token);
  if (response.status === 401) {
    const latest = await getAccessToken();
    token = latest && latest !== token ? latest : await refreshAccessToken();
    response = await send(token);
  }
  if (!response.ok) throw new ApiHttpError(response.status, `문서 제목 변경 실패 (${response.status})`);
}

// 기존 파일에는 API_BASE_URL, getAccessToken, refreshAccessToken, ApiHttpError import가 있음.
/** 로그인 사용자 소유 문서 삭제. JWT 만료 시 1회만 재요청한다. */
export async function deleteMyDocument(documentId: number): Promise<void> {
  if (!API_BASE_URL) throw new Error("FastAPI 서버 주소가 없습니다.");
  const send = (token: string) => fetch(`${API_BASE_URL}/documents/${documentId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  let token = await getAccessToken();
  if (!token) token = await refreshAccessToken();
  let response = await send(token);
  if (response.status === 401) {
    const latest = await getAccessToken();
    token = latest && latest !== token ? latest : await refreshAccessToken();
    response = await send(token);
  }
  if (!response.ok) {
    let detail = `문서 삭제 실패 (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data?.detail === "string") detail = data.detail;
    } catch { /* 응답 본문이 JSON이 아닌 경우 기본 오류 사용 */ }
    throw new ApiHttpError(response.status, detail);
  }
}

