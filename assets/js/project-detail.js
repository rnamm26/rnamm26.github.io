(function () {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const data = window.PROJECTS_DATA || {};
  let project = null;
  let category = "";
  let collection = null;

  Object.keys(data).some((key) => {
    const cfg = data[key];
    return (cfg.clients || []).some((client) => {
      const found = (client.items || []).find((item) => item.id === id);
      if (found) { project = found; category = cfg.pageTitle || key; collection = client; return true; }
      return false;
    });
  });

  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeLink = (url) => /^(https?:\/\/|mailto:)/i.test(String(url || "").trim()) ? String(url).trim() : "";

  if (!project) {
    document.title = "Proyek tidak ditemukan — Raihan AM.";
    $(".detail-main").innerHTML = '<section class="detail-not-found"><p class="detail-kicker">404 / PROYEK TIDAK DITEMUKAN</p><h1>Proyek tidak ditemukan.</h1><p>Proyek yang kamu cari belum tersedia atau link-nya tidak valid.</p><a class="btn" href="projects.html">Kembali ke Proyek ↗</a></section>';
    return;
  }

  document.title = project.title + " — Raihan AM.";
  $("#detailKicker").textContent = (project.badge || category) + " / STUDI KASUS";
  $("#detailTitle").textContent = project.title;
  $("#detailDescription").textContent = project.desc || "Proyek pilihan Raihan Am.";
  $("#detailMeta").innerHTML = [category, project.cat, project.client, project.year].filter(Boolean).map((x) => '<span>' + esc(x) + '</span>').join("");
  $("#detailOverview").textContent = project.overview || project.desc || "";
  const cover = $("#detailCover");
  if (project.img) { cover.src = project.img; cover.alt = project.title + " sampul"; }
  else { cover.parentElement.classList.add("no-cover"); cover.remove(); }

  const specs = project.specs || [];
  $("#detailSpecs").innerHTML = specs.map((x) => '<li>' + esc(x) + '</li>').join("");
  $("#detailTools").innerHTML = (project.tools || []).map((x) => '<span>' + esc(x) + '</span>').join("");

  const actions = (project.links || []).filter((link) => link && safeLink(link.url));
  $("#detailActions").innerHTML = actions.map((link) => '<a class="btn ' + (link.primary ? '' : 'ghost') + '" href="' + esc(safeLink(link.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(link.label || "Buka proyek") + ' ↗</a>').join("");

  const gallery = [];
  if (project.img) gallery.push({src:project.img,label:"Sampul proyek"});
  (project.gallery || []).forEach((src) => { if (src && !gallery.some((x) => x.src === src)) gallery.push({src,label:"Pratinjau proyek"}); });
  $("#detailGallery").innerHTML = gallery.length ? gallery.map((item, index) => '<figure class="detail-shot"><a href="' + esc(item.src) + '" target="_blank" rel="noopener"><img src="' + esc(item.src) + '" alt="' + esc(project.title) + ' pratinjau ' + (index + 1) + '" loading="lazy" onerror="this.closest(&quot;figure&quot;).classList.add(&quot;missing&quot;);this.remove();"></a><figcaption>' + esc(item.label) + ' / ' + String(index + 1).padStart(2,"0") + '</figcaption></figure>').join("") : '<p class="detail-empty">Gambar proyek akan segera ditambahkan.</p>';

  if (project.demo) {
    const demo = document.createElement("section");
    demo.className = "detail-gallery-section";
    demo.innerHTML = '<div class="detail-section-heading"><div><p class="detail-kicker">VIDEO DEMO</p><h2>Lihat cara kerjanya</h2></div></div>' +
      '<video src="' + esc(project.demo) + '" poster="' + esc(project.img || "") + '" controls playsinline preload="metadata" style="display:block;width:100%;height:auto;border-radius:18px"></video>';
    $("#gallerySection").before(demo);
  }

  const roles = project.sections || [];
  if (roles.length) {
    $("#gallerySection").hidden = true;
    const rolesEl = $("#detailRoles");
    rolesEl.hidden = false;
    rolesEl.innerHTML = '<div class="detail-section-heading"><div><p class="detail-kicker">' + esc(project.sectionsKicker || "BAGIAN PROYEK") + '</p><h2>' + esc(project.sectionsTitle || "Tampilan Proyek") + '</h2></div><p>' + esc(project.sectionsNote || "") + '</p></div>' + roles.map((role) => {
      const images = (role.images || []).map((image, index) => '<figure class="detail-shot"><a href="' + esc(image.src) + '" target="_blank" rel="noopener"><img src="' + esc(image.src) + '" alt="' + esc(image.label || role.title) + '" loading="lazy" onerror="this.closest(&quot;figure&quot;).classList.add(&quot;missing&quot;);this.remove();"></a><figcaption>' + esc(image.label || "Tampilan") + ' / ' + String(index + 1).padStart(2,"0") + '</figcaption></figure>').join("");
      return '<article class="role-block"><div class="role-intro"><p class="detail-kicker">' + esc(role.eyebrow || "ROLE") + '</p><h3>' + esc(role.title || "Interface") + '</h3><p>' + esc(role.description || "") + '</p></div><div class="detail-gallery role-gallery">' + (images || '<p class="detail-empty">Tampilan akan segera ditambahkan.</p>') + '</div></article>';
    }).join("");
  }
})();