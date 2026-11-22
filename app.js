"use strict";

const app = document.querySelector("#app");
const storageNotice = document.querySelector("#storage-notice");
const announcer = document.querySelector("#announcer");
const storageKeys = {
  draft: "ruangkrs.draf.v1",
  result: "ruangkrs.hasil.v1",
};
const readErrors = new Set();
let draftError = false;
let resultError = false;
let confirmingClass = false;
let submitting = false;
let draftFeedback = "";
let query = "";
let draft = readSelection("draft");
let savedResult = readSelection("result");
let route = currentRoute();

const iconPaths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7 3v4m10-4v4m-10 8h3m4 0h3"/>',
  chart: '<path d="M4 4v16h16M8 16v-4m5 4V8m5 8V5"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  design: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16m-10 0v10"/>',
  draft: '<path d="M8 4H6a2 2 0 0 0-2 2v14h16V6a2 2 0 0 0-2-2h-2M8 12h8m-8 4h5"/><rect x="8" y="2" width="8" height="5" rx="2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  warning: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>',
};

function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`;
}

function findCourse(code) {
  return courses.find((course) => course.code === code);
}

function findSection(course, id) {
  return course?.sections.find((section) => section.id === id);
}

function readSelection(key) {
  try {
    const raw = localStorage.getItem(storageKeys[key]);
    if (raw === null) return [];

    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) throw new Error("Format pilihan keliru");

    const courseCodes = new Set();
    for (const entry of entries) {
      const section = findSection(findCourse(entry?.code), entry?.section);
      if (!section?.start || section.seats < 1 || courseCodes.has(entry.code)) {
        throw new Error("Pilihan tidak valid");
      }
      courseCodes.add(entry.code);
    }
    if (totalCredits(entries) > creditLimit) throw new Error("Batas SKS terlampaui");
    return entries.map(({ code, section }) => ({ code, section }));
  } catch {
    readErrors.add(key);
    return [];
  }
}

function writeSelection(key, entries) {
  try {
    localStorage.setItem(storageKeys[key], JSON.stringify(entries));
    readErrors.delete(key);
    return true;
  } catch {
    return false;
  }
}

function currentRoute() {
  const hash = window.location.hash || "#/penawaran";
  const [, screen, code, section, extra] = hash.split("/");
  if (!hash.startsWith("#/") || extra !== undefined) return { screen: "penawaran", missing: true };
  if (["penawaran", "tinjau", "hasil"].includes(screen) && code === undefined) return { screen };

  const course = findCourse(code);
  if (course && screen === "pilihan" && section === undefined) return { screen, course };

  const selected = findSection(course, section);
  if (selected && screen === "detail") return { screen, course, section: selected };
  return { screen: "penawaran", missing: true };
}

function courseHref(course) {
  return `#/pilihan/${course.code}`;
}

function sectionHref(course, section) {
  return `#/detail/${course.code}/${section.id}`;
}

function announce(message) {
  announcer.textContent = message;
}

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function minutes(time) {
  const [hours, mins] = time.split(".").map(Number);
  return hours * 60 + mins;
}

function schedule(section) {
  return section.start ? `${section.day} · ${section.start}–${section.end} WIB` : "Waktu belum tersedia";
}

function inspectSchedule(course, section) {
  const conflicts = [];
  const adjacent = [];
  if (!section.start) return { conflicts, adjacent };

  const start = minutes(section.start);
  const end = minutes(section.end);
  for (const entry of draft) {
    if (entry.code === course.code) continue;
    const otherCourse = findCourse(entry.code);
    const other = findSection(otherCourse, entry.section);
    if (section.day !== other.day) continue;

    const otherStart = minutes(other.start);
    const otherEnd = minutes(other.end);
    const label = `${otherCourse.name} · Kelas ${other.id}`;
    if (start < otherEnd && otherStart < end) {
      const overlapStart = start >= otherStart ? section.start : other.start;
      const overlapEnd = end <= otherEnd ? section.end : other.end;
      conflicts.push(`${label} pada ${section.day} ${overlapStart}–${overlapEnd} WIB`);
    } else if (start === otherEnd || end === otherStart) {
      const touch = start === otherEnd ? section.start : section.end;
      adjacent.push(`${label} pada ${section.day} pukul ${touch} WIB`);
    }
  }
  return { conflicts, adjacent };
}

function totalIfAdded(course) {
  return totalCredits(draft.filter((entry) => entry.code !== course.code)) + course.credits;
}

