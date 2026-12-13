export function evaluate(currentCase, answers) {
  const questionScores = currentCase.questions.map((q, idx) => {
    const ans = (answers[idx] || "").trim();
    const ansLower = ans.toLowerCase();
    let matched = 0;
    if (q.signals && q.signals.length > 0) {
      q.signals.forEach((sig) => {
        if (sig.test(ansLower)) matched++;
      });
    }
    const ratio =
      q.signals && q.signals.length > 0
        ? matched / q.signals.length
        : q.checklist?.length
          ? Math.min(1, ans.length / 100) * 0.8 +
            (ans.split(/[.!?;\n]+/).filter((s) => s.trim().length >= 10).length >= 2 ? 0.2 : 0)
          : ans.length >= 100
            ? 1
            : 0.5;
    return {
      dimension: q.dimension || q.short || `Вопрос ${idx + 1}`,
      score: ans ? Math.round(ratio * q.max) : 0,
      max: q.max,
      note: q.note,
      gap: q.gap,
    };
  });

  const criticalFlags = (currentCase.criticalRules || [])
    .filter((r) => {
      const ans = (answers[r.answer] || "").toLowerCase();
      return !r.requirements.every((req) => req.test(ans));
    })
    .map((r) => r.message);

  const totalScore = questionScores.reduce((sum, q) => sum + q.score, 0);
  const passed = totalScore >= 65 && criticalFlags.length === 0;

  const dimensions = questionScores.map((q) => ({
    name: q.dimension,
    score: q.score,
    max: q.max,
    percent: q.max > 0 ? Math.round((q.score / q.max) * 100) : 0,
  }));

  const strengthNotes = questionScores
    .filter((q) => q.score / q.max >= 0.65 && q.note)
    .map((q) => q.note);

  const gapNotes = questionScores.filter((q) => q.score / q.max < 0.65 && q.gap).map((q) => q.gap);

  const resultObj = {
    id: Date.now(),
    caseId: currentCase.id,
    caseTitle: currentCase.title,
    score: totalScore,
    passed,
    date: new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date()),
    dimensions,
    criticalFlags,
    questionScores,
    strengths: strengthNotes.length
      ? strengthNotes
      : ["Вы начали структурировать ответ и обозначили собственную профессиональную позицию."],
    gaps: gapNotes.length
      ? gapNotes
      : [
          "Сделайте итоговый ответ компактнее: оформите его как алгоритм для передачи коллеге или супервизору.",
        ],
    answers: [...answers],
  };
  return resultObj;
}
