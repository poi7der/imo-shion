(function () {
  "use strict";

  var gallery = window.GALLERY || { links: {}, characters: [] };
  var app = document.getElementById("app");

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // 外部リンク（URLが設定されているものだけ表示）
  function renderLinks() {
    var nav = document.getElementById("site-links");
    var links = gallery.links || {};
    var defs = [
      { key: "poipiku", label: "成人向けはこちら" },
      { key: "x", label: "X" }
    ];
    defs.forEach(function (def) {
      var url = links[def.key];
      if (!url) return;
      var a = el("a", null, def.label);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      nav.appendChild(a);
    });
  }

  function coverOf(character) {
    if (character.cover) return character.cover;
    if (character.photos && character.photos.length) return character.photos[0].src;
    return null;
  }

  function renderHome() {
    document.title = "春紫苑";
    app.innerHTML = "";
    app.appendChild(el("h2", "section-heading", "キャラクター"));

    var characters = gallery.characters || [];
    if (!characters.length) {
      var empty = el("div", "empty-state");
      empty.appendChild(el("p", "ornament", "❦"));
      empty.appendChild(el("p", null, "写真は準備中です"));
      app.appendChild(empty);
      return;
    }

    var grid = el("div", "character-grid");
    characters.forEach(function (character) {
      var card = el("a", "character-card");
      card.href = "#/character/" + encodeURIComponent(character.id);

      var cover = el("div", "character-cover");
      var src = coverOf(character);
      if (src) {
        var img = el("img");
        img.src = src;
        img.alt = character.name;
        img.loading = "lazy";
        cover.appendChild(img);
      } else {
        cover.appendChild(el("span", "character-initial", (character.name || "？").charAt(0)));
      }
      card.appendChild(cover);
      card.appendChild(el("p", "character-name", character.name));
      var count = character.photos ? character.photos.length : 0;
      card.appendChild(el("p", "character-count", count + " 枚"));
      grid.appendChild(card);
    });
    app.appendChild(grid);
  }

  function renderCharacter(id) {
    var character = (gallery.characters || []).filter(function (c) {
      return c.id === id;
    })[0];

    app.innerHTML = "";
    if (!character) {
      renderHome();
      return;
    }
    document.title = character.name + " — 春紫苑";

    var back = el("a", "back-link", "‹ キャラクター一覧へ");
    back.href = "#/";
    app.appendChild(back);
    app.appendChild(el("h2", "character-title", character.name));

    var photos = character.photos || [];
    if (!photos.length) {
      var empty = el("div", "empty-state");
      empty.appendChild(el("p", "ornament", "❦"));
      empty.appendChild(el("p", null, "写真は準備中です"));
      app.appendChild(empty);
      return;
    }

    var grid = el("div", "photo-grid");
    photos.forEach(function (photo, index) {
      var item = el("figure", "photo-item");
      var img = el("img");
      img.src = photo.src;
      img.alt = character.name;
      img.loading = "lazy";
      item.appendChild(img);
      item.addEventListener("click", function () {
        openLightbox(character, index);
      });
      grid.appendChild(item);
    });
    app.appendChild(grid);
  }

  function route() {
    var hash = location.hash || "#/";
    var match = hash.match(/^#\/character\/(.+)$/);
    if (match) {
      renderCharacter(decodeURIComponent(match[1]));
    } else {
      renderHome();
    }
    window.scrollTo(0, 0);
  }

  // ---------- ライトボックス ----------
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbCounter = document.getElementById("lb-counter");
  var promptBox = document.getElementById("prompt-box");
  var promptText = document.getElementById("prompt-text");
  var promptCopy = document.getElementById("prompt-copy");
  var currentCharacter = null;
  var currentIndex = 0;

  function showPhoto() {
    var photos = currentCharacter.photos;
    var photo = photos[currentIndex];
    lbImg.src = photo.src;
    lbImg.alt = currentCharacter.name;
    lbCounter.textContent = (currentIndex + 1) + " / " + photos.length;
    promptBox.open = false;
    if (photo.prompt) {
      promptBox.hidden = false;
      promptText.textContent = photo.prompt;
      promptCopy.textContent = "コピー";
    } else {
      promptBox.hidden = true;
      promptText.textContent = "";
    }
    document.getElementById("lb-prev").style.visibility = photos.length > 1 ? "visible" : "hidden";
    document.getElementById("lb-next").style.visibility = photos.length > 1 ? "visible" : "hidden";
  }

  function openLightbox(character, index) {
    currentCharacter = character;
    currentIndex = index;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    showPhoto();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lbImg.removeAttribute("src");
  }

  function move(delta) {
    var len = currentCharacter.photos.length;
    currentIndex = (currentIndex + delta + len) % len;
    showPhoto();
  }

  document.getElementById("lb-close").addEventListener("click", closeLightbox);
  document.getElementById("lb-prev").addEventListener("click", function () { move(-1); });
  document.getElementById("lb-next").addEventListener("click", function () { move(1); });
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });

  promptCopy.addEventListener("click", function () {
    var text = promptText.textContent;
    function done() {
      promptCopy.textContent = "コピーしました";
      setTimeout(function () { promptCopy.textContent = "コピー"; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  });

  var reloadBtn = document.getElementById("reload-btn");
  if (reloadBtn) {
    reloadBtn.addEventListener("click", function () {
      location.href = location.pathname + "?v=" + Date.now() + location.hash;
    });
  }

  renderLinks();
  window.addEventListener("hashchange", route);
  route();
})();
