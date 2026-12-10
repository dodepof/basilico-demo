/* Browser-only practice forms. No personal data is stored or sent. */
(() => {
  "use strict";
  const recordPrefix = "basilico-htmlkin-v1:";
  const halls = { "Основной зал": 40, "Веранда": 12, "VIP-зал": 8 };
  const topics = [
    "Вопрос о доставке",
    "Бронирование",
    "Банкеты",
    "Предложение",
    "Жалоба",
  ];
  const prices = Object.fromEntries(
    window.basilicoMenu.map((item) => [item[0], item[4]]),
  );
  prices["carbonara-large"] = prices.carbonara + 250;
  const timeFormatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const reply = (data, status = 200) => Response.json(data, { status });
  const bad = (error) => reply({ error }, 400);
  const missing = () => reply({ error: "Запись не найдена в этом браузере." }, 404);
  const datetime = () => timeFormatter.format(new Date()).replace(" ", "T");
  const addDays = (day, offset) =>
    new Date(Date.parse(day + "T00:00:00Z") + offset * 864e5).toISOString().slice(0, 10);
  const getRecord = (token) =>
    /^[0-9a-f]{32}$/.test(token || "")
      ? JSON.parse(localStorage.getItem(recordPrefix + token) || "null")
      : null;
  function available(day, hall, guests, edit) {
    const current = datetime();
    const today = current.slice(0, 10);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(day || "") ||
      day < today ||
      day > addDays(today, 30) ||
      !Object.hasOwn(halls, hall) ||
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > 12
    )
      return [];
    function minutes(slot) {
      return Date.parse(slot.replace(/:00$/, "") + "Z") / 60000;
    }
    const records = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(recordPrefix) && key !== recordPrefix + edit) {
        const r = getRecord(key.slice(recordPrefix.length));
        if (r?.kind === "booking" && r.status === "Подтверждена" && r.data.hall === hall)
          records.push(r.data);
      }
    }
    const slots = [];
    for (let hour = 12; hour <= 22; hour++)
      for (const minute of ["00", "30"]) {
        const time = hour + ":" + minute;
        const slot = day + "T" + time;
        const start = Date.parse(slot + "Z") / 60000;
        const seats = records.reduce(
          (n, r) => n + (Math.abs(minutes(r.slot) - start) < 120 ? r.guests : 0),
          0,
        );
        if (slot > current && seats + guests <= halls[hall]) slots.push(time);
      }
    return slots;
  }
  window.basilicoRequest = async (path, init = {}) => {
    try {
      const url = new URL(path, location.origin);
      const key = url.pathname;
      const q = url.searchParams;
      if ((init.method || "GET") === "GET") {
        if (key === "/api/menu") return reply(window.basilicoMenu);
        if (key === "/api/reviews") return reply([]);
        if (key === "/api/slots")
          return reply(
            available(q.get("date"), q.get("hall"), +q.get("guests"), q.get("edit")),
          );
        if (key.startsWith("/api/record/")) {
          const record = getRecord(decodeURIComponent(key.slice(12)));
          return record ? reply(record) : missing();
        }
        return missing();
      }
      const d = JSON.parse(init.body);
      const kind = key.slice(5);
      if (kind === "cancel") {
        const r = getRecord(d.token);
        if (r?.kind !== "booking" || r.status !== "Подтверждена") return missing();
        r.status = "Отменена";
        localStorage.setItem(recordPrefix + d.token, JSON.stringify(r));
        return reply({ token: d.token });
      }
      const samples = {
        name: "Гость Демо",
        phone: "00000000000",
        replyTo: "demo@example.invalid",
        address: "Учебная улица, 10",
        comment: "Учебный пример",
        message: "Учебный пример",
      };
      if (
        d.name !== samples.name ||
        d.agree !== "on" ||
        Object.entries(samples).some(([k, v]) => d[k] && d[k] !== v)
      ) {
        return bad(
          "Используйте только предложенные учебные данные и подтвердите согласие.",
        );
      }
      let status = "Принята";
      let token = crypto.randomUUID().replace(/-/g, "");
      const data = { name: samples.name };
      if (kind !== "review" && kind !== "feedback") {
        if (d.phone !== samples.phone) return bad("Укажите учебный телефон.");
        data.phone = samples.phone;
      }
      if (kind === "booking") {
        if (d.edit) {
          const r = getRecord(d.edit);
          if (r?.kind !== "booking" || r.status !== "Подтверждена") return missing();
          token = d.edit;
        }
        const guests = Number(d.guests);
        if (!available(d.date, d.hall, guests, d.edit).includes(d.time))
          return bad("Выберите доступную дату и время.");
        Object.assign(data, {
          slot: d.date + "T" + d.time + ":00",
          hall: d.hall,
          guests,
          comment: d.comment || "",
          child: d.child === "on",
        });
        status = "Подтверждена";
      } else if (kind === "order") {
        const lines = Object.entries(d.items || {});
        if (
          !lines.length ||
          !lines.every(
            ([k, n]) =>
              Object.hasOwn(prices, k) && Number.isInteger(n) && n >= 1 && n <= 30,
          )
        ) {
          return bad("Проверьте блюда и их количество.");
        }
        const subtotal = lines.reduce((n, [k, q]) => n + prices[k] * q, 0);
        const promo = String(d.promo || "")
          .trim()
          .toUpperCase();
        if (promo && promo !== "ОСЕНЬ10") return bad("Промокод не найден.");
        if (
          d.requested &&
          (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(d.requested) ||
            d.requested <= datetime() ||
            d.requested.slice(0, 10) > addDays(datetime().slice(0, 10), 7))
        ) {
          return bad("Выберите время получения в ближайшие 7 дней.");
        }
        if (d.mode === "Доставка") {
          if (!["1", "2", "3"].includes(d.zone) || d.address !== samples.address)
            return bad("Проверьте зону и учебный адрес.");
          const minimum = d.zone === "3" ? 2000 : 1500;
          if (subtotal < minimum) return bad("Минимальная сумма: " + minimum + " ₽.");
          data.zone = d.zone;
          data.fee =
            d.zone === "3" ? 450 : subtotal >= 3000 ? 0 : d.zone === "1" ? 200 : 300;
          data.address = samples.address;
          data.total = subtotal + data.fee - (promo ? Math.floor(subtotal / 10) : 0);
        } else if (d.mode === "Самовывоз") {
          data.total = Math.floor((subtotal * 9) / 10);
        } else {
          return bad("Выберите способ получения.");
        }
        Object.assign(data, {
          items: Object.fromEntries(lines),
          prices: Object.fromEntries(lines.map(([k]) => [k, prices[k]])),
          mode: d.mode,
          promo,
          requested: d.requested || "Как можно скорее",
          payment: "При получении",
        });
        status = "Принят";
      } else if (["review", "banquet", "feedback"].includes(kind)) {
        if (d.message !== samples.message) return bad("Укажите учебный текст.");
        data.message = samples.message;
        if (kind === "review") {
          const rating = Number(d.rating);
          if (!Number.isInteger(rating) || rating < 1 || rating > 5)
            return bad("Выберите оценку.");
          Object.assign(data, { rating, created: datetime() });
          status = "На модерации";
        }
        if (kind === "banquet") {
          const guests = Number(d.partySize);
          if (
            !/^\d{4}-\d{2}-\d{2}$/.test(d.eventDate || "") ||
            d.eventDate < datetime().slice(0, 10) ||
            !Number.isInteger(guests) ||
            guests < 1 ||
            guests > 80 ||
            !["День рождения", "Свадьба", "Корпоратив", "Деловой ужин"].includes(
              d.eventType,
            )
          )
            return bad("Проверьте параметры банкета.");
          Object.assign(data, {
            eventDate: d.eventDate,
            partySize: guests,
            eventType: d.eventType,
          });
        }
        if (kind === "feedback") {
          if (d.replyTo !== samples.replyTo || !topics.includes(d.topic))
            return bad("Выберите тему и укажите учебный адрес.");
          Object.assign(data, { replyTo: samples.replyTo, topic: d.topic });
        }
      } else {
        return missing();
      }
      localStorage.setItem(recordPrefix + token, JSON.stringify({ kind, data, status }));
      return reply({ token });
    } catch {
      return bad(
        "Не удалось обработать учебную форму. Проверьте ввод и доступность хранилища браузера.",
      );
    }
  };
})();