function courseMark(course) {
  return `<span class="course-mark tone-${course.theme}">${icon(course.icon, 23)}</span>`;
}

function chip(text, style = "neutral") {
  return `<span class="chip chip-${style}">${text}</span>`;
}

function buttonLink(text, href, style = "primary", direction = "arrow") {
  return `<a class="button button-${style}" href="${href}">${direction === "back" ? icon("back", 17) : ""}
    ${text}${direction === "arrow" ? icon("arrow", 17) : ""}</a>`;
}

function backLink(text, href) {
  return `<a class="back-link" href="${href}">${icon("back", 17)}${text}</a>`;
}

function notice(title, body, style = "neutral", urgent = false) {
  const type = style === "success" ? "check" : style === "neutral" ? "calendar" : "warning";
  return `<div class="notice notice-${style}"${urgent ? ' role="alert"' : ""}>
    ${icon(type)}<div><strong>${title}</strong><div class="notice-body">${body}</div></div>
  </div>`;
}

function draftSummary() {
  const count = draft.length;
  return `<aside class="paper summary" aria-labelledby="draft-summary">
    <div class="summary-heading">${icon("draft")}<h2 id="draft-summary">Draf KRS</h2></div>
    <dl class="summary-stats">
      <div><dt>Mata kuliah</dt><dd>${count}</dd></div>
      <div><dt>SKS · batas simulasi</dt><dd>${totalCredits(draft)} / ${creditLimit}</dd></div>
    </dl>
    <p>${count ? "Periksa pilihan sebelum menyimpan hasil simulasi." : "Kelas yang kamu tambahkan akan muncul di sini."}</p>
    ${buttonLink("Tinjau draf", "#/tinjau", "secondary")}
  </aside>`;
}

function withSummary(content) {
  return `<div class="content-grid"><div class="content-column">${content}</div>${draftSummary()}</div>`;
}

function pageTitle(title, support, meta = "") {
  return `<div class="screen-heading">${meta}<h1 tabindex="-1">${title}</h1>${support ? `<p>${support}</p>` : ""}</div>`;
}

function emptyState(title, detail, button = "", iconName = "draft") {
  return `<div class="paper empty-state">
    <span class="empty-icon">${icon(iconName, 25)}</span>
    <h2>${title}</h2><p>${detail}</p>${button}
  </div>`;
}

function courseListings() {
  const normal = query.trim().toLocaleLowerCase("id");
  const filtered = courses.filter((course) => `${course.code} ${course.name}`.toLocaleLowerCase("id").includes(normal));
  const list = filtered.map((course) => `
    <li><a class="paper course-card" href="${courseHref(course)}">
      ${courseMark(course)}
      <div class="course-card-info"><span class="code">${course.code}</span><h3>${course.name}</h3>
        <p>${course.credits} SKS <span aria-hidden="true">·</span> ${course.sections.length} pilihan kelas</p>
      </div>
      <span class="course-link">Lihat kelas ${icon("arrow", 17)}</span>
    </a></li>`).join("");
  return {
    count: filtered.length,
    list: filtered.length ? `<ul class="stack plain-list">${list}</ul>` :
      emptyState("Mata kuliah tidak ditemukan", "Coba nama mata kuliah lain atau masukkan kode seperti UX301.",
        '<button class="button button-secondary" type="button" data-action="clear-search">Hapus pencarian</button>', "search"),
  };
}

function offerScreen() {
  const list = courseListings();
  return `
    <section class="hero">
      <div>
        <p class="hero-label"><span></span> Simulasi KRS mahasiswa UMM</p>
        <h1 tabindex="-1">Penawaran<br class="hero-break"> mata kuliah</h1>
        <p>Cari mata kuliah, bandingkan kelas, lalu susun jadwalmu.</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="art-calendar">
          <div class="art-heading"><span></span><span></span></div>
          <div class="art-grid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="art-event art-event-one"></div><div class="art-event art-event-two"></div><div class="art-event art-event-three">${icon("check", 19)}</div>
        </div>
      </div>
    </section>
    ${route.missing ? notice("Tautan tidak ditemukan", "Kamu dapat membuka mata kuliah dari daftar di bawah.", "warning") : ""}
    ${withSummary(`
      <section aria-labelledby="list-heading">
        <div class="list-heading"><h2 id="list-heading">Cari mata kuliah</h2><span id="course-count" role="status">${list.count} mata kuliah</span></div>
        <label class="search-field" for="course-search">
          ${icon("search")}<span class="sr-only">Cari berdasarkan nama atau kode mata kuliah</span>
          <input id="course-search" type="search" placeholder="Ketik nama atau kode mata kuliah" value="${escapeHtml(query)}" autocomplete="off">
        </label>
        <div id="course-results">${list.list}</div>
      </section>`)}
  `;
}

