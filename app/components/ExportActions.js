import { supervision } from "../lib/customCases";
import Icon from "./Icons";
import { benchmarks } from "../data/benchmarks";

function solution(item, answers, result) {
  const lines = [
    "# Супервизионный протокол",
    "## Кейс " + item.index + ". " + item.title,
    item.direction + " · " + item.category + " · " + item.level + " · " + item.time,
    item.summary,
  ];
  if (result) {
    lines.push(
      "## " +
        (item.custom ? "Полнота текста" : result.passed ? "Кейс пройден" : "Нужна доработка") +
        " · " +
        result.score +
        "/100",
      result.date,
      result.dimensions.map((d) => "- " + d.name + " — " + d.score + "/" + d.max).join("\n"),
    );
    if (result.criticalFlags.length) lines.push("## Критические пропуски", ...result.criticalFlags);
    if (!item.custom)
      lines.push("## Сильные стороны", ...result.strengths, "## Зоны роста", ...result.gaps);
  }
  item.questions.forEach((q, i) =>
    lines.push("### " + (i + 1) + ". " + q.prompt, answers[i].trim() || "_Ответ не заполнен_"),
  );
  if (result) {
    const bm = benchmarks[item.id] || item;
    lines.push(
      result.blindMode ? "Экзамен" : "Практика",
      ...(result.triageTags || []),
      "## Самосупервизия",
      supervision(item, bm)
        .map((s, i) => "- [" + (result.checklistChecked?.includes(i) ? "x" : " ") + "] " + s)
        .join("\n"),
      "## Личный вывод",
      result.selfReflection || "—",
    );
    lines.push("## Экспертный разбор", bm.focus, bm.logic, "### Чего избегать", bm.avoid);
    item.model?.forEach((m) => lines.push("### " + m.title, m.body));
  }
  return lines.join("\n\n");
}

export default function ExportActions({ item, answers, result, notify }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(solution(item, answers, result));
      notify("Скопировано в буфер обмена");
    } catch {
      notify("Браузер не разрешил копирование. Вы можете скачать файл.");
    }
  }
  function download() {
    const file = new Blob([solution(item, answers, result)], {
      type: "text/markdown;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "case-" + item.index + (result ? "-report" : "-solution") + ".md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <div className="exports">
      {result && (
        <>
          <button onClick={() => window.print()}>Печать</button>
          <pre className="protocol">{solution(item, answers, result)}</pre>
        </>
      )}
      <button onClick={copy}>
        <Icon name="copy" size={16} />
        Скопировать
      </button>
      <button onClick={download}>
        <Icon name="download" size={16} />
        Скачать .md
      </button>
    </div>
  );
}
