/**
 * Замер Core Web Vitals «вживую» — вставляется в консоль DevTools на открытой странице.
 *
 * Как пользоваться:
 *   1. Открыть https://doska.localhost (прод-сборка в контейнере), F12 → Console.
 *   2. Вставить весь этот файл, нажать Enter. Появится строка «Замер начат».
 *   3. Поработать со страницей: открыть каталог, карточку услуги, отправить заявку.
 *   4. Через 10–15 секунд в консоли появится таблица с LCP, CLS и INP.
 *
 * Значения совпадают с тем, что показывает вкладка Performance, потому что считаются
 * по тем же событиям PerformanceObserver.
 */
(() => {
  const state = { lcp: 0, cls: 0, inp: 0 };

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) state.lcp = entry.startTime;
    report();
  }).observe({ type: "largest-contentful-paint", buffered: true });

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) state.cls += entry.value;
    }
    report();
  }).observe({ type: "layout-shift", buffered: true });

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      state.inp = Math.max(state.inp, entry.duration);
    }
    report();
  }).observe({ type: "event", buffered: true, durationThreshold: 16 });

  function report() {
    const rows = [
      {
        metric: "LCP",
        value: Math.round(state.lcp),
        unit: "мс",
        good: state.lcp <= 2500,
        threshold: "до 2,5 с",
      },
      {
        metric: "INP",
        value: Math.round(state.inp),
        unit: "мс",
        good: state.inp <= 200,
        threshold: "до 200 мс",
      },
      {
        metric: "CLS",
        value: Number(state.cls.toFixed(4)),
        unit: "",
        good: state.cls <= 0.1,
        threshold: "до 0,1",
      },
    ];
    console.clear();
    console.log("%cCore Web Vitals — " + location.pathname, "font-weight:bold");
    console.table(
      rows.map((row) => ({
        Метрика: row.metric,
        Значение: `${row.value} ${row.unit}`.trim(),
        Порог: row.threshold,
        Оценка: row.good ? "хорошо" : "требует улучшения",
      })),
    );
    console.log(
      "Скопировать в отчёт:",
      JSON.stringify({
        url: location.href,
        lcp: Math.round(state.lcp),
        inp: Math.round(state.inp),
        cls: Number(state.cls.toFixed(4)),
        measuredAt: new Date().toISOString(),
      }),
    );
  }

  console.log("%cЗамер начат. Пользуйтесь страницей 10–15 секунд.", "color:#8a67c2;font-weight:bold");
  report();
})();