function sectionFacts(section) {
  return `<dl class="section-facts">
    <div><dt>Jadwal</dt><dd>${schedule(section)}</dd></div>
    <div><dt>Sisa kuota</dt><dd>${section.seats} kursi</dd></div>
    <div><dt>Dosen</dt><dd>${section.lecturer}</dd></div>
  </dl>`;
}

function statusChips(section, check, isSelected) {
  const quotaChip = section.seats ? chip("Kuota tersedia", "good") : chip("Kuota penuh", "danger");
  const timeChip = section.start ? chip("Terjadwal") : chip("Waktu belum tersedia", "warning");
  const conflictChip = check.conflicts.length ? chip("Bentrok dengan draf", "danger") : "";
  const selectionChip = isSelected ? chip("Di dalam draf", "good") : "";
  return `<div class="chips">${quotaChip}${timeChip}${conflictChip}${selectionChip}</div>`;
}

function optionsScreen(course) {
  const options = course.sections.map((section) => {
    const check = inspectSchedule(course, section);
    const isSelected = draft.some((entry) => entry.code === course.code && entry.section === section.id);
    const impact = check.conflicts.length
      ? `<p class="impact impact-conflict">${icon("warning", 17)} <span>Bertumpang tindih dengan ${check.conflicts.join(", ")}.</span></p>`
      : check.adjacent.length
        ? `<p class="impact impact-positive">${icon("check", 17)} <span>Tidak bentrok. Jam bersebelahan dengan ${check.adjacent.join(", ")}.</span></p>`
        : section.start && draft.length
          ? `<p class="impact impact-positive">${icon("check", 17)} Tidak ada bentrok dengan draf.</p>` : "";
    return `<li class="paper class-card">
      <div class="class-title"><span class="class-letter" aria-hidden="true">${section.id}</span><h2>Kelas ${section.id}</h2></div>
      ${statusChips(section, check, isSelected)}
      ${sectionFacts(section)}
      ${impact}
      ${buttonLink(`Lihat detail kelas ${section.id}`, sectionHref(course, section), "secondary")}
    </li>`;
  }).join("");

  return `
    ${backLink("Penawaran mata kuliah", "#/penawaran")}
    ${pageTitle(course.name, "Bandingkan jadwal, kuota, dan dosen sebelum memilih kelas.",
      `<div class="screen-meta">${courseMark(course)}<span>${course.code} · ${course.credits} SKS</span></div>`)}
    <ul class="plain-list options-grid">${options}</ul>
  `;
}

