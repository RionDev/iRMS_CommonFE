import axios from "axios";

/** API 오류를 화면 한 줄로 — BE detail 문자열이 있으면 그대로, 422 는 첫 검증 메시지. 앱마다 더 자세히 하려면 자기 함수를 넘긴다. */
export function defaultErrorText(e: unknown): string {
  if (axios.isAxiosError(e)) {
    const status = e.response?.status;
    const detail = e.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && typeof detail[0]?.msg === "string") return `입력 형식이 맞지 않습니다 — ${detail[0].msg}`;
    if (status === 403) return "권한이 없습니다";
    if (!e.response) return "서버에 연결하지 못했습니다";
  }
  if (e instanceof Error && e.message) return e.message;
  return "요청을 처리하지 못했습니다. 잠시 후 다시 시도하세요";
}
