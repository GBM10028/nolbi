export const DOMAINS = [
  { key: "function", label: "Daily function", hint: "ADL and IADL", categories: ["adl", "iadl"] },
  { key: "clinical", label: "Clinical", hint: "Health and safety", categories: ["health", "safety"] },
  { key: "psychosocial", label: "Psychosocial", hint: "Mood and connection", categories: ["social"] },
];

export function summariseProgress(tasks = [], days = 7) {
  const today = new Date().toISOString().slice(0, 10);
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
  const approved = tasks.filter((task) => task.status === "approved");
  const plan = approved.length ? approved : tasks;

  const domains = DOMAINS.map((domain) => {
    const inDomain = plan.filter((task) => domain.categories.includes(task.category));
    const done = inDomain.filter((task) => task.done).length;
    const recent = inDomain.filter((task) => task.done_date && task.done_date >= since).length;
    return {
      ...domain,
      total: inDomain.length,
      done,
      recent,
      rate: inDomain.length ? Math.round((done / inDomain.length) * 100) : 0,
    };
  });

  return {
    days,
    total: plan.length,
    done: plan.filter((task) => task.done).length,
    doneToday: plan.filter((task) => task.done_date === today).length,
    domains,
  };
}

export function progressSentence(progress) {
  const parts = progress.domains.map(
    (domain) =>
      `${domain.label}: ${domain.done} of ${domain.total} tasks complete` +
      (domain.recent ? `, ${domain.recent} in the last ${progress.days} days` : ""),
  );
  return [`${progress.doneToday} tasks completed today.`, ...parts].join(" ");
}