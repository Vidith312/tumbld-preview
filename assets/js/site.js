/* ============================================================
   Tumbl'd preview — interactions
   ============================================================ */

const PRODUCTS = {
  peace: {
    name: "Peace",
    vibe: "Sunlit calm",
    images: [
      "assets/img/peace-studio.webp",
      "assets/img/tumbld-peace.jpg",
      "assets/img/hero-peace.jpg",
    ],
    reads: "reads \u201cpeace\u201d",
    copy:
      "Cobalt blooms for the days the group chat gets loud. A hand-drawn peace sign, a little flower power, zero drama \u2014 printed on 40oz of stainless steel.",
    chips: ["Cobalt blue", "Floral", "Soft matte"],
  },
  protected: {
    name: "Protected",
    vibe: "Nazar-proof",
    images: [
      "assets/img/protected-studio.webp",
      "assets/img/tumbld-protected.jpg",
      "assets/img/evileye.jpg",
    ],
    reads: "reads \u201cprotected\u201d",
    copy:
      "The evil eye, on duty. A cobalt nazar with Santorini blues \u2014 good energy for every meeting, metro ride and Monday morning.",
    chips: ["Cobalt", "Evil eye", "Santorini"],
  },
  pookie: {
    name: "POO\u0915\u0940",
    vibe: "Main character",
    images: [
      "assets/img/pookie-studio.webp",
      "assets/img/tumbld-pookie.jpg",
      "assets/img/hero-pookie.jpg",
    ],
    reads: "reads \u201cPOO\u0915\u0940\u201d",
    copy:
      "Bows, cherries and gingham, in the pinkest pink we could print. Main character energy, on your desk by 9am.",
    chips: ["Blush pink", "Gingham", "Bows"],
  },
};

const $ = (sel, scope = document) => scope.querySelector(sel);
const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];

const body = document.body;
const wishKey = "tumbld-preview-wishlist";
let wishlist = new Set();
let currentProduct = "peace";

try {
  const saved = JSON.parse(localStorage.getItem(wishKey) || "[]");
  wishlist = new Set(Array.isArray(saved) ? saved : []);
} catch {
  wishlist = new Set();
}

/* ---------------------------------------------- scrim */
const scrim = document.createElement("div");
scrim.className = "scrim";
scrim.setAttribute("data-scrim", "");
document.body.append(scrim);

let lastFocus = null;

function openLayer(el) {
  lastFocus = document.activeElement;
  el.classList.add("is-open");
  el.setAttribute("aria-hidden", "false");
  scrim.classList.add("is-on");
  body.classList.add("is-locked");
  const target = el.querySelector("input, button, a");
  if (target && el.matches(".modal, .overlay")) {
    window.setTimeout(() => target.focus({ preventScroll: true }), 60);
  }
}

function closeLayer(el) {
  el.classList.remove("is-open");
  el.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".is-open:not(.scrim)")) {
    scrim.classList.remove("is-on");
    body.classList.remove("is-locked");
  }
  if (lastFocus) lastFocus.focus({ preventScroll: true });
  lastFocus = null;
}

function closeAll() {
  $$(".is-open", document).forEach((el) => {
    if (el === scrim) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
  });
  scrim.classList.remove("is-on");
  body.classList.remove("is-locked");
  const profileBtn = $("[data-profile-open]");
  if (profileBtn) profileBtn.setAttribute("aria-expanded", "false");
}

/* ---------------------------------------------- toast */
const toastEl = $("[data-toast]");
let toastTimer;

function toast(message, icon = "i-sparkle") {
  if (!toastEl) return;
  toastEl.innerHTML = `<svg class="i i--sm"><use href="#${icon}"/></svg><span>${message}</span>`;
  toastEl.classList.add("is-on");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-on"), 4200);
}

