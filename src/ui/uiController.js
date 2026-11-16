import { bg } from "../config/localeBg.js";
import { TOWERS, BALANCE, PAD_POSITIONS } from "../config/balance.js";
import { SOURCES, CHAPTERS } from "../config/chapters.js";
import { menuView, waveMark } from "./menuView.js";
import { journalView, chapterView } from "./bookView.js";
import { saveProgress } from "../storage/progress.js";

const actionButton = (action, text, classes = "button primary") =>
  `<button class="${classes}" data-action="${action}">${text}</button>`;
export class UIController {
  constructor(model, audio) {
    this.model = model;
    this.audio = audio;
    this.selectedPad = null;
    this.selectedType = null;
    this.notice = "";
    this.hoverPad = null;
    this.modal = null;
    this.pausedByVisibility = false;
    this.chapter = 1;
    this.lastPhase = "";
    this.lastPanel = "";
    this.lastHud = 0;
    this.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.root = document.querySelector("#app");
    this.root.innerHTML = `<header class="site-header"><button class="brand" data-action="home" aria-label="${bg.mainMenu}">${waveMark}<span>${bg.title}</span></button><nav aria-label="${bg.mainMenu}"><button class="text-button" data-action="journal">${bg.book}<span class="menu-progress">0 / 3</span></button><button class="text-button" data-action="credits">${bg.credits}</button><button class="sound-button" data-action="mute" aria-label="${bg.mute}"><span aria-hidden="true">♫</span><span class="sound-text">${bg.mute}</span></button></nav></header>
      ${menuView()}
      <main id="game-shell" class="game-shell inactive"><div class="game-stage"><div id="canvas-host"></div>
        <div id="hud" class="hud"><div class="health-group"><span class="hud-label">${bg.health}</span><div class="health-row"><span class="health-icon" aria-hidden="true">♡</span><strong id="health-value">10 / 10</strong><div class="health-track"><span id="health-fill"></span></div></div></div>
        <div class="wave-group"><span id="wave-count" class="hud-label"></span><strong id="wave-name"></strong></div><div class="currency-group"><span class="hud-label">${bg.currency}</span><strong><i aria-hidden="true">◈</i> <span id="credits-value">110</span></strong></div>
        <div class="hud-controls"><button class="small-button" data-action="pause">${bg.pause}</button><button class="small-button restart-button" data-action="restart">${bg.restart}</button></div></div>
        <div class="wave-intro"><span class="eyebrow" id="stage-status"></span><p id="stage-hint"></p></div>
        <div id="boss-hud" class="boss-hud" hidden><div><span id="boss-name"></span><span id="boss-hp"></span></div><div class="boss-track"><span id="boss-fill"></span></div><small id="boss-ability"></small></div>
        <div class="pad-controls">${PAD_POSITIONS.map((p, i) => `<button class="pad-hit" data-action="pad" data-pad="${i}" aria-label="${bg.pad(i)} — ${bg.emptyPad}" style="left:${p.x / 12.8}%;top:${p.y / 7.2}%"></button>`).join("")}</div>
        <div id="tutorial" class="tutorial" hidden><strong>${bg.tutorialTitle}</strong><ol>${bg.tutorial.map((t) => `<li>${t}</li>`).join("")}</ol>${actionButton("dismiss-tutorial", bg.tutorialDismiss, "text-button")}</div>
        <div id="ending-caption" class="ending-caption" hidden></div><button id="skip-ending" class="text-button skip-ending" data-action="skip" hidden>${bg.skip} →</button>
        <div class="shop" id="shop"><div class="shop-towers">${Object.entries(
          TOWERS,
        )
          .map(
            ([type, t]) =>
              `<button class="tower-card" data-action="tower" data-type="${type}" title="${bg.towers[type].description} ${bg.towers[type].stats}"><img src="./assets/art/${type}.svg" alt=""><span><small>${bg.towers[type].role}</small><strong>${bg.towers[type].name}</strong><em>${t.cost} <span>${bg.currency}</span></em></span></button>`,
          )
          .join(
            "",
          )}</div><div id="selection-panel" class="selection-panel"></div><button id="start-wave" class="button primary start-wave" data-action="start">${bg.startWave}<span>→</span></button></div>
      </div><div class="game-foot"><button class="text-button" data-action="journal">${bg.book} <span id="book-count">0 / 3</span></button><span>${bg.keyboardHint}</span></div></main>
      <dialog id="dialog" aria-labelledby="dialog-title"><div id="dialog-content"></div></dialog><div id="announcer" class="sr-only" role="status" aria-live="polite"></div>`;
    this.dialog = this.root.querySelector("#dialog");
    const dom = {
      menu: this.root.querySelector("#menu"),
      gameShell: this.root.querySelector("#game-shell"),
      header: this.root.querySelector(".site-header"),
      healthValue: this.root.querySelector("#health-value"),
      healthFill: this.root.querySelector("#health-fill"),
      credits: this.root.querySelector("#credits-value"),
      waveCount: this.root.querySelector("#wave-count"),
      waveName: this.root.querySelector("#wave-name"),
      stageStatus: this.root.querySelector("#stage-status"),
      stageHint: this.root.querySelector("#stage-hint"),
      waveIntro: this.root.querySelector(".wave-intro"),
      bookCount: this.root.querySelector("#book-count"),
      menuProgress: [...this.root.querySelectorAll(".menu-progress")],
      muteButtons: [...this.root.querySelectorAll('[data-action="mute"]')],
      tutorial: this.root.querySelector("#tutorial"),
      startWave: this.root.querySelector("#start-wave"),
      shop: this.root.querySelector("#shop"),
      hud: this.root.querySelector("#hud"),
      padHits: [...this.root.querySelectorAll(".pad-hit")],
      towerCards: [...this.root.querySelectorAll(".tower-card")],
      bossHud: this.root.querySelector("#boss-hud"),
      bossName: this.root.querySelector("#boss-name"),
      bossHp: this.root.querySelector("#boss-hp"),
      bossAbility: this.root.querySelector("#boss-ability"),
      bossFill: this.root.querySelector("#boss-fill"),
      endingCaption: this.root.querySelector("#ending-caption"),
      skipEnding: this.root.querySelector("#skip-ending"),
      selectionPanel: this.root.querySelector("#selection-panel"),
      announcer: this.root.querySelector("#announcer"),
    };
    this.dom = dom;
    this.endingKey = undefined;
    this.root.addEventListener("click", (e) => {
      const button = e.target.closest("[data-action]");
      if (!button || button.disabled) return;
      this.audio.enable();
      this.action(button.dataset.action, button.dataset);
    });
    this.root.addEventListener("pointerover", (e) => {
      const pad = e.target.closest("[data-pad]");
      if (pad) this.hoverPad = Number(pad.dataset.pad);
    });
    this.root.addEventListener("pointerout", (e) => {
      if (e.target.closest("[data-pad]")) this.hoverPad = null;
    });
    this.dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      this.escape();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !this.dialog.open) {
        e.preventDefault();
        this.escape();
      }
    });
    document.addEventListener("visibilitychange", () => {
      const m = this.model;
      if (document.hidden) {
        if (m.phase === "playing" && !m.paused) {
          m.paused = true;
          this.pausedByVisibility = true;
          this.refresh(true);
        }
      } else if (this.pausedByVisibility) {
        this.pausedByVisibility = false;
        m.paused = false;
        this.refresh(true);
      }
    });
    // Start the audio context on the very first interaction so cues are not lost.
    const wake = () => this.audio.enable();
    document.addEventListener("pointerdown", wake, { once: true, capture: true });
    document.addEventListener("keydown", wake, { once: true, capture: true });
    // Warm the chapter illustrations so opening the book never stutters.
    CHAPTERS.forEach((chapter) => {
      const image = new Image();
      image.src = chapter.illustration;
    });
    this.refresh(true);
  }
  ready() {
    this.loaded = true;
  }
  error() {
    this.root.querySelector("#announcer").textContent = bg.loadError;
  }
  onPad(pad) {
    if (!this.model.canBuild) return;
    this.selectedPad = pad;
    const tower = this.model.towers.find((t) => t.pad === pad);
    if (!tower && this.selectedType) {
      if (this.model.build(this.selectedType, pad)) this.notice = "";
      else if (this.model.credits < TOWERS[this.selectedType].cost) {
        this.notice = bg.noCredits;
        this.dom.announcer.textContent = bg.noCredits;
      }
    } else if (tower) this.notice = "";
    this.refresh(true);
  }
  handleEvent(event) {
    this.audio.play(event.type);
    if (event.type === "phase") {
      if (event.phase === "playing") this.audio.play("wave");
      else if (event.phase === "ending") this.audio.play("win");
    }
    if (event.type === "progress") saveProgress(this.model.progress);
    if (event.type === "reset") {
      this.selectedPad = null;
      this.selectedType = null;
      this.notice = "";
      this.endingKey = undefined;
      this.lastPanel = "";
    }
    if (event.type === "boss")
      this.dom.announcer.textContent =
        `${bg.bossArrival} ${bg.enemyNames[event.enemy.type]}. ${bg.bossAbilities[event.enemy.type]}`;
  }
  action(action, data = {}) {
    const m = this.model;
    if (!["tower", "pad"].includes(action)) this.notice = "";
    if (["tower", "pad"].includes(action) && m.canBuild) {
      this.tutorialVisible = false;
      this.tutorialSeen = true;
    }
    if (
      action === "play" ||
      action === "play-again" ||
      action === "confirm-restart"
    ) {
      this.closeModal();
      m.reset();
      this.tutorialVisible = !this.tutorialSeen;
      this.selectedPad = null;
      this.selectedType = null;
    } else if (action === "tower") {
      if (!m.canBuild || !TOWERS[data.type]) return;
      this.selectedType = data.type;
      if (m.credits < TOWERS[data.type].cost) {
        this.notice = bg.noCredits;
        this.dom.announcer.textContent = bg.noCredits;
      } else if (
        this.selectedPad !== null &&
        !m.towers.some((t) => t.pad === this.selectedPad)
      )
        m.build(data.type, this.selectedPad);
      else this.selectedPad = null;
    } else if (action === "pad") this.onPad(Number(data.pad));
    else if (action === "upgrade") {
      const tower = m.towers.find((t) => t.pad === this.selectedPad);
      if (tower) m.upgrade(this.selectedPad);
    } else if (action === "sell") {
      const tower = m.towers.find((t) => t.pad === this.selectedPad);
      if (tower) m.sell(this.selectedPad);
    } else if (action === "start") {
      this.tutorialVisible = false;
      this.tutorialSeen = true;
      m.startWave();
    } else if (action === "dismiss-tutorial") {
      this.tutorialVisible = false;
      this.tutorialSeen = true;
    } else if (action === "pause") {
      if (["prep", "playing"].includes(m.phase)) m.paused = true;
    } else if (action === "resume") {
      this.pausedByVisibility = false;
      m.paused = false;
    }
    else if (action === "mute") {
      m.progress.mute = !m.progress.mute;
      saveProgress(m.progress);
    } else if (action === "journal") this.openModal("journal");
    else if (action === "chapter") {
      if (m.progress.unlockedChapters.includes(Number(data.id))) {
        this.chapter = Number(data.id);
        this.openModal("chapter");
      }
    } else if (action === "credits") this.openModal("credits");
    else if (action === "close") this.closeModal();
    else if (action === "restart") this.openModal("restart");
    else if (action === "home") {
      if (["menu", "complete"].includes(m.phase)) {
        this.closeModal();
        m.reset("menu");
      } else this.openModal("home");
    } else if (action === "confirm-home") {
      this.closeModal();
      m.reset("menu");
    } else if (action === "retry") {
      this.closeModal();
      m.retry();
    } else if (action === "continue-story") {
      this.closeModal();
      m.continueStory();
    } else if (action === "skip") m.skipEnding();
    this.refresh(true);
  }
  escape() {
    if (this.modal) this.closeModal();
    else if (this.model.paused) {
      this.pausedByVisibility = false;
      this.model.paused = false;
    }
    else if (this.selectedPad !== null || this.selectedType) {
      this.selectedPad = null;
      this.selectedType = null;
      this.notice = "";
    } else if (["prep", "playing"].includes(this.model.phase))
      this.model.paused = true;
    this.refresh(true);
  }
  openModal(name) {
    if (["ending", "book"].includes(this.model.phase)) return;
    this.modal = name;
    this.model.overlayOpen = true;
  }
  closeModal() {
    this.modal = null;
    this.model.overlayOpen = false;
  }
  refresh(force = false) {
    const m = this.model;
    const d = this.dom;
    const phaseKey = `${m.phase}:${m.wave}:${m.paused}:${this.modal}:${this.chapter}`;
    if (phaseKey !== this.lastPhase) {
      this.lastPhase = phaseKey;
      this.renderModal();
      document.body.dataset.phase = m.phase;
      d.menu.hidden = m.phase !== "menu";
      d.gameShell.classList.toggle("inactive", m.phase === "menu");
      d.header.classList.toggle("in-game", m.phase !== "menu");
      d.announcer.textContent =
        m.phase === "prep" ? `${bg.wave(m.wave + 1)}. ${bg.prepare}.` : "";
      force = true;
    }
    if (!force && performance.now() - this.lastHud < 100) return;
    this.lastHud = performance.now();
    const set = (el, value) => {
      if (el.__tlc === value) return;
      el.__tlc = value;
      el.textContent = value;
    };
    set(d.healthValue, `${m.health} / ${BALANCE.health}`);
    d.healthFill.style.width = `${(m.health / BALANCE.health) * 100}%`;
    set(d.credits, m.credits);
    set(d.waveCount, bg.wave(m.wave + 1));
    set(d.waveName, bg.waveNames[m.wave]);
    set(d.stageStatus, m.phase === "prep" ? bg.prepare : bg.playing);
    set(
      d.stageHint,
      m.phase === "prep" && m.wave === 0 ? bg.buildHint : bg.waveHint,
    );
    d.waveIntro.hidden = !["prep", "playing"].includes(m.phase);
    set(d.bookCount, `${m.progress.unlockedChapters.length} / 3`);
    d.menuProgress.forEach((e) =>
      set(e, `${m.progress.unlockedChapters.length} / 3`),
    );
    d.muteButtons.forEach((e) => {
      const label = m.progress.mute ? bg.unmute : bg.mute;
      if (e.__mute !== label) {
        e.__mute = label;
        e.setAttribute("aria-label", label);
        e.querySelector(".sound-text").textContent = label;
        e.setAttribute("aria-pressed", String(m.progress.mute));
      }
    });
    d.tutorial.hidden =
      !this.tutorialVisible || m.phase !== "prep" || m.wave !== 0;
    d.startWave.hidden = m.phase !== "prep";
    d.shop.hidden = !["prep", "playing"].includes(m.phase);
    d.hud.hidden =
      ["ending", "complete"].includes(m.phase) ||
      (m.phase === "book" && m.wave === 2);
    d.padHits.forEach((e, i) => {
      e.disabled = !m.canBuild;
      const tower = m.towers.find((t) => t.pad === i);
      const label = `${bg.pad(i)} — ${tower ? bg.towers[tower.type].name : bg.emptyPad}`;
      if (e.__label !== label) {
        e.__label = label;
        e.setAttribute("aria-label", label);
      }
      const pressed = String(this.selectedPad === i);
      if (e.__pressed !== pressed) {
        e.__pressed = pressed;
        e.setAttribute("aria-pressed", pressed);
      }
    });
    d.towerCards.forEach((e) => {
      const def = TOWERS[e.dataset.type];
      e.disabled = !m.canBuild;
      e.classList.toggle("selected", this.selectedType === e.dataset.type);
      e.classList.toggle("unaffordable", m.credits < def.cost);
      const pressed = String(this.selectedType === e.dataset.type);
      if (e.__pressed !== pressed) {
        e.__pressed = pressed;
        e.setAttribute("aria-pressed", pressed);
      }
      const short = String(m.credits < def.cost);
      if (e.__short !== short) {
        e.__short = short;
        e.setAttribute("aria-disabled", short);
      }
    });
    const boss = m.enemies.find((e) => e.boss && !e.dead);
    d.bossHud.hidden = !boss || m.phase !== "playing";
    if (boss) {
      set(d.bossName, bg.enemyNames[boss.type]);
      set(d.bossHp, `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`);
      set(d.bossAbility, bg.bossAbilities[boss.type]);
      d.bossFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
    }
    const ending = m.phase === "ending";
    d.endingCaption.hidden = !ending;
    d.skipEnding.hidden = !ending;
    if (ending) this.renderEndingCaption(m.endingTime);
    // A stale "no credits" hint must clear as soon as the chosen type is affordable.
    if (
      this.notice === bg.noCredits &&
      this.selectedType &&
      m.credits >= TOWERS[this.selectedType].cost
    )
      this.notice = "";
    const tower = m.towers.find((t) => t.pad === this.selectedPad);
    const panelKey = `${this.selectedPad}:${this.selectedType}:${this.notice}:${tower?.type}:${tower?.level}:${m.credits}:${m.canBuild}:${tower?.disabledUntil > m.clock}`;
    if (panelKey !== this.lastPanel) {
      this.lastPanel = panelKey;
      this.renderSelection(tower);
    }
  }
  renderEndingCaption(t) {
    const caption = this.dom.endingCaption;
    if (this.endingKey !== "ending") {
      this.endingKey = "ending";
      caption.innerHTML = `<p class="end-cap cap-a">${bg.finalWave}</p><p class="end-cap cap-b">${bg.distantSurge}</p><div class="ending-lines">${bg.finalLines
        .map((line, i) => `<p class="line-${i}">${line}</p>`)
        .join("")}</div>`;
    }
    const toggle = (selector, show) =>
      caption.querySelector(selector)?.classList.toggle("on", show);
    toggle(".cap-a", t >= 2.6 && t < 6.8);
    toggle(".cap-b", t >= 7.4 && t < 12.4);
    const lines = Math.floor((t - 12.6) / 1.6) + 1;
    caption
      .querySelectorAll(".ending-lines p")
      .forEach((el, i) =>
        el.classList.toggle("on", t >= 12.6 && i < Math.min(bg.finalLines.length, lines)),
      );
  }
  renderSelection(tower) {
    const panel = this.dom.selectionPanel;
    if (tower) {
      const def = TOWERS[tower.type];
      panel.innerHTML = `<span class="hud-label">${bg.level(tower.level)}</span><strong>${bg.towers[tower.type].name}</strong><small>${tower.disabledUntil > this.model.clock ? bg.disabled : tower.level ? bg.towers[tower.type].upgrade : bg.towers[tower.type].stats}</small>${this.notice ? `<small class="notice">${this.notice}</small>` : ""}<div class="tower-actions"><button class="small-button" data-action="upgrade" ${tower.level || !this.model.canBuild || this.model.credits < def.upgradeCost ? "disabled" : ""}>${tower.level ? bg.upgraded : `${bg.upgrade} · ${def.upgradeCost}`}</button><button class="text-button" data-action="sell" ${!this.model.canBuild ? "disabled" : ""}>${bg.sell} · ${Math.floor(tower.invested * BALANCE.sellRatio)}</button></div>`;
    } else {
      const text = this.notice
        ? this.notice
        : this.selectedType
          ? bg.towers[this.selectedType].description
          : bg.selectHint;
      panel.innerHTML = `<span class="hud-label">${bg.build}</span><strong>${this.selectedPad !== null ? bg.emptyPad : bg.selectPad}</strong><small class="${this.notice ? "notice" : ""}">${text}</small>`;
    }
  }
  renderModal() {
    const m = this.model;
    let content = "";
    let paper = false;
    if (this.modal === "journal") {
      content = journalView(m.progress.unlockedChapters);
      paper = true;
    } else if (this.modal === "chapter") {
      content = chapterView(this.chapter);
      paper = true;
    } else if (this.modal === "credits") {
      paper = true;
      content = `<section class="credits-page"><p class="eyebrow">${bg.category}</p><h2 id="dialog-title">${bg.credits}</h2><p>${bg.creditsIntro}</p><div class="credits-grid"><div><h3>${bg.team}</h3>${bg.creators.map((n) => `<p>${n}</p>`).join("")}<h3>${bg.artCredit}</h3><p>${bg.artLicense}</p><h3>${bg.technology}</h3><p>${bg.technologies}</p></div><div><h3>${bg.sources}</h3>${Object.values(
        SOURCES,
      )
        .map(
          (s) =>
            `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label} →</a>`,
        )
        .join(
          "",
        )}</div></div>${actionButton("close", "← " + bg.back, "button ink")}</section>`;
    } else if (["restart", "home"].includes(this.modal)) {
      content = this.simpleDialog(
        bg.restartTitle,
        bg.restartBody,
        actionButton(
          this.modal === "home" ? "confirm-home" : "confirm-restart",
          this.modal === "home" ? bg.mainMenu : bg.restartRun,
        ) + actionButton("close", bg.cancel, "text-button"),
      );
    } else if (m.paused)
      content = this.simpleDialog(
        bg.pause,
        bg.pauseBody,
        actionButton("resume", bg.resume) +
          actionButton("restart", bg.restartRun, "text-button"),
      );
    else if (m.phase === "defeat")
      content = this.simpleDialog(
        m.failure === "boss" ? bg.bossLeak : bg.defeat,
        bg.defeatBody,
        actionButton("retry", bg.retry) +
          actionButton("confirm-restart", bg.restartRun, "text-button"),
      );
    else if (m.phase === "book") {
      content = chapterView(m.wave + 1, true);
      paper = true;
    } else if (m.phase === "complete") {
      content = `<section class="closing"><p class="eyebrow">${bg.didNotSurvive}</p><h2 id="dialog-title">${bg.nextTurtle}</h2><p>${bg.closingNote}</p><div class="closing-actions">${actionButton("journal", bg.readBook)}${actionButton("play-again", bg.playAgain, "button outline")}${actionButton("home", bg.mainMenu, "text-button")}</div></section>`;
    }
    if (content) {
      this.dialog.className = paper ? "paper-dialog" : "ocean-dialog";
      this.root.querySelector("#dialog-content").innerHTML = content;
      if (!this.dialog.open) this.dialog.showModal();
      this.dialog
        .querySelector("button:not(:disabled)")
        ?.focus({ preventScroll: true });
    } else if (this.dialog.open) this.dialog.close();
  }
  simpleDialog(title, body, buttons) {
    return `<section class="simple-dialog"><span class="message-wave">∿</span><h2 id="dialog-title">${title}</h2><p>${body}</p><div class="dialog-actions">${buttons}</div></section>`;
  }
}
