
(function () {
  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };

  var $$ = function (s, r) {
    return Array.prototype.slice.call(
      (r || document).querySelectorAll(s)
    );
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    var u = String(url || "").trim();

    if (!u || u === "#") return "";

    if (/^(https?:\/\/|mailto:|tel:|\/|\.{1,2}\/|[a-zA-Z0-9_-]+\/|[a-zA-Z0-9_-]+\.html)/i.test(u)) {
      return u;
    }

    return "";
  }

  var DATA = window.PROJECTS_DATA || {};
  var pageType = document.body.dataset.projectType || "";
  var is3DPage = pageType === "3d";

  /* =====================================================
     HUB PAGE
  ===================================================== */

  if (pageType === "hub") {
    var qs = new URLSearchParams(location.search);
    var t = qs.get("type");

    var mapRedirect = {
      graphic: "graphic-design.html",
      "3d": "3d-model.html",
      web: "web-development.html"
    };

    if (t && mapRedirect[t]) {
      location.replace(mapRedirect[t]);
      return;
    }

    var hubGrid = $("#hubGrid");

    if (hubGrid) {
      var order = [
        { key: "graphic", accent: "amber", tag: "01 / VISUAL" },
        { key: "3d", accent: "navy", tag: "02 / BLENDER" },
        { key: "web", accent: "sky", tag: "03 / CODE" }
      ];

      order.forEach(function (entry) {
        var cfg = DATA[entry.key];

        if (!cfg) return;

        var total = 0;

        (cfg.clients || []).forEach(function (client) {
          if (entry.key === "3d") {
            total += 1;
          } else {
            total += (client.items || []).length;
          }
        });

        var a = document.createElement("a");

        a.className = "hub-card theme-" + entry.accent;
        a.href = cfg.pageFile;

        a.innerHTML =
          "<span class='hub-tag'>" +
          esc(entry.tag) +
          " · " +
          total +
          " Karya</span>" +
          "<h2>" + esc(cfg.pageTitle) + "</h2>" +
          "<p>" + esc(cfg.subtitle) + "</p>" +
          "<span class='hub-cta'>Buka Galeri ↗</span>";

        hubGrid.appendChild(a);
      });
    }

    return;
  }

  /* =====================================================
     CATEGORY PAGE
  ===================================================== */

  var cfg = DATA[pageType] || DATA.graphic;

  if (!cfg) return;

  var filtersEl = $("#filters");
  var clientsEl = $("#clients");

  var eyebrowEl = $("#pageEyebrow");
  var titleEl = $("#pageTitle");
  var descEl = $("#pageDescription");

  if (eyebrowEl) {
    eyebrowEl.textContent = cfg.eyebrow || "";
  }

  if (titleEl) {
    titleEl.innerHTML = esc(cfg.pageTitle || "") + "<span>.</span>";
  }

  if (descEl) {
    descEl.textContent = cfg.subtitle || "";
  }

  if (!clientsEl || !filtersEl) return;

  var allEntries = [];
  var itemLookup = {};

  /* =====================================================
     WORK CARD
  ===================================================== */

  function buildCard(client, item, clientIndex) {
    var element = document.createElement(
      is3DPage ? "article" : "button"
    );

    if (!is3DPage) {
      element.type = "button";
    }

    element.className =
      "work-card" +
      (item.wide ? " is-wide" : "");

    element.dataset.cat = String(item.cat || "");
    element.dataset.itemId = item.id || "";

    if (!is3DPage) {
      element.setAttribute(
        "aria-label",
        "Lihat detail " + item.title
      );
    }

    var media = "";

    if (item.video) {
      element.classList.add("has-img");

      media =
        "<video src='" +
        esc(item.video) +
        "' autoplay muted loop playsinline></video>";

    } else if (item.img) {
      element.classList.add("has-img");

      media =
        "<img src='" +
        esc(item.img) +
        "' alt='" +
        esc(item.title) +
        "' loading='lazy'>";
    }

    /* ---------- 3D CARD ---------- */

    if (is3DPage) {
      if (media) {
        element.innerHTML =
          media +
          "<span class='wc-hover'>" +
          "<strong>" +
          esc(item.title) +
          "</strong>" +
          "<small>" +
          esc(item.year || "") +
          "</small>" +
          "</span>";
      } else {
        element.innerHTML =
          "<span class='wc-bot'>" +
          "<strong>" +
          esc(item.title) +
          "</strong>" +
          "</span>";
      }

      // 3D: tidak ada klik, modal, atau halaman detail.
    }

    /* ---------- GRAPHIC / WEB CARD ---------- */

    else {
      if (media) {
        element.innerHTML =
          media +
          "<span class='wc-hover'>" +
          "<strong>" +
          esc(item.title) +
          "</strong>" +
          "<em>Lihat Detail ↗</em>" +
          "</span>";

      } else {
        element.style.background =
          item.bg || "linear-gradient(150deg,#1f45ff,#0b1a6e)";

        if (item.dark) {
          element.classList.add("is-dark");
        }

        element.innerHTML =
          "<span class='wc-top'>" +
          "<span>" + esc(item.badge || item.cat) + "</span>" +
          "<span>" + esc(item.year || "") + "</span>" +
          "</span>" +
          "<span class='wc-bot'>" +
          "<strong>" + esc(item.title) + "</strong>" +
          "<small>" + esc(item.cat) + " · Klik detail ↗</small>" +
          "</span>";
      }

      element.addEventListener("click", function () {
        (window.goPage||function(u){location.href=u;})("project-detail.html?id=" +
          encodeURIComponent(item.id));
      });
    }

    allEntries.push({
      client: client,
      item: item,
      el: element
    });

    if (item.id) {
      itemLookup[item.id] = {
        client: client,
        item: item,
        clientIndex: clientIndex
      };
    }

    return element;
  }

  /* =====================================================
     3D GALLERY
     FORMAT: clients = daftar gambar langsung
  ===================================================== */

  function render3DGallery() {
    var section = document.createElement("section");

    section.className =
      "client-showcase theme-navy layout-grid st";

    var grid = document.createElement("div");

    grid.className =
      "pgrid " + (cfg.gridClass || "grid-3d");

    (cfg.clients || []).forEach(function (item, index) {
      grid.appendChild(buildCard(null, item, index));
    });

    section.appendChild(grid);
    clientsEl.appendChild(section);
  }

  /* =====================================================
     GRAPHIC / WEB GALLERY
     FORMAT: clients -> items
  ===================================================== */

  function buildCoverCard(client) {
    var first = client.items && client.items[0];

    var coverImg =
      client.coverImg || (first && first.img) || "";

    var coverVideo =
      (!client.coverImg && first && first.video) || "";

    var element = document.createElement("button");

    element.type = "button";

    element.className =
      "showcase-cover" +
      (coverImg || coverVideo ? " has-media" : "");

    element.setAttribute(
      "aria-label",
      "Lihat sorotan " + client.name
    );

    if (coverVideo) {
      element.innerHTML =
        "<video src='" +
        esc(coverVideo) +
        "' autoplay muted loop playsinline></video>" +
        "<span class='cover-pill'>Sorotan ↗</span>";

    } else if (coverImg) {
      element.innerHTML =
        "<img src='" +
        esc(coverImg) +
        "' alt='" +
        esc(client.name) +
        "' loading='lazy'>" +
        "<span class='cover-pill'>Sorotan ↗</span>";

    } else {
      var names = (client.items || [])
        .slice(0, 3)
        .map(function (it) {
          return "<li>" + esc(it.title) + "</li>";
        })
        .join("");

      element.innerHTML =
        "<span class='cover-kicker'>" +
        esc((client.items || []).length) +
        " KARYA PILIHAN</span>" +
        "<ul>" + names + "</ul>" +
        "<span class='cover-cta'>Klik karya untuk detail ↗</span>";
    }

    if (first) {
      element.addEventListener("click", function () {
        (window.goPage||function(u){location.href=u;})("project-detail.html?id=" +
          encodeURIComponent(first.id));
      });
    }

    return element;
  }

  function renderClassicGallery() {
    (cfg.clients || []).forEach(function (client, ci) {
      var sec = document.createElement("article");

      sec.className =
        "client-showcase theme-" +
        (client.theme || "navy") +
        " layout-" +
        (client.layout || "split") +
        " st";

      var head = document.createElement("div");
      head.className = "cs-head";

      var copy = document.createElement("div");
      copy.className = "cs-copy";

      copy.innerHTML =
        "<p class='cs-index'>KOLEKSI / 0" +
        (ci + 1) +
        "</p>" +
        "<h2>" + esc(client.name) + "</h2>" +
        "<p class='cs-desc'>" + esc(client.tagline) + "</p>";

      if (client.layout === "reverse") {
        head.appendChild(buildCoverCard(client));
        head.appendChild(copy);
      } else {
        head.appendChild(copy);
        head.appendChild(buildCoverCard(client));
      }

      var grid = document.createElement("div");

      grid.className =
        "pgrid " + (cfg.gridClass || "grid-graphic");

      (client.items || []).forEach(function (item) {
        grid.appendChild(buildCard(client, item, ci));
      });

      sec.appendChild(head);
      sec.appendChild(grid);

      clientsEl.appendChild(sec);
    });
  }

  /* =====================================================
     RENDER PAGE
  ===================================================== */

  if (is3DPage) {
    render3DGallery();
  } else {
    renderClassicGallery();
  }

  /* =====================================================
     FILTER PILLS
  ===================================================== */

  var currentFilter = "all";

  var filterList = is3DPage
    ? (cfg.filters || [])
    : (cfg.filters || []).map(function (cat) {
        return {
          label: cat,
          value: cat
        };
      });

  if (is3DPage) {
    filterList = [
      { label: "All", value: "all" }
    ].concat(filterList.filter(function (filter) {
      return filter.value !== "all";
    }));
  } else {
    filterList.unshift({
      label: "Semua",
      value: "Semua"
    });
  }

  function applyFilter(value) {
    currentFilter = value;

    $$(".fl", filtersEl).forEach(function (button) {
      button.classList.toggle(
        "on",
        button.dataset.filter === value
      );
    });

    $$(".work-card", clientsEl).forEach(function (card) {
      var show =
        value === "all" ||
        value === "Semua" ||
        card.dataset.cat === value;

      card.classList.toggle("hide", !show);
    });

    $$(".client-showcase", clientsEl).forEach(function (sec) {
      var visibleCount = $$(".work-card", sec).filter(function (card) {
        return !card.classList.contains("hide");
      }).length;

      sec.classList.toggle("is-empty", visibleCount === 0);
    });
  }

  filterList.forEach(function (filter) {
    var button = document.createElement("button");

    button.type = "button";
    button.className =
      "fl" + (filter.value === (is3DPage ? "all" : "Semua") ? " on" : "");

    button.dataset.filter = filter.value;
    button.textContent = filter.label;

    button.addEventListener("click", function () {
      applyFilter(filter.value);
    });

    filtersEl.appendChild(button);
  });

  /* =====================================================
     MODAL: GRAPHIC / WEB ONLY
  ===================================================== */

  if (!is3DPage) {
    var modal = $("#projectModal");
    var modalMedia = $("#modalMedia");
    var modalThumbs = $("#modalThumbs");
    var modalEyebrow = $("#modalEyebrow");
    var modalTitle = $("#modalTitle");
    var modalDesc = $("#modalDesc");
    var modalSpecs = $("#modalSpecs");
    var modalTools = $("#modalTools");
    var modalSections = $("#modalSections");
    var modalLinks = $("#modalLinks");
    var modalCounter = $("#modalCounter");

    var btnClose = $("#modalClose");
    var btnPrev = $("#modalPrev");
    var btnNext = $("#modalNext");

    var activeId = null;
    var lastFocused = null;

    function getVisibleIds() {
      return allEntries
        .filter(function (entry) {
          return !entry.el.classList.contains("hide");
        })
        .map(function (entry) {
          return entry.item.id;
        });
    }

    function renderStage(item, src, isVideo) {
      if (!modalMedia) return;

      if (isVideo) {
        modalMedia.innerHTML =
          "<video src='" +
          esc(src) +
          "' controls autoplay muted loop playsinline></video>";

      } else if (src) {
        modalMedia.innerHTML =
          "<img src='" +
          esc(src) +
          "' alt='" +
          esc(item.title) +
          "'>";

      } else {
        modalMedia.innerHTML =
          "<div class='modal-placeholder'>" +
          "<strong>" + esc(item.title) + "</strong>" +
          "</div>";
      }
    }

    function openModal(id, skipUrlUpdate) {
      var entry = itemLookup[id];

      if (!entry || !modal) return;

      if (!activeId) {
        lastFocused = document.activeElement;
      }

      activeId = id;

      var client = entry.client;
      var item = entry.item;

      var mediaList = [];

      if (item.video) {
        mediaList.push({
          src: item.video,
          isVideo: true
        });
      }

      if (item.img) {
        mediaList.push({
          src: item.img,
          isVideo: false
        });
      }

      (item.gallery || []).forEach(function (g) {
        if (!g) return;

        var isVid = /\.(mp4|webm|ogg)$/i.test(g);

        if (!mediaList.some(function (m) {
          return m.src === g;
        })) {
          mediaList.push({
            src: g,
            isVideo: isVid
          });
        }
      });

      if (mediaList.length) {
        renderStage(item, mediaList[0].src, mediaList[0].isVideo);
      } else {
        renderStage(item, "", false);
      }

      if (modalThumbs) {
        modalThumbs.innerHTML = "";

        if (mediaList.length > 1) {
          modalThumbs.hidden = false;

          mediaList.forEach(function (m, idx) {
            var tb = document.createElement("button");

            tb.type = "button";
            tb.className =
              "m-thumb" + (idx === 0 ? " on" : "");

            tb.innerHTML = m.isVideo
              ? "<span>▶ Video</span>"
              : "<img src='" +
                esc(m.src) +
                "' alt='Slide " +
                (idx + 1) +
                "'>";

            tb.addEventListener("click", function () {
              renderStage(item, m.src, m.isVideo);

              $$(".m-thumb", modalThumbs).forEach(function (x) {
                x.classList.toggle("on", x === tb);
              });
            });

            modalThumbs.appendChild(tb);
          });

        } else {
          modalThumbs.hidden = true;
        }
      }

      if (modalEyebrow) {
        modalEyebrow.textContent =
          [client.name, item.cat, item.year]
            .filter(Boolean)
            .join(" · ");
      }

      if (modalTitle) modalTitle.textContent = item.title;
      if (modalDesc) modalDesc.textContent = item.desc || "";

      if (modalSpecs) {
        var specs = (item.specs || []).filter(Boolean);

        modalSpecs.innerHTML = specs.map(function (s) {
          return "<li>" + esc(s) + "</li>";
        }).join("");

        modalSpecs.hidden = specs.length === 0;
      }

      if (modalTools) {
        var tools = (item.tools || []).filter(Boolean);

        modalTools.innerHTML = tools.map(function (t) {
          return "<span>" + esc(t) + "</span>";
        }).join("");

        modalTools.hidden = tools.length === 0;
      }

      if (modalSections) {
        var sections = item.sections || [];

        modalSections.innerHTML = sections.map(function (section) {
          var imgs = (section.images || []).map(function (entry) {
            return (
              "<figure class='case-shot'>" +
              "<div class='case-shot-media'>" +
              "<img src='" +
              esc(entry.src) +
              "' alt='" +
              esc(entry.label || section.title) +
              "' loading='lazy'>" +
              "</div>" +
              "<figcaption>" +
              esc(entry.label || "") +
              "</figcaption>" +
              "</figure>"
            );
          }).join("");

          return (
            "<section class='case-role'>" +
            "<p class='case-role-kicker'>" +
            esc(section.eyebrow || "PROJECT SECTION") +
            "</p>" +
            "<h3>" + esc(section.title || "") + "</h3>" +
            "<p class='case-role-desc'>" +
            esc(section.description || "") +
            "</p>" +
            "<div class='case-shot-grid'>" +
            imgs +
            "</div>" +
            "</section>"
          );
        }).join("");

        modalSections.hidden = sections.length === 0;
      }

      if (modalLinks) {
        var validLinks = (item.links || []).filter(function (lk) {
          return lk && safeUrl(lk.url);
        });

        modalLinks.innerHTML = validLinks.map(function (lk) {
          var u = safeUrl(lk.url);

          var ext = /^https?:\/\//i.test(u)
            ? " target='_blank' rel='noopener noreferrer'"
            : "";

          return (
            "<a class='btn" +
            (lk.primary ? "" : " ghost") +
            "' href='" +
            esc(u) +
            "'" +
            ext +
            ">" +
            esc(lk.label || "Buka Link") +
            " ↗</a>"
          );
        }).join("");

        modalLinks.hidden = validLinks.length === 0;
      }

      var vis = getVisibleIds();
      var pos = vis.indexOf(id);

      if (modalCounter) {
        if (pos !== -1 && vis.length > 1) {
          modalCounter.textContent =
            ("0" + (pos + 1)).slice(-2) +
            " / " +
            ("0" + vis.length).slice(-2) +
            " · Gunakan ← → atau Esc";

          if (btnPrev) btnPrev.hidden = false;
          if (btnNext) btnNext.hidden = false;

        } else {
          modalCounter.textContent = "Tekan Esc untuk tutup";

          if (btnPrev) btnPrev.hidden = true;
          if (btnNext) btnNext.hidden = true;
        }
      }

      modal.hidden = false;

      requestAnimationFrame(function () {
        modal.classList.add("open");
      });

      document.body.classList.add("modal-open");

      if (!skipUrlUpdate && history.replaceState) {
        var uObj = new URL(location.href);

        uObj.searchParams.set("item", id);

        history.replaceState(
          null,
          "",
          uObj.pathname + uObj.search
        );
      }

      if (btnClose) {
        btnClose.focus({ preventScroll: true });
      }
    }

    function closeModal() {
      if (!modal || !activeId) return;

      modal.classList.remove("open");
      document.body.classList.remove("modal-open");

      activeId = null;

      setTimeout(function () {
        if (!activeId) {
          modal.hidden = true;

          if (modalMedia) {
            modalMedia.innerHTML = "";
          }
        }
      }, 200);

      if (history.replaceState) {
        var uObj = new URL(location.href);

        uObj.searchParams.delete("item");

        history.replaceState(
          null,
          "",
          uObj.pathname + uObj.search
        );
      }

      if (lastFocused && lastFocused.focus) {
        lastFocused.focus({ preventScroll: true });
      }
    }

    function stepModal(delta) {
      if (!activeId) return;

      var vis = getVisibleIds();

      if (vis.length < 2) return;

      var idx = vis.indexOf(activeId);

      if (idx === -1) return;

      var nextId = vis[
        (idx + delta + vis.length) % vis.length
      ];

      openModal(nextId);
    }

    if (modal) {
      if (btnClose) {
        btnClose.addEventListener("click", closeModal);
      }

      if (btnPrev) {
        btnPrev.addEventListener("click", function () {
          stepModal(-1);
        });
      }

      if (btnNext) {
        btnNext.addEventListener("click", function () {
          stepModal(1);
        });
      }

      modal.addEventListener("click", function (e) {
        if (e.target.hasAttribute("data-close-modal")) {
          closeModal();
        }
      });

      document.addEventListener("keydown", function (e) {
        if (!activeId) return;

        if (e.key === "Escape") {
          closeModal();
        } else if (e.key === "ArrowLeft") {
          stepModal(-1);
        } else if (e.key === "ArrowRight") {
          stepModal(1);
        }
      });
    }

    var initItem =
      new URLSearchParams(location.search).get("item");

    if (initItem && itemLookup[initItem]) {
      setTimeout(function () {
        openModal(initItem, true);
      }, 100);
    }
  }

  /* =====================================================
     SCROLL REVEAL
  ===================================================== */

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.06
    });

    $$(".client-showcase").forEach(function (el) {
      io.observe(el);
    });

  } else {
    $$(".client-showcase").forEach(function (el) {
      el.classList.add("in");
    });
  }

})();
