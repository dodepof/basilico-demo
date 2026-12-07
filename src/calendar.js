// Локальные даты и получасовые интервалы ресторанного зала.
export async function bookingCalendar(form, editing) {
  const date = form.elements.date,
    time = form.elements.time;
  const initial = new Date(
    (date.value || new Date().toLocaleDateString("sv-SE")) + "T12:00",
  );
  let month = new Date(initial.getFullYear(), initial.getMonth(), 1);
  let generation = 0;
  let expanded = false;
  const dayBlock = form.querySelector("#calendar-picker");
  const timeBlock = form.querySelector("#time-picker");

  const fmt = (d) => d.toLocaleDateString("sv-SE");
  const now = new Date(),
    last = new Date(now);
  last.setDate(last.getDate() + 30);

  function button(label, act, selected = false, disabled = false) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.disabled = disabled;
    b.setAttribute("aria-pressed", String(selected));
    b.onclick = act;
    return b;
  }
  function days() {
    dayBlock.replaceChildren();
    const head = document.createElement("div");
    head.className = "line";
    const heading = document.createElement("b");
    heading.textContent = month
      .toLocaleDateString("ru", { month: "long", year: "numeric" })
      .replace(/ г\.$/, "");
    head.append(
      button(
        "‹",
        () => {
          month.setMonth(month.getMonth() - 1);
          days();
        },
        false,
        fmt(month).slice(0, 7) <= fmt(now).slice(0, 7),
      ),
      heading,
      button(
        "›",
        () => {
          month.setMonth(month.getMonth() + 1);
          days();
        },
        false,
        fmt(month).slice(0, 7) >= fmt(last).slice(0, 7),
      ),
    );
    const grid = document.createElement("div");
    grid.className = "days";
    for (const d of ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]) {
      let el = document.createElement("small");
      el.textContent = d;
      grid.append(el);
    }
    for (let i = 0; i < (month.getDay() + 6) % 7; i++)
      grid.append(document.createElement("span"));
    for (
      let i = 1;
      i <= new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
      i++
    ) {
      const val = fmt(new Date(month.getFullYear(), month.getMonth(), i));
      const cell = button(
        i,
        () => {
          date.value = val;
          date.dispatchEvent(new Event("change"));
        },
        date.value === val,
        val < fmt(now) || val > fmt(last),
      );
      if (val === fmt(now)) cell.classList.add("today");
      grid.append(cell);
    }
    const legend = document.createElement("small");
    legend.className = "legend";
    legend.innerHTML =
      "<span>выбрано</span><span>сегодня</span><span>недоступно</span>";
    dayBlock.append(head, grid, legend);
  }
  async function slots() {
    const seq = ++generation;
    const query = new URLSearchParams({
      date: date.value,
      hall: form.elements.hall.value,
      guests: form.elements.guests.value,
      edit: editing || "",
    });
    let result;
    try {
      const response = await fetch("/api/slots?" + query);
      if (!response.ok) throw Error();
      result = await response.json();
    } catch {
      if (seq === generation)
        timeBlock.textContent = "Проверить наличие мест не удалось.";
      return;
    }
    if (seq !== generation || !form.isConnected) return;
    const options = Array.from(time.options);
    for (const opt of options) opt.disabled = !result.includes(opt.value);
    if (!result.includes(time.value)) time.value = result[0] || "";
    form.querySelector("[type=submit]").disabled = !result.length;
    timeBlock.replaceChildren();
    const preferred = [
      "12:00",
      "13:30",
      "15:00",
      "17:00",
      "18:00",
      "18:30",
      "19:00",
      "19:30",
      "20:00",
      "20:30",
      "21:00",
      "21:30",
    ];
    for (const opt of options) {
      if (
        !expanded &&
        !preferred.includes(opt.value) &&
        opt.value !== time.value
      )
        continue;
      timeBlock.append(
        button(
          opt.value,
          () => {
            time.value = opt.value;
            slots();
          },
          opt.value === time.value,
          opt.disabled,
        ),
      );
    }
    const day = new Date(date.value + "T12:00").toLocaleDateString("ru", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    document.querySelector("[data-date-label]").textContent = day;
    [
      day,
      time.value || "—",
      form.elements.guests.value +
        " " +
        (Number(form.elements.guests.value) >= 2 &&
        Number(form.elements.guests.value) <= 4
          ? "человека"
          : "человек"),
      form.elements.hall.value,
    ].forEach(
      (v, i) =>
        (document.querySelector('[data-summary="' + i + '"]').textContent = v),
    );
    const more = button(expanded ? "Свернуть" : "Все интервалы", () => {
      expanded = !expanded;
      slots();
    });
    more.className = "more-times";
    timeBlock.append(more);
    if (!result.length)
      timeBlock.append("Свободных мест на выбранную дату нет.");
  }
  date.addEventListener("change", () => {
    if (date.value) {
      month = new Date(date.value + "T12:00");
      month.setDate(1);
      days();
    }
    slots();
  });
  time.addEventListener("change", slots);
  form.elements.guests.addEventListener("input", slots);
  form
    .querySelectorAll("[name=hall]")
    .forEach((el) => el.addEventListener("change", slots));
  form.querySelectorAll("[data-count]").forEach(
    (b) =>
      (b.onclick = () => {
        const n = Math.min(
          12,
          Math.max(
            1,
            Number(form.elements.guests.value) + Number(b.dataset.count),
          ),
        );
        form.elements.guests.value = n;
        form.querySelector("output").textContent = n;
        slots();
      }),
  );
  days();
  await slots();
}
