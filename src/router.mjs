// 路由表：URL → 操作类型。只做分类，不改内容。
const TABLE = [
  ['auth', /:(loadCodeAssist|fetchUserInfo|retrieveUserQuota|fetchAvailableModels|listModels)$/i],
  ['generate', /:(streamGenerateContent|generateContent|countTokens)$/i],
  ['embed', /:embedContent$/i],
];
export function classify(url) {
  const path = String(url || '').split('?')[0];
  for (const [op, re] of TABLE) if (re.test(path)) return op;
  return 'other';
}
export const isStream = (url) => /streamGenerateContent/i.test(String(url || ''));