function detailScreen(course, section) {
  const check = inspectSchedule(course, section);
  const previous = draft.find((entry) => entry.code === course.code);
  const isSelected = previous?.section === section.id;
  const isReplace = previous && !isSelected;
  const projectedCredits = totalIfAdded(course);
  const exceedsLimit = projectedCredits > creditLimit;
  const blocked = !section.seats || !section.start || check.conflicts.length > 0 || exceedsLimit;
  let availability = "";
  if (!section.seats) {
    availability += notice("Kuota penuh", "Tidak ada sisa kursi. Pilih kelas lain untuk menambahkan mata kuliah ini.", "danger");
  }
  if (!section.start) {
    availability += notice("Waktu belum tersedia", "Kelas baru bisa ditambahkan setelah jadwal tersedia untuk diperiksa.", "warning");
  }
  if (exceedsLimit) {
    availability += notice("Batas SKS simulasi terlampaui",
      `Pilihan ini membuat total menjadi ${projectedCredits} SKS. Batas simulasi adalah ${creditLimit} SKS. Hapus kelas lain dari draf untuk melanjutkan.`, "warning");
  }

  let scheduleCheck = "";
  if (check.conflicts.length) {
    scheduleCheck = notice("Bentrok dengan kelas dalam draf",
      `<ul>${check.conflicts.map((item) => `<li>${item}</li>`).join("")}</ul><p>Pilih kelas lain untuk menghindari tumpang tindih.</p>`, "danger");
  } else if (check.adjacent.length) {
    scheduleCheck = notice("Jam bersebelahan, tidak bentrok",
      `<p>${check.adjacent.join(", ")}. Satu kelas berakhir saat kelas lainnya dimulai.</p>`, "success");
  } else if (section.start && !isSelected) {
    scheduleCheck = notice("Tidak ada bentrok dengan draf",
      draft.length ? "Jadwal kelas ini tidak tumpang tindih dengan kelas lain dalam draf." : "Belum ada kelas lain di draf untuk dibandingkan.", "success");
  }

  const replacement = isReplace ? notice("Pilihan untuk mata kuliah ini akan diganti",
    `Draf berisi Kelas ${previous.section}. Menambahkan Kelas ${section.id} akan menggantinya. Jadwal diperiksa terhadap kelas lain dalam draf.`) : "";
  const addLabel = isReplace ? "Ganti kelas di draf" : "Tambah ke draf";
  const regularActions = isSelected ? buttonLink("Tinjau draf", "#/tinjau") :
    `<button class="button button-primary" type="button" data-action="add"${blocked || submitting ? " disabled" : ""}>
      ${addLabel}${blocked || submitting ? "" : icon("arrow", 17)}
    </button>${buttonLink("Lihat pilihan kelas lain", courseHref(course), "secondary", "")}`;
  const confirmation = confirmingClass && !blocked && !isSelected && !submitting ? `
    <section class="class-confirmation" aria-labelledby="confirm-class-title">
      <h2 id="confirm-class-title" tabindex="-1">Konfirmasi kelas pilihan</h2>
      <p>${isReplace
        ? `Ganti ${course.name} Kelas ${previous.section} dengan <strong>${course.name} Kelas ${section.id}</strong>?`
        : `Tambahkan <strong>${course.name} Kelas ${section.id}</strong> ke draf?`}</p>
      <div class="action-row">
        <button class="button button-primary" type="button" data-action="confirm-add">${isReplace ? "Ya, ganti kelas" : "Ya, tambahkan kelas"} ${icon("check", 17)}</button>
        <button class="button button-secondary" type="button" data-action="cancel-add">Batal</button>
      </div>
    </section>` : "";
  return `
    ${backLink("Semua pilihan kelas", courseHref(course))}
    ${pageTitle(`Kelas ${section.id} · ${course.name}`, "", `<div class="screen-meta">${courseMark(course)}<span>${course.code} · ${course.credits} SKS</span></div>`)}
    ${withSummary(`<article class="paper detail-card">
      <h2>Informasi kelas</h2>
      ${statusChips(section, check, isSelected)}
      ${sectionFacts(section)}
      <section class="detail-check" aria-labelledby="check-heading">
        <h2 id="check-heading">Pemeriksaan pilihan</h2>
        ${availability}${replacement}${scheduleCheck}
        ${isSelected ? notice(draftFeedback || "Kelas sudah di dalam draf", "Buka draf untuk memeriksa semua pilihan dan total SKS.", "success") : ""}
      </section>
      ${confirmation || `<div class="action-row">${regularActions}</div>`}
    </article>`)}
  `;
}

function totalCredits(entries) {
  return entries.reduce((total, entry) => total + findCourse(entry.code).credits, 0);
}

function selectionList(entries, removable = false) {
  return `<ul class="plain-list selection-list">${entries.map((entry) => {
    const course = findCourse(entry.code);
    const section = findSection(course, entry.section);
    return `<li class="selection-row">
      ${courseMark(course)}
      <div class="selection-info">
        <span class="code">${course.code} · Kelas ${section.id}</span>
        <h3>${course.name}</h3><p>${schedule(section)}</p>
      </div>
      <div class="selection-end"><strong>${course.credits} SKS</strong>
        ${removable ? `<button class="button button-remove" type="button" data-action="remove" data-code="${course.code}"
          aria-label="Hapus ${course.name} kelas ${section.id}"${submitting ? " disabled" : ""}>Hapus</button>` : ""}
      </div>
    </li>`;
  }).join("")}</ul>`;
}

function creditTotal(entries, isDraft = false) {
  return `<div class="credit-total"><span>${isDraft ? "Total · batas simulasi" : "Total SKS"}</span>
    <strong>${totalCredits(entries)}${isDraft ? ` / ${creditLimit}` : ""} SKS</strong></div>`;
}