/* ---------------------------------------------- announcement rotator */
const announceItems = $$(".announce__item");
if (announceItems.length > 1) {
  let index = 0;
  window.setInterval(() => {
    announceItems[index].classList.remove("is-on");
    index = (index + 1) % announceItems.length;
    announceItems[index].classList.add("is-on");
  }, 4800);
}

/* ---------------------------------------------- sticky header */
const header = $(".header");
const onScroll = () => header && header.classList.toggle("is-stuck", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------------------------------------------- wishlist */
function syncWishlist() {
  try {
    localStorage.setItem(wishKey, JSON.stringify([...wishlist]));
  } catch {
    /* storage unavailable */
  }

  $$("[data-wish]").forEach((button) => {
    const on = wishlist.has(button.dataset.wish);
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", `${on ? "Remove" : "Save"} ${PRODUCTS[button.dataset.wish].name} ${on ? "from" : "to"} your wishlist`);
  });

  const count = wishlist.size;
  $$("[data-wish-count]").forEach((el) => (el.textContent = String(count)));
  const wishButton = $("[data-wish-modal]");
  if (wishButton) wishButton.setAttribute("aria-pressed", String(wishlist.has(currentProduct)));
}

function toggleWish(id) {
  if (!PRODUCTS[id]) return;
  if (wishlist.has(id)) {
    wishlist.delete(id);
    toast(`${PRODUCTS[id].name} removed from your wishlist`, "i-heart");
  } else {
    wishlist.add(id);
    toast(`${PRODUCTS[id].name} saved to your wishlist`, "i-heart");
  }
  syncWishlist();
}

$$("[data-wish]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleWish(button.dataset.wish);
  });
});

/* ---------------------------------------------- search */
const searchPanel = $("[data-search-panel]");
const searchInput = $("#search-input");
const searchResults = $("[data-search-results]");

function openSearch() {
  if (!searchPanel) return;
  openLayer(searchPanel);
  window.setTimeout(() => searchInput && searchInput.focus({ preventScroll: true }), 80);
}

$$("[data-search-open]").forEach((button) => button.addEventListener("click", openSearch));

if (searchInput && searchResults) {
  const rows = [...searchResults.children];
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    let shown = 0;
    rows.forEach((row) => {
      const matches = !query || row.textContent.toLowerCase().includes(query);
      row.hidden = !matches;
      if (matches) shown += 1;
    });
    const empty = $(".search__empty", searchResults.parentNode);
    if (empty) empty.hidden = shown > 0;
    if (!shown && !empty) {
      const note = document.createElement("p");
      note.className = "search__empty";
      note.textContent = `No matches for \u201c${searchInput.value.trim()}\u201d yet. Try \u201cpeace\u201d or \u201cshipping\u201d.`;
      searchResults.after(note);
    }
  });
}

/* ---------------------------------------------- mobile menu */
$$("[data-menu-open]").forEach((button) =>
  button.addEventListener("click", () => openLayer($("[data-menu]"))),
);

$$("[data-menu] a").forEach((link) => link.addEventListener("click", () => closeAll()));

/* ---------------------------------------------- profile */
const profilePanel = $("[data-profile]");
$$("[data-profile-open]").forEach((button) => {
  button.setAttribute("aria-expanded", "false");
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const willOpen = !profilePanel.classList.contains("is-open");
    $$(".popover.is-open").forEach((el) => el.classList.remove("is-open"));
    if (willOpen) {
      profilePanel.classList.add("is-open");
      profilePanel.setAttribute("aria-hidden", "false");
      button.setAttribute("aria-expanded", "true");
    } else {
      profilePanel.classList.remove("is-open");
      profilePanel.setAttribute("aria-hidden", "true");
      button.setAttribute("aria-expanded", "false");
    }
  });
});

$$("[data-account-action]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    closeAll();
    toast(`Accounts open with the first drop \u2014 ${link.dataset.accountAction.toLowerCase()} coming soon.`, "i-user");
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-profile]") && !event.target.closest("[data-profile-open]")) {
    const panel = $("[data-profile].is-open");
    if (panel) {
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      $$("[data-profile-open]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
  }
});

