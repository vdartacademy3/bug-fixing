/**
 * Multilingual text language detection helper (Tamil, Tanglish, English).
 */
export function detectLanguage(text: string): 'ta' | 'en' | 'tanglish' {
  const tamilRegex = /[\u0B80-\u0BFF]/;
  if (tamilRegex.test(text)) {
    return 'ta';
  }

  const tanglishPatterns = [
    /\b(epdi|eppadi|irukinga|irukka|iruka|irukku|iruken|vaanga|ponga|sollunga|solunga|sollu|solu|pannunga|pannu|panna|panra|panren|panrathu|venum|venumna|venam|aama|illa|illai|romba|nalla|theriyum|theriyala|enna|edhu|yaar|enge|enga|engu|kooda|apram|appuram)\b/i,
    /\b(vanakkam|nanri|nandri|kudunga|edunga|paaru|kelu|enaku|enakku|enoda|ennoda|idha|itha|ithu|indha|intha|puriyala|konjam|mudiyuma|mudiyumaa|mudiyala|aagala|nethu|naalaiku|naalaikku|innaiku|innaikku|sonna|naan|oru|nimishathula|nimisham|manikku|kaalaila|yen)\b/i,
  ];

  if (tanglishPatterns.some((pattern) => pattern.test(text))) {
    return 'tanglish';
  }

  return 'en';
}
