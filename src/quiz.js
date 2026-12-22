/** A small, dependency-free quiz engine. No network or storage access. */
const locales = ["en", "es"];
function text(value, label) {
  if (!value || typeof value !== "object" || locales.some(l => typeof value[l] !== "string" || !value[l].trim())) {
    throw new TypeError(label + " must contain nonempty en and es strings");
  }
}
export function validateQuestions(questions) {
  if (!Array.isArray(questions) || !questions.length) throw new TypeError("At least one question is required");
  const ids = new Set();
  for (const q of questions) {
    if (!q || typeof q.id !== "string" || !q.id.trim() || ids.has(q.id)) throw new TypeError("Question IDs must be unique nonempty strings");
    ids.add(q.id);
    text(q.prompt, "prompt");
    text(q.explanation, "explanation");
    if (!Array.isArray(q.options) || q.options.length < 2) throw new TypeError("At least two options are required");
    const options = new Set();
    for (const o of q.options) {
      if (!o || typeof o.id !== "string" || !o.id.trim() || options.has(o.id)) throw new TypeError("Option IDs must be unique");
      options.add(o.id);
      text(o.text, "option text");
    }
    if (!options.has(q.correctId)) throw new TypeError("correctId must identify an option");
  }
  return true;
}
function shuffle(items, random) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const n = random();
    if (!Number.isFinite(n) || n < 0 || n >= 1) throw new RangeError("Random source must return a number in [0, 1)");
    const j = Math.floor(n * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function createQuiz(questions, { locale = "en", limit = questions?.length, durationSeconds = null, shuffleQuestions = true, shuffleOptions = true, random = Math.random, now = Date.now } = {}) {
  validateQuestions(questions);
  if (!locales.includes(locale)) throw new RangeError("Unsupported locale");
  if (!Number.isInteger(limit) || limit < 1 || limit > questions.length) throw new RangeError("Invalid question limit");
  if (durationSeconds !== null && (!Number.isSafeInteger(durationSeconds) || durationSeconds < 1)) throw new RangeError("Invalid duration");
  const source = structuredClone(questions);
  const selected = (shuffleQuestions ? shuffle(source, random) : source).slice(0, limit).map(q => ({
    ...q, options: shuffleOptions ? shuffle(q.options, random) : q.options
  }));
  const answers = new Map();
  const startedAt = now();
  let completed = false;
  const remaining = () => durationSeconds === null ? null : Math.max(0, Math.ceil((startedAt + durationSeconds * 1000 - now()) / 1000));
  const finished = () => completed || remaining() === 0;
  const getQuestion = id => {
    const q = selected.find(q => q.id === id);
    if (!q) throw new RangeError("Unknown question");
    return q;
  };
  function questionList() {
    return selected.map(q => ({ id: q.id, prompt: q.prompt[locale], options: q.options.map(o => ({ id: o.id, text: o.text[locale] })) }));
  }
  function answer(questionId, optionId) {
    if (finished()) throw new Error("Quiz is finished");
    const q = getQuestion(questionId);
    if (!q.options.some(o => o.id === optionId)) throw new RangeError("Unknown option");
    if (answers.has(questionId)) throw new Error("Question already answered");
    answers.set(questionId, optionId);
    if (answers.size === selected.length) completed = true;
    return { correct: optionId === q.correctId, correctId: q.correctId, explanation: q.explanation[locale] };
  }
  function result() {
    if (!finished()) throw new Error("Finish the quiz before requesting results");
    const correct = selected.filter(q => answers.get(q.id) === q.correctId).length;
    return { total: selected.length, answered: answers.size, correct, incorrect: answers.size - correct, unanswered: selected.length - answers.size, percentage: Math.round(correct / selected.length * 100), locale };
  }
  return Object.freeze({
    questions: questionList,
    answer,
    remainingSeconds: remaining,
    isFinished: finished,
    finish() { completed = true; return result(); },
    result
  });
}
