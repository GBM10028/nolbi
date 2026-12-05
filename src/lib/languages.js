export const LANGUAGES = [
  { code: "en", label: "English", native: "English", bcp47: "en-US" },
  { code: "es", label: "Spanish", native: "Español", bcp47: "es-ES" },
  { code: "zh", label: "Mandarin", native: "中文", bcp47: "zh-CN" },
  { code: "tl", label: "Tagalog", native: "Tagalog", bcp47: "fil-PH" },
  { code: "vi", label: "Vietnamese", native: "Tiếng Việt", bcp47: "vi-VN" },
  { code: "ko", label: "Korean", native: "한국어", bcp47: "ko-KR" },
  { code: "ja", label: "Japanese", native: "日本語", bcp47: "ja-JP" },
  { code: "ru", label: "Russian", native: "Русский", bcp47: "ru-RU" },
  { code: "ar", label: "Arabic", native: "العربية", bcp47: "ar-SA" },
];

export function languageLabel(code) {
  return LANGUAGES.find((language) => language.code === code)?.label ?? code;
}

export function languageNative(code) {
  return LANGUAGES.find((language) => language.code === code)?.native ?? code;
}

export function bcp47(code) {
  return LANGUAGES.find((language) => language.code === code)?.bcp47 ?? "en-US";
}

export function isRtl(code) {
  return code === "ar";
}

/**
 * Pre-approved caregiver phrases, pre-translated for the three pilot languages.
 * These work offline and never leave the device.
 */
export const QUICK_PHRASES = [
  {
    id: "dressed",
    en: "I'm going to help you get dressed.",
    es: "Voy a ayudarle a vestirse.",
    zh: "我来帮您穿衣服。",
    ja: "お着替えをお手伝いします。",
  },
  {
    id: "meds",
    en: "It's time to take your medication.",
    es: "Es hora de tomar su medicamento.",
    zh: "该吃药了。",
    ja: "お薬の時間です。",
  },
  {
    id: "pain",
    en: "Are you in pain right now?",
    es: "¿Tiene dolor ahora?",
    zh: "您现在疼吗？",
    ja: "今、痛いところはありますか？",
  },
  {
    id: "bathroom",
    en: "I'll help you to the bathroom.",
    es: "Le ayudaré a ir al baño.",
    zh: "我扶您去洗手间。",
    ja: "お手洗いまでお手伝いします。",
  },
  {
    id: "water",
    en: "Would you like some water?",
    es: "¿Quiere un poco de agua?",
    zh: "您想喝水吗？",
    ja: "お水はいかがですか？",
  },
  {
    id: "slow",
    en: "Take your time. I'm right here.",
    es: "Tómese su tiempo. Estoy aquí.",
    zh: "慢慢来，我在这儿。",
    ja: "ゆっくりで大丈夫です。ここにいます。",
  },
  {
    id: "eat",
    en: "Lunch is ready. Shall we sit down?",
    es: "La comida está lista. ¿Nos sentamos?",
    zh: "午饭好了，我们坐下吃吧。",
    ja: "お昼ごはんの準備ができました。座りましょうか？",
  },
  {
    id: "wash",
    en: "I'll help you wash up now.",
    es: "Le ayudaré a lavarse ahora.",
    zh: "我帮您洗漱。",
    ja: "これから洗面をお手伝いします。",
  },
  {
    id: "family",
    en: "Your daughter called this morning.",
    es: "Su hija llamó esta mañana.",
    zh: "您女儿今早打过电话。",
    ja: "今朝、娘さんから電話がありました。",
  },
  {
    id: "interpreter",
    en: "I don't understand. Let me call an interpreter.",
    es: "No entiendo. Voy a llamar a un intérprete.",
    zh: "我没听懂，我叫翻译来。",
    ja: "わかりません。通訳を呼びますね。",
  },
];

export function phraseIn(phrase, langCode) {
  return phrase[langCode] || phrase.en;
}