function draftScreen() {
  const heading = pageTitle("Tinjau KRS", "Periksa kelas dan jumlah SKS sebelum menyimpan hasil simulasi.");
  const navigation = backLink("Penawaran mata kuliah", "#/penawaran");
  const feedback = draftFeedback ? notice("Kelas dihapus dari draf", draftFeedback, "success") : "";
  if (!draft.length) {
    return `${navigation}${heading}${feedback}${emptyState("Draf masih kosong",
      "Tambahkan kelas dari penawaran untuk membuat draf KRS.", buttonLink("Lihat penawaran", "#/penawaran"))}
      ${creditTotal(draft, true)}`;
  }
  return `${navigation}${heading}<article class="paper review-card">
    ${feedback}
    <div class="review-heading"><h2>Kelas dalam draf</h2>${chip(`${draft.length} mata kuliah`)}</div>
    ${selectionList(draft, true)}${creditTotal(draft, true)}
    ${resultError ? notice("Hasil simulasi gagal disimpan", "Draf masih tersedia. Coba konfirmasi lagi setelah penyimpanan peramban dapat digunakan.", "danger", true) : ""}
    <div class="action-row">
      <button class="button button-primary" type="button" data-action="save"${submitting ? ' disabled' : ""}>
        ${submitting ? "Menyimpan hasil…" : `Konfirmasi simulasi ${icon("arrow", 17)}`}
      </button>
      ${buttonLink("Tambah kelas lain", "#/penawaran", "secondary", "")}
    </div>
    ${submitting ? '<p class="action-note" role="status">Penyimpanan simulasi sedang diproses.</p>' : ""}
  </article>`;
}

function resultScreen() {
  if (!savedResult.length) {
    const problem = readErrors.has("result");
    return `${backLink("Penawaran mata kuliah", "#/penawaran")}${pageTitle("Hasil simulasi", "Hasil akan tampil setelah kamu mengonfirmasi pilihan di draf.")}
      ${emptyState(problem ? "Hasil tidak dapat dibuka" : "Belum ada hasil simulasi",
        problem ? "Penyimpanan peramban tidak dapat dibaca. Kamu dapat meninjau draf dan mencoba menyimpan hasil lagi." :
          "Tambahkan kelas, lalu tinjau draf untuk menyimpan hasil simulasi.", buttonLink("Tinjau draf", "#/tinjau"), "calendar")}`;
  }
  return `${backLink("Penawaran mata kuliah", "#/penawaran")}${pageTitle("Hasil simulasi", "Daftar kelas yang tersimpan di peramban ini.")}
    <article class="paper review-card">
      ${notice("Hasil simulasi tersimpan", "Pilihan kelas dan total SKS tersedia saat halaman ini dibuka kembali.", "success")}
      <div class="review-heading"><h2>Kelas tersimpan</h2>${chip(`${savedResult.length} mata kuliah`)}</div>
      ${selectionList(savedResult)}${creditTotal(savedResult)}
      <div class="action-row">
        <button class="button button-primary" type="button" data-action="start-new"${submitting ? " disabled" : ""}>Mulai pengisian baru ${icon("arrow", 17)}</button>
      </div>
      <p class="action-note">Tindakan ini mengosongkan draf. Hasil saat ini disimpan sampai hasil baru berhasil dikonfirmasi.</p>
    </article>`;
}

function renderStorageNotice() {
  let html = "";
  if (draftError) {
    html = notice("Perubahan draf belum tersimpan", "Perubahan berlaku selama halaman ini terbuka. Jika halaman dimuat ulang, draf dapat kembali ke versi sebelumnya.", "danger", true);
  } else if (readErrors.has("draft")) {
    html = notice("Draf tersimpan tidak dapat dibuka", "Kamu bisa memilih kelas lagi. Pilihan baru akan dicoba disimpan di peramban ini.", "warning", true);
  }
  if (readErrors.has("result") && route.screen !== "hasil") {
    html += notice("Hasil tersimpan tidak dapat dibuka", "Periksa penyimpanan peramban sebelum menyimpan hasil simulasi.", "warning", true);
  }
  if (resultError && route.screen !== "tinjau") {
    html += notice("Pengajuan terakhir gagal disimpan", "Tinjau draf untuk mencoba menyimpan kembali.", "danger", true);
  }
  storageNotice.innerHTML = html;
}