/* ---------------------------------------------- cart */
$$("[data-cart-open]").forEach((button) =>
  button.addEventListener("click", () => openLayer($("[data-cart]"))),
);

/* ---------------------------------------------- product modal */
const modal = $("[data-modal]");
const modalWish = $("[data-wish-modal]");
const galleryEl = $("[data-gallery]");
const galleryTrack = $("[data-gallery-track]");
const galleryDots = $("[data-gallery-dots]");
const galleryCount = $("[data-gallery-count]");
let galleryImages = [];
let galleryIndex = 0;
let modalOpener = null;

function updateGallery() {
  if (!galleryTrack) return;
  galleryTrack.style.transform = `translateX(${-galleryIndex * 100}%)`;
  $$(".gallery__slide", galleryTrack).forEach((slide, i) =>
    slide.setAttribute("aria-hidden", String(i !== galleryIndex)),
  );
  if (galleryDots) {
    $$(".gallery__dot", galleryDots).forEach((dot, i) =>
      dot.classList.toggle("is-on", i === galleryIndex),
    );
  }
  if (galleryCount) galleryCount.textContent = `${galleryIndex + 1} / ${galleryImages.length}`;
}

function galleryGo(delta) {
  if (galleryImages.length < 2) return;
  galleryIndex = (galleryIndex + delta + galleryImages.length) % galleryImages.length;
  updateGallery();
}

function renderGallery(images, name) {
  if (!galleryTrack) return;
  galleryImages = images;
  galleryIndex = 0;
  galleryTrack.innerHTML = images
    .map(
      (src, i) =>
        `<figure class="gallery__slide" aria-hidden="${i === 0 ? "false" : "true"}"><img src="${src}" alt="${name} tumbler photo ${i + 1}" draggable="false"${i ? ' loading="lazy"' : ""} /></figure>`,
    )
    .join("");

  if (galleryDots) {
    galleryDots.innerHTML =
      images.length > 1
        ? images
            .map(
              (_, i) =>
                `<button class="gallery__dot${i === 0 ? " is-on" : ""}" type="button" data-gallery-dot="${i}" aria-label="Show photo ${i + 1}"></button>`,
            )
            .join("")
        : "";
    galleryDots.hidden = images.length < 2;
  }

  $$(".gallery__nav").forEach((button) => {
    button.hidden = images.length < 2;
  });
  if (galleryCount) galleryCount.hidden = images.length < 2;
  updateGallery();
}

if (galleryDots) {
  galleryDots.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-gallery-dot]");
    if (!dot) return;
    galleryIndex = Number(dot.dataset.galleryDot);
    updateGallery();
  });
}

$$("[data-gallery-prev]").forEach((button) =>
  button.addEventListener("click", () => galleryGo(-1)),
);
$$("[data-gallery-next]").forEach((button) =>
  button.addEventListener("click", () => galleryGo(1)),
);

/* pointer / touch swipe */
let dragStartX = null;
let dragDelta = 0;

if (galleryEl && galleryTrack) {
  galleryEl.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || galleryImages.length < 2) return;
    dragStartX = event.clientX;
    dragDelta = 0;
    galleryEl.classList.add("is-dragging");
    galleryTrack.classList.add("is-dragging");
    galleryEl.setPointerCapture(event.pointerId);
  });

  galleryEl.addEventListener("pointermove", (event) => {
    if (dragStartX === null) return;
    dragDelta = event.clientX - dragStartX;
    galleryTrack.style.transform = `translateX(calc(${-galleryIndex * 100}% + ${dragDelta}px))`;
  });

  const endDrag = () => {
    if (dragStartX === null) return;
    galleryEl.classList.remove("is-dragging");
    galleryTrack.classList.remove("is-dragging");
    dragStartX = null;
    if (Math.abs(dragDelta) > 36) galleryGo(dragDelta < 0 ? 1 : -1);
    else updateGallery();
    dragDelta = 0;
  };

  galleryEl.addEventListener("pointerup", endDrag);
  galleryEl.addEventListener("pointercancel", endDrag);
}

