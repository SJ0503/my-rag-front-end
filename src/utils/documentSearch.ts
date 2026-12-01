
const INITIALS = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ",
  "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ",
  "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const JAMO: Record<string, string> = {
  "ᄀ": "ㄱ", "ᄁ": "ㄲ", "ᄂ": "ㄴ",
  "ᄃ": "ㄷ", "ᄄ": "ㄸ", "ᄅ": "ㄹ",
  "ᄆ": "ㅁ", "ᄇ": "ㅂ", "ᄈ": "ㅃ",
  "ᄉ": "ㅅ", "ᄊ": "ㅆ", "ᄋ": "ㅇ",
  "ᄌ": "ㅈ", "ᄍ": "ㅉ", "ᄎ": "ㅊ",
  "ᄏ": "ㅋ", "ᄐ": "ㅌ", "ᄑ": "ㅍ",
  "ᄒ": "ㅎ",
};

const normalize = (value: string): string =>
  (value ?? "")
    .normalize("NFC")
    .toLocaleLowerCase("ko")
    .trim()
    .replace(/\s+/g, " ");

const compact = (value: string): string =>
  value.replace(/[\s()[\]{}._-]+/g, "");

const getInitial = (char: string): string => {
  const code = char.charCodeAt(0);

  if (code >= 0xac00 && code <= 0xd7a3) {
    return INITIALS[Math.floor((code - 0xac00) / 588)];
  }

  return JAMO[char] ?? char;
};

export const getInitials = (value: string): string =>
  Array.from(normalize(value), getInitial).join("");

/**
 * 한글 음절과 초성을 함께 비교한다.
 * 예: 공부습관
 * ㄱㅂ → 일치
 * 공ㅂ → 일치
 * 공부 → 일치
 */
const matchCharacters = (
  text: string,
  query: string,
  allowGaps: boolean
): boolean => {
  const chars = Array.from(text);
  const tokens = Array.from(query);

  if (!tokens.length) return false;

  const matches = (char: string, token: string) =>
    char === token ||
    (/^[ㄱ-ㅎ]$/.test(token) && getInitial(char) === token);

  if (!allowGaps) {
    for (let start = 0; start <= chars.length - tokens.length; start++) {
      if (tokens.every((token, i) => matches(chars[start + i], token))) {
        return true;
      }
    }

    return false;
  }

  let position = 0;

  for (const char of chars) {
    if (matches(char, tokens[position])) {
      position++;
      if (position === tokens.length) return true;
    }
  }

  return false;
};

/** React Native → rn, Machine Learning → ml */
const getAcronym = (value: string): string => {
  const words = value.match(/[a-z]+/g) ?? [];

  return words.length >= 2
    ? words.map(word => word[0]).join("")
    : "";
};

/** 텍스트의 검색 관련성 점수 */
const scoreText = (text: string, keyword: string): number => {
  const value = normalize(text);
  const query = normalize(keyword);

  if (!value || !query) return 0;

  const plainValue = compact(value);
  const plainQuery = compact(query);

  // 1. 일반 문자열 검색
  if (value === query) return 1000;
  if (plainValue === plainQuery) return 980;

  if (value.startsWith(query)) return 950;
  if (plainValue.startsWith(plainQuery)) return 930;

  if (value.includes(query)) return 900;
  if (plainValue.includes(plainQuery)) return 880;

  // 2. 초성·한글 혼합 검색
  const normalizedQuery = Array.from(
    plainQuery,
    char => JAMO[char] ?? char
  ).join("");

  const hasInitial = /[ㄱ-ㅎ]/.test(normalizedQuery);

  if (hasInitial) {
    const initials = getInitials(plainValue);

    if (initials === normalizedQuery) return 820;
    if (initials.startsWith(normalizedQuery)) return 800;
    if (initials.includes(normalizedQuery)) return 780;

    if (matchCharacters(plainValue, normalizedQuery, false)) {
      return 760;
    }

    // 두 글자 이상일 때만 건너뛰기 허용
    if (
      Array.from(normalizedQuery).length >= 2 &&
      matchCharacters(plainValue, normalizedQuery, true)
    ) {
      return 500;
    }
  }

  // 3. 영문 약어 검색
  if (/^[a-z]+$/.test(plainQuery)) {
    const acronym = getAcronym(value);

    if (acronym && acronym === plainQuery) return 740;
    if (acronym && acronym.startsWith(plainQuery)) return 700;
  }

  return 0;
};

/** 제목과 원본 파일명의 검색 점수 */
export const getDocumentSearchScore = (
  title: string,
  originalFilename: string,
  keyword: string
): number => {
  if (!keyword.trim()) return 0;

  const titleScore = scoreText(title, keyword);
  const filenameScore = scoreText(originalFilename, keyword) * 0.4;

  return Math.max(titleScore, filenameScore);
};