function render(focusHeading = false) {
  const { screen, course, section } = route;
  const screens = {
    penawaran: ["Penawaran mata kuliah", offerScreen],
    pilihan: ["Pilihan kelas", () => optionsScreen(course)],
    detail: ["Detail kelas", () => detailScreen(course, section)],
    tinjau: ["Tinjau KRS", draftScreen],
    hasil: ["Hasil simulasi", resultScreen],
  };
  const [title, screenHtml] = screens[screen];
  const active = ["pilihan", "detail"].includes(screen) ? "penawaran" : screen;
  document.title = `${title} | Ruang KRS`;
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === active) link.setAttribute("aria-current", active === screen ? "page" : "location");
    else link.removeAttribute("aria-current");
  }
  document.querySelector("#nav-credits").textContent = `${totalCredits(draft)} / ${creditLimit} SKS`;
  renderStorageNotice();
  app.innerHTML = screenHtml();
  if (focusHeading) {
    window.scrollTo(0, 0);
    app.querySelector("h1").focus({ preventScroll: true });
  }
}

function refreshListings() {
  const list = courseListings();
  document.querySelector("#course-results").innerHTML = list.list;
  document.querySelector("#course-count").textContent = `${list.count} mata kuliah`;
}

function updateDraft(entries) {
  draft = entries;
  draftError = !writeSelection("draft", draft);
  resultError = false;
}

function submitDraft() {
  if (!draft.length || submitting) return;
  const entries = draft.slice();
  submitting = true;
  resultError = false;
  announce("Menyimpan hasil simulasi.");
  render();

  window.setTimeout(() => {
    submitting = false;
    if (!writeSelection("result", entries)) {
      resultError = true;
      render();
      if (route.screen === "tinjau") app.querySelector('[data-action="save"]').focus();
      return;
    }
    savedResult = entries;
    announce("Hasil simulasi tersimpan.");
    if (route.screen === "tinjau") window.location.hash = "#/hasil";
    else render();
  }, 450);
}

app.addEventListener("input", (event) => {
  if (event.target.id !== "course-search") return;
  query = event.target.value;
  refreshListings();
});

app.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;

  switch (button.dataset.action) {
    case "clear-search": {
      const search = document.querySelector("#course-search");
      query = "";
      search.value = "";
      refreshListings();
      search.focus();
      break;
    }
    case "add": {
      confirmingClass = true;
      render();
      app.querySelector("#confirm-class-title").focus();
      break;
    }
    case "cancel-add":
      confirmingClass = false;
      render();
      app.querySelector('[data-action="add"]').focus();
      break;
    case "confirm-add": {
      const { course, section } = route;
      const check = inspectSchedule(course, section);
      if (!confirmingClass || submitting || !section.start || !section.seats ||
          check.conflicts.length || totalIfAdded(course) > creditLimit) return;
      const alreadySelected = draft.find((entry) => entry.code === course.code);
      if (alreadySelected?.section === section.id) return;
      const selection = { code: course.code, section: section.id };
      confirmingClass = false;
      updateDraft(alreadySelected
        ? draft.map((entry) => entry.code === course.code ? selection : entry)
        : [...draft, selection]);
      draftFeedback = alreadySelected ? "Kelas dalam draf berhasil diganti" : "Kelas ditambahkan ke draf";
      render();
      app.querySelector(".action-row a").focus();
      announce(`${course.name} kelas ${section.id} ${alreadySelected ? "menggantikan pilihan lama" : "ditambahkan ke draf"}. ${totalCredits(draft)} dari ${creditLimit} SKS.`);
      break;
    }
    case "remove": {
      if (submitting) return;
      const buttons = [...app.querySelectorAll('[data-action="remove"]')];
      const index = buttons.indexOf(button);
      updateDraft(draft.filter((entry) => entry.code !== button.dataset.code));
      draftFeedback = `${findCourse(button.dataset.code).name} dihapus. Draf berisi ${totalCredits(draft)} dari ${creditLimit} SKS.`;
      render();
      const remaining = app.querySelectorAll('[data-action="remove"]');
      const nextFocus = remaining[Math.min(index, remaining.length - 1)] || app.querySelector("h1");
      nextFocus.focus();
      announce(`${findCourse(button.dataset.code).name} dihapus dari draf. ${totalCredits(draft)} dari ${creditLimit} SKS.`);
      break;
    }
    case "save":
      submitDraft();
      break;
    case "start-new":
      if (submitting) return;
      updateDraft([]);
      query = "";
      window.location.hash = "#/penawaran";
      announce("Draf baru dibuka. Hasil sebelumnya masih tersimpan.");
      break;
  }
});

document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#konten").focus();
});

window.addEventListener("hashchange", () => {
  route = currentRoute();
  confirmingClass = false;
  draftFeedback = "";
  render(true);
});

render();
