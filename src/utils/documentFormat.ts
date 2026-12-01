/** ISO 날짜를 YY.MM.DD 형식으로 변환 */
export const dateLabel = (date: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? "");

  return match
    ? `${match[1].slice(2)}.${match[2]}.${match[3]}`
    : "";
};