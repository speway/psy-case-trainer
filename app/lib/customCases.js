export const tracks = ["Клиническая и консультативная психология", "Организационная психология"];
export const priorities = [
  "Кризис / срочная безопасность",
  "Этический конфликт ролей или границ",
  "Плановая консультация",
];
export const limit = 1000000;
function requireValid(test, field) {
  if (!test) throw new Error("Проверьте поле «" + field + "» и допустимый размер.");
}
function fields(obj, allowed) {
  requireValid(
    obj &&
      typeof obj === "object" &&
      !Array.isArray(obj) &&
      Object.keys(obj).every((k) => allowed.split(" ").includes(k)),
    allowed,
  );
}
function text(s, key, max = 600) {
  requireValid(
    typeof s === "string" &&
      s.trim() &&
      s.length <= max &&
      !/[<>\u0000-\u0008\u000b-\u001f]/.test(s),
    key,
  );
  return s.trim();
}
function lines(arr, key, min) {
  requireValid(Array.isArray(arr) && arr.length >= min && arr.length <= 5, key);
  return arr.map((s) => text(s, key));
}
export function validateCase(c) {
  fields(
    c,
    "id title direction category level time summary warning quote facts questions focus avoid priority",
  );
  requireValid(/^custom-[a-z0-9-]{1,64}$/.test(text(c.id, "id", 71)) && c.id === c.id.trim(), "id");
  requireValid(tracks.includes(c.direction), "Направление");
  requireValid(c.priority === undefined || priorities.includes(c.priority), "Срочность");
  const n = c.questions?.length;
  requireValid(Array.isArray(c.questions) && n >= 2 && n <= 4, "2–4 вопроса");
  const questions = c.questions.map((q, i) => {
    fields(q, "short title prompt dimension max checklist");
    const max = Math.floor(100 / n) + (i < 100 % n ? 1 : 0);
    requireValid(q.max === undefined || q.max === max, "Баллы");
    return {
      short: text(q.short, "Шаг", 80),
      title: text(q.title, "Вопрос", 180),
      prompt: text(q.prompt, "Задание", 1200),
      dimension: text(q.dimension, "Навык", 100),
      max,
      checklist: lines(q.checklist, "3–5 критериев", 3),
    };
  });
  const optional = (k) => (c[k] === undefined || c[k] === "" ? "" : text(c[k], k));
  return {
    id: c.id,
    title: text(c.title, "Название", 160),
    category: text(c.category, "Тема", 80),
    level: text(c.level, "Уровень", 50),
    time: text(c.time, "Время", 40),
    direction: c.direction,
    summary: text(c.summary, "Ситуация", 1600),
    warning: optional("warning"),
    quote: optional("quote"),
    facts: lines(c.facts, "2–5 фактов", 2),
    questions,
    focus: text(c.focus, "Фокус"),
    avoid: text(c.avoid, "Ловушка"),
    priority: c.priority ?? priorities[2],
  };
}
export function validatePack(pack) {
  requireValid(Array.isArray(pack) && pack.length > 0 && pack.length <= 100, "1–100 кейсов");
  const validated = pack.map(validateCase);
  requireValid(new Set(validated.map((c) => c.id)).size === pack.length, "Повторяющийся id");
  requireValid(new Blob([JSON.stringify(validated)]).size <= limit, "Размер пакета до 1 МБ");
  return validated;
}
export function enrich(c, i) {
  return {
    ...c,
    index: "С" + (i + 1),
    custom: true,
    competencies: [...new Set(c.questions.map((q) => q.dimension))],
  };
}
export function supervision(item, bm) {
  return [
    ...item.questions.flatMap((q) => q.checklist || []),
    bm.focus,
    bm.logic,
    "Избегаю ошибки. " + bm.avoid,
  ].filter(Boolean);
}
