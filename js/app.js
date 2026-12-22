(function () {
  const view = document.getElementById("view");
  const tabs = document.getElementById("tabs");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  const categories = window.MUSEUM.categories;
  const minerals = window.MUSEUM.minerals;
  const byId = Object.fromEntries(minerals.map((item) => [item.id, item]));
  const byCat = Object.fromEntries(categories.map((cat) => [cat.id, cat]));
  const specimenPhotos = new Set(minerals.map((item) => item.id));


  function mineralsOf(catId) {
    return minerals.filter((item) => item.cat === catId);
  }

  function parseHash() {
    const raw = (location.hash || "#/").replace(/^#/, "");
    const parts = raw.split("/").filter(Boolean);
    if (parts[0] === "cat" && byCat[parts[1]]) {
      return { page: "cat", cat: parts[1], mineral: parts[2] || null };
    }
    if (parts[0] === "mineral" && byId[parts[1]]) {
      const mineral = byId[parts[1]];
      return { page: "cat", cat: mineral.cat, mineral: mineral.id };
    }
    if (parts[0] === "search") {
      return { page: "search", q: decodeURIComponent(parts.slice(1).join("/") || "") };
    }
    return { page: "home" };
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function renderTabs(state) {
    const items = [{ id: "home", label: "홈", href: "#/" }].concat(
      categories.map((cat) => ({ id: cat.id, label: cat.tab, href: "#/cat/" + cat.id }))
    );
    tabs.innerHTML = items.map((item) => {
      const active = item.id === "home" ? state.page === "home" : state.page === "cat" && state.cat === item.id;
      return `<button type="button" data-href="${item.href}" class="${active ? "active" : ""}" ${active ? 'aria-current="page"' : ""}>${item.label}</button>`;
    }).join("");
  }

  const galleryPhotos = Array.from({ length: 27 }, (_, index) => {
    return "assets/gallery/" + String(index + 1).padStart(2, "0") + ".jpg";
  });

  function galleryIcon(kind, label, mainHtml) {
    return `<button type="button" class="gallery-icon${kind === "process" ? " process-icon" : ""}" data-open-gallery="${kind}" aria-label="${label}">
      <span class="gi-side" aria-hidden="true"><span>분류</span><span>전체</span><span>전체</span></span>
      <span class="gi-main">${mainHtml}</span>
    </button>`;
  }

  const processPhotos = ["assets/reexhibit/01.jpg", "assets/reexhibit/02.jpg", "assets/reexhibit/03.jpg"];

  function renderHome() {
    const cards = categories.map((cat) => {
      const count = mineralsOf(cat.id).length;
      const button = `<button type="button" class="class-card" data-href="#/cat/${cat.id}" aria-label="${cat.id} 영역 전체, ${cat.title}, 표본 ${count}점"><img src="assets/cards/${cat.id}.png" alt="${cat.id}. ${cat.title}"></button>`;
      return cat.id === "M"
        ? `<div class="m-slot">${button}${galleryIcon("hall", "전시관의 사진", "전시관의<br>사진")}${galleryIcon("process", "광물 재전시 과정", "광물 재전시 과정")}</div>`
        : button;
    }).join("");
    const photos = galleryPhotos.map((src) => `<img src="${src}" alt="">`).join("");
    const strip = [`<img src="assets/gallery/welcome.jpg" alt="세종과학고 광물관에 오신 것을 환영합니다.">`]
      .concat(galleryPhotos.map((src, index) => `<img src="${src}" alt="전시관 사진 ${index + 1}">`))
      .join("");
    const processStrip = processPhotos.map((src, index) => `<img src="${src}" alt="광물 재전시 과정 ${index + 1}">`).join("");

    view.innerHTML = `
      <div class="case-bg" aria-hidden="true">${photos}</div>
      <section class="home-stage" aria-labelledby="homeTitle">
        <div class="hero-head">
          <div>
            <p class="kicker">MINERAL CLASSIFICATION LIST</p>
            <h1 id="homeTitle">광물 분류표</h1>
          </div>
          <p>A부터 M까지 각 분류 칸 전체를 누르면 해당 광물로 이동합니다.</p>
        </div>
        <div class="class-grid">${cards}</div>
      </section>
      <section class="intro" aria-label="광물관 소개">
        <p>지구의 지각은 암석으로 되어 있고, 암석은 광물로 이루어져 있습니다. 광물은 자연 상태에서 만들어진 고체 상태의 무기물입니다. 일정한 화학 조성과 규칙적인 결정 구조를 가지고 있으며, 현재까지 알려진 종류는 6,200여 종에 이릅니다.</p>
        <p>세종과학고의 광물관에는 99종의 광물을 성분과 생성 환경에 따라 분류하여 전시하였습니다. 성분에 따라 원소 광물, 산화 광물, 황화 광물, 탄산염 광물, 황산염 광물, 할로젠 광물, 규산염 광물 순으로 정리하였으며, 생성 환경을 이해할 수 있도록 페그마타이트 환경, 광역 변성 작용, 접촉 변성 작용, 풍화 환경, 열수 환경에서 만들어지는 광물을 함께 배치하였습니다. 규산염 광물은 지각 질량의 92% 이상을 차지하며, 광물의 종류와 성분은 지구의 역사를 해석하는 열쇠가 되고 있습니다.</p>
        <p>인류가 최초로 사용한 금속은 구리이며, 이후 제련을 통해 얻은 철, 납, 아연 등의 금속은 기계·자동차·선박·전선 제조에 폭넓게 쓰이고 있습니다. 또한 석영의 규소, 리튬 광물, 희토류 광물 등은 반도체 웨이퍼와 배터리 제조 등 첨단 산업의 핵심 자원으로 활용되고 있습니다.</p>
        <p>자연이 만든 아름다운 광물을 살펴보시기 바랍니다.</p>
      </section>
      <div class="panorama" data-panorama="hall" hidden>
        <div class="panorama-bar">
          <strong>전시관의 사진</strong>
          <button type="button" data-close-gallery>닫기</button>
        </div>
        <div class="panorama-viewport">
          <div class="panorama-track">${strip}${strip}</div>
        </div>
      </div>
      <div class="panorama" data-panorama="process" hidden>
        <div class="panorama-bar">
          <strong>광물 재전시 과정</strong>
          <button type="button" data-close-gallery>닫기</button>
        </div>
        <div class="panorama-viewport">
          <div class="panorama-track process-track">${processStrip}${processStrip}</div>
        </div>
      </div>
    `;
  }

  let galleryTimer = 0;

  function setGallery(open) {
    const panels = document.querySelectorAll(".panorama");
    if (!panels.length) return;
    window.clearTimeout(galleryTimer);
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panorama !== open;
      panel.classList.remove("is-playing");
      const track = panel.querySelector(".panorama-track");
      if (!track) return;
      track.style.animation = "none";
      void track.offsetWidth;
      track.style.animation = "";
    });
    document.body.classList.toggle("gallery-open", Boolean(open));
    if (!open) return;
    galleryTimer = window.setTimeout(() => {
      const panel = document.querySelector(`.panorama[data-panorama="${open}"]`);
      if (panel && !panel.hidden) panel.classList.add("is-playing");
    }, 1000);
  }

  function plateHtml(item) {
    if (specimenPhotos.has(item.id)) {
      return `<figure class="plate photo">
        <img src="assets/specimens/${item.id}.jpg" alt="${escapeHtml(item.name)} 표본">
        <figcaption>
          <span class="code">${item.id}</span>
          <strong>${escapeHtml(item.name)}</strong>
          <span class="mineral-color">${escapeHtml(item.colorName)}</span>
        </figcaption>
      </figure>`;
    }
    return `<div class="plate" style="${plateStyle(item)}">
      <span class="code">${item.id}</span>
      <div>
        <strong>${escapeHtml(item.name)}</strong>
        <em>${escapeHtml(item.en)}</em>
      </div>
      <span>${escapeHtml(item.colorName)}</span>
    </div>`;
  }

  function plateStyle(item) {
    const dark = isDark(item.color);
    return `background:
      radial-gradient(circle at 30% 20%, rgba(255,255,255,0.28), transparent 36%),
      linear-gradient(160deg, ${item.color}, #1c1915 140%);
      color:${dark ? "#fff" : "#1c1915"};`;
  }

  function isDark(hex) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 160;
  }

  function renderCategory(state) {
    const cat = byCat[state.cat];
    const list = mineralsOf(cat.id);
    const current = (state.mineral && byId[state.mineral] && byId[state.mineral].cat === cat.id)
      ? byId[state.mineral]
      : list[0];
    const index = list.findIndex((item) => item.id === current.id);
    const prev = list[index - 1];
    const next = list[index + 1];

    const tabsHtml = list.map((item) => {
      const active = item.id === current.id;
      const sub = item.group ? item.group : cat.title;
      return `<button type="button" role="tab" aria-selected="${active}" class="${active ? "active" : ""}" data-href="#/mineral/${item.id}"><small>${item.id} · ${sub}</small>${item.name}</button>`;
    }).join("");

    view.innerHTML = `
      <article class="panel">
        <p class="kicker">${cat.id} · ${cat.basis}</p>
        <h2>${cat.title}</h2>
        <p class="lead">${cat.en}</p>
        <div class="meta-row">
          <span class="chip">생성 환경 · ${cat.environment}</span>
          <span class="chip">전시 표본 ${list.length}점</span>
        </div>
        <p>${cat.summary}</p>
        ${cat.life ? `<p>${cat.life}</p>` : ""}
        <div class="mineral-tabs" role="tablist" aria-label="${cat.title} 광물 탭">${tabsHtml}</div>
        <section class="detail" aria-live="polite">
          ${plateHtml(current)}
          <div>
            <h3>${current.name}</h3>
            <p class="en-name">${current.en}</p>
            <dl class="facts">
              <div><dt>전시 번호</dt><dd>${current.id}</dd></div>
              <div><dt>화학식</dt><dd>${current.formula}</dd></div>
              <div><dt>분류</dt><dd>${cat.title}${current.group ? " · " + current.group : ""}</dd></div>
              <div><dt>생성 환경</dt><dd>${current.environment}</dd></div>
              <div><dt>결정계</dt><dd>${current.system}</dd></div>
              <div><dt>굳기</dt><dd>${current.hardness}</dd></div>
              <div><dt>광택</dt><dd>${current.luster}</dd></div>
              <div><dt>색</dt><dd>${current.colorName}</dd></div>
              <div><dt>결정 형태</dt><dd>${current.habit}</dd></div>
              <div><dt>원산지</dt><dd>${current.locality}</dd></div>
            </dl>
            <div class="essay">
              <h4>화학 성분과 특징</h4>
              <p>${current.chemistry}</p>
              <h4>생활과의 관계</h4>
              ${current.life.split(/\n\n+/).map((para) => `<p>${para}</p>`).join("")}
              ${mineHtml(current)}
              ${videoHtml(current)}
              ${mapHtml(current)}
            </div>
            <div class="pager">
              <button type="button" data-href="${prev ? "#/mineral/" + prev.id : ""}" ${prev ? "" : "disabled"}>이전 광물</button>
              <button type="button" data-href="${next ? "#/mineral/" + next.id : ""}" ${next ? "" : "disabled"}>다음 광물</button>
            </div>
          </div>
        </section>
      </article>
    `;
    document.title = `${current.name} · ${cat.title} · 세종과학고 광물관`;
    startMineScroll();
  }

  function startMineScroll() {
    const box = document.querySelector(".mine-scroll");
    if (!box) return;
    const img = box.querySelector("img");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = () => {
      if (img._mineAnim) img._mineAnim.cancel();
      const travel = Math.max(0, img.getBoundingClientRect().width - box.clientWidth);
      if (reduced || travel < 2) return;
      img._mineAnim = img.animate([
        { transform: "translateX(0)" },
        { transform: "translateX(0)", offset: 0.08 },
        { transform: `translateX(${-travel}px)`, offset: 0.92 },
        { transform: `translateX(${-travel}px)` }
      ], { duration: 64000, iterations: Infinity, easing: "linear" });
    };
    if (img.complete) run();
    else img.addEventListener("load", run, { once: true });
  }

  function renderSearch(state) {
    const q = (state.q || "").trim().toLowerCase();
    const hits = minerals.filter((item) => {
      const cat = byCat[item.cat];
      const blob = [item.id, item.name, item.en, item.formula, item.locality, item.group, cat.title, cat.tab].join(" ").toLowerCase();
      return q && blob.includes(q);
    });
    view.innerHTML = `
      <section class="panel">
        <p class="kicker">SEARCH</p>
        <h2>광물 찾기</h2>
        <p class="lead">${q ? `“${escapeHtml(state.q)}” 검색 결과 ${hits.length}점` : "광물 이름, 영어 이름, 전시 번호, 화학식을 입력해 주세요."}</p>
        <div class="results">
          ${hits.map((item) => `<button type="button" class="result" data-href="#/mineral/${item.id}"><strong>${item.name}</strong> · ${item.en}<br><small>${item.id} · ${byCat[item.cat].title} · ${item.formula}</small></button>`).join("") || (q ? "<p>해당하는 광물이 없습니다.</p>" : "")}
        </div>
      </section>
    `;
    document.title = "광물 찾기 · 세종과학고 광물관";
  }

  function videoHtml(item) {
    if (item.id !== "M_101") return "";
    return `<figure class="specimen-video">
      <video controls playsinline preload="metadata" src="assets/videos/moeraki-boulders.mp4">모에라키 해변의 결핵체 동영상</video>
    </figure>`;
  }

  function mapHtml(item) {
    if (item.id !== "M_102") return "";
    return `<figure class="specimen-map">
      <img src="assets/mines/M_102-map.jpg" alt="세종과학고등학교 주변의 편마암과 충적층">
    </figure>`;
  }

  function mineHtml(item) {
    if (item.id !== "A_001") return "";
    return `
      <h4>광산</h4>
      <figure class="mine-photo">
        <img src="assets/mines/A_001-gold.jpg" alt="광명동굴에서 산출된 금">
      </figure>
      <p>광명동굴은 1912년부터 약 60년 동안 금, 은, 동, 아연 등을 생산한 수도권 최대의 금속광산으로, 전성기 시절에는 1일 최대 250톤을 생산하고 500여 명 이상의 근로자가 근무하기도 했습니다. 채굴은 정과 망치, 착암기로 구멍을 뚫어 다이너마이트를 넣고 폭파시켜 광석을 캐내는 방식으로 이루어졌습니다. 시기별 채굴 및 생산 현황을 살펴보면, 1912년부터 1954년까지는 최소 수백 kg의 황금이 채굴되었으며, 1950년 기준으로는 매장량이 총 1만 9,000톤으로 추정되어 매월 100톤의 금, 은, 동, 아연을 생산했습니다. 이후 1964년에는 채광 규모가 3만 5,530톤에 달했고, 1968년 무렵에는 하루 250톤의 원광석을 채굴했습니다. 특히 1955년부터 폐광된 1972년까지 광명동굴에서 생산된 주요 광물의 총량은 금 52kg, 은 6,070kg, 동 1,247톤, 그리고 아연 3,637톤입니다.</p>
      <div class="mine-scroll">
        <img src="assets/mines/A_001-production.webp" alt="광명동굴 시기별 채굴 및 생산 현황">
      </div>
    `;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  let scrollToPhotoOnRender = false;

  function scrollMineralPhotoIntoView() {
    const plate = view.querySelector(".detail .plate");
    if (!plate) {
      window.scrollTo(0, 0);
      return;
    }
    const header = document.querySelector(".site-header");
    const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
    const top = plate.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "smooth" });
  }

  function render() {
    const state = parseHash();
    const keepPhotoInView = scrollToPhotoOnRender;
    scrollToPhotoOnRender = false;
    renderTabs(state);
    document.body.classList.toggle("home-view", state.page === "home");
    if (state.page === "home") {
      document.title = "세종과학고 광물관";
      renderHome();
    } else if (state.page === "search") {
      renderSearch(state);
    } else {
      renderCategory(state);
    }
    if (keepPhotoInView) {
      scrollMineralPhotoIntoView();
      const photo = view.querySelector(".plate img");
      if (photo && !photo.complete) {
        photo.addEventListener("load", scrollMineralPhotoIntoView, { once: true });
      }
      return;
    }
    window.scrollTo(0, 0);
  }

  document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-open-gallery]");
    if (opener) {
      setGallery(opener.getAttribute("data-open-gallery"));
      return;
    }
    if (event.target.closest("[data-close-gallery]")) {
      setGallery(false);
      return;
    }
    const target = event.target.closest("[data-href]");
    if (!target) return;
    const href = target.getAttribute("data-href");
    if (!href) return;
    event.preventDefault();
    setGallery(false);
    scrollToPhotoOnRender = Boolean(target.closest(".pager") || target.closest(".mineral-tabs"));
    go(href);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setGallery(false);
  });

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = searchInput.value.trim();
    go("#/search/" + encodeURIComponent(q));
  });

  window.addEventListener("hashchange", render);
  render();
})();
