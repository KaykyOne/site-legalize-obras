export function getReadingTime(content: string) {
  const text = content.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ");
  const wordCount = text.match(/\S+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(wordCount / 200));
}