function openProduct(id) {
  const product = PRODUCTS[id];
  if (!product || !modal) return;
  currentProduct = id;
  modalOpener = document.activeElement;

  $("[data-modal-title]").textContent = product.name;
  $("[data-modal-vibe]").textContent = `Vibe \u00b7 ${product.vibe}`;
  $("[data-modal-copy]").textContent = product.copy;
  $("[data-modal-reads]").textContent = product.reads;
  renderGallery(product.images, product.name);

  $("[data-modal-chips]").innerHTML = product.chips
    .map((chip) => `<li>${chip}</li>`)
    .join("");

  $("[data-wish-modal]").setAttribute("aria-pressed", String(wishlist.has(id)));
  $("[data-notify-modal]").dataset.notify = product.name;

  openLayer(modal);
}

$$("[data-quick]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openProduct(button.dataset.quick);
  });
});

$$("[data-quick-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    closeAll();
    window.setTimeout(() => openProduct(link.dataset.quickLink), 40);
  });
});

if (modalWish) {
  modalWish.addEventListener("click", () => {
    toggleWish(currentProduct);
    modalWish.setAttribute("aria-pressed", String(wishlist.has(currentProduct)));
  });
}

$$("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    const layer = button.closest(".modal, .drawer, .overlay");
    if (layer) closeLayer(layer);
    else closeAll();
  });
});

/* ---------------------------------------------- notify me */
function notify(name) {
  toast(`You're on the list for ${name}. We'll ping you the moment it drops.`, "i-check");
  closeAll();
}

$$("[data-notify]").forEach((button) => {
  button.addEventListener("click", () => notify(button.dataset.notify));
});

const notifyModal = $("[data-notify-modal]");
if (notifyModal) {
  notifyModal.addEventListener("click", () => notify(notifyModal.dataset.notify || PRODUCTS[currentProduct].name));
}

/* ---------------------------------------------- newsletter */
const signup = $("[data-signup]");
if (signup) {
  signup.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("input", signup);
    const value = input ? input.value.trim() : "";
    if (!value) return;
    signup.reset();
    toast("You're in. Watch your inbox for first sip.", "i-mail");
  });
}

/* ---------------------------------------------- dismiss */
scrim.addEventListener("click", closeAll);

document.addEventListener("keydown", (event) => {
  if (modal && modal.classList.contains("is-open")) {
    if (event.key === "ArrowRight") {
      galleryGo(1);
      return;
    }
    if (event.key === "ArrowLeft") {
      galleryGo(-1);
      return;
    }
  }

  if (event.key === "Escape") {
    const open = document.querySelector(".is-open");
    if (open) {
      if (open.matches(".popover")) {
        open.classList.remove("is-open");
        open.setAttribute("aria-hidden", "true");
        $$("[data-profile-open]").forEach((b) => b.setAttribute("aria-expanded", "false"));
      } else {
        closeAll();
      }
    }
  }
});

if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeLayer(modal);
  });
}

/* ---------------------------------------------- reveal on scroll */
const revealTargets = $$(
  ".section-head, .card, .mood, .story__art, .story__copy, .insta__head, .insta__grid, .help__faq, .help__card, .signup__inner",
);

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  revealTargets.forEach((el) => el.setAttribute("data-reveal", ""));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  revealTargets.forEach((el) => observer.observe(el));
}

/* ---------------------------------------------- init */
syncWishlist();

/* hide the cart badge while the bag is empty */
$$(".iconbtn__badge").forEach((badge) => {
  badge.hidden = badge.textContent.trim() === "0";
});
