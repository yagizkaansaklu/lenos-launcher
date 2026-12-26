// Lenos Launcher Promotional Website Interactive Controller

const DEFAULT_GITHUB_REPO = "yagizkaansaklu/lenos-launcher";

function resolveGitHubRepo() {
  const host = window.location.hostname || "";
  if (host.endsWith(".github.io")) {
    const owner = host.replace(".github.io", "");
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    const repo = pathParts[0] || "lenos-launcher";
    return `${owner}/${repo}`;
  }
  return DEFAULT_GITHUB_REPO;
}

function detectVisitorPlatform() {
  const ua = (navigator.userAgent || "").toLowerCase();
  const platform = (navigator.platform || "").toLowerCase();
  if (ua.includes("mac") || platform.includes("mac")) {
    return "mac";
  }
  if ((ua.includes("linux") || platform.includes("linux")) && !ua.includes("android")) {
    return "linux";
  }
  return "win";
}

const PRIMARY_LABELS = {
  win: "Windows İçin İndir",
  mac: "macOS İçin İndir",
  linux: "Linux İçin İndir",
};

const AUTO_TARGET_MAP = {
  win: "win",
  mac: "mac_arm64",
  linux: "linux_appimage",
};

const GALLERY_SCREENS = [
  {
    key: "home",
    title: "Ana Sayfa — Merkezi Kontrol Ekranı",
    desc: "Seçili profilini değiştir, tek tıkla OYNA butonuna bas, son oynanan profillerini gör ve önerilen Modrinth paketlerini keşfet.",
    src: "assets/screenshots/home.png",
  },
  {
    key: "modlar",
    title: "Modlar — Anlık Arama & Sonsuz Kaydırma",
    desc: "Enter'a basmadan yazarken anında ara, aşağı kaydırdıkça tüm Modrinth kataloğunu kesintisiz yükle, zorunlu bağımlılıkları otomatik indir.",
    src: "assets/screenshots/modlar.png",
  },
  {
    key: "library",
    title: "Kütüphanem — Tamamen İzole Profiller",
    desc: "Vanilla, Fabric, Forge, NeoForge ve Quilt kurulumlarını birbirini etkilemeyen bağımsız profiller olarak yönet, kopyala ve özelleştir.",
    src: "assets/screenshots/library.png",
  },
  {
    key: "installed",
    title: "İndirilmiş Modlar — Şalter Kontrolü & Toplu Güncelleme",
    desc: "Yüklü modları modern şalter ile tek tıkla aç/kapat, bağımlılık sayılarını gör ve tek butonla toplu güncelle.",
    src: "assets/screenshots/installed_mods.png",
  },
  {
    key: "create",
    title: "Sürüm Oluştur — Tüm Yükleyiciler Tek Ekranda",
    desc: "Vanilla, Fabric, Forge, NeoForge, OptiFine veya Quilt seçerek saniyeler içinde yeni profil oluştur; RAM ve Java ayarlarını profil bazlı özelleştir.",
    src: "assets/screenshots/create_profile.png",
  },
  {
    key: "accounts",
    title: "Hesaplar — Sade & Hızlı Hesap Geçişi",
    desc: "Üstten tek tıkla yeni oyuncu ekle, skin kafalarıyla hesaplarını gör ve satıra tıklayarak anında geçiş yap.",
    src: "assets/screenshots/accounts.png",
  },
  {
    key: "settings",
    title: "Ayarlar — Otomatik Java, RAM & Discord RPC",
    desc: "Sistem RAM'ine göre güvenli bellek ayarla, tek tıkla Eclipse Temurin Java 8/17/21 indir, Discord Rich Presence ve sistem tepsisini yönet.",
    src: "assets/screenshots/settings.png",
  },
  {
    key: "splash",
    title: "Açılış Ekranı — Hızlı & Modern Başlangıç",
    desc: "Sade Obsidian & Royal Gold açılış ekranı başlangıçta güncellemeleri, Java çalışma zamanlarını ve profillerini saniyeler içinde hazırlar.",
    src: "assets/screenshots/splash.png",
  },
];

let cachedAssetMap = null;
let assetsFetchPromise = null;

function mapReleaseAssets(assets) {
  const usable = (Array.isArray(assets) ? assets : []).filter(
    (a) =>
      a &&
      typeof a.name === "string" &&
      a.browser_download_url &&
      !a.name.toLowerCase().endsWith(".sha256")
  );

  const findBy = (pred) => {
    const match = usable.find((a) => pred(a.name.toLowerCase()));
    return match ? match.browser_download_url : null;
  };

  const win = findBy((n) => n.endsWith(".exe"));
  const macArm64 =
    findBy((n) => n.endsWith(".dmg") && (n.includes("arm64") || n.includes("aarch64"))) ||
    findBy((n) => n.endsWith(".dmg"));
  const macX64 =
    findBy((n) => n.endsWith(".dmg") && (n.includes("x64") || n.includes("x86_64") || n.includes("intel"))) ||
    macArm64;
  const linuxAppImage =
    findBy((n) => n.endsWith(".appimage")) ||
    findBy((n) => n.endsWith(".tar.gz") && n.includes("linux"));
  const linuxTar =
    findBy((n) => n.endsWith(".tar.gz") && n.includes("linux")) ||
    linuxAppImage;

  return {
    win,
    mac_arm64: macArm64,
    mac_x64: macX64,
    linux_appimage: linuxAppImage,
    linux_tar: linuxTar,
  };
}

async function resolveLatestPlatformAssets(repoSlug) {
  if (cachedAssetMap) return cachedAssetMap;
  if (assetsFetchPromise) return assetsFetchPromise;

  const apiUrl = `https://api.github.com/repos/${repoSlug}/releases/latest`;
  assetsFetchPromise = fetch(apiUrl, {
    headers: { Accept: "application/vnd.github+json" },
  })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((release) => {
      cachedAssetMap = mapReleaseAssets(release.assets);
      return cachedAssetMap;
    })
    .catch(() => null)
    .finally(() => {
      assetsFetchPromise = null;
    });

  return assetsFetchPromise;
}

function triggerDirectDownload(url) {
  const a = document.createElement("a");
  a.href = url;
  a.setAttribute("download", "");
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  const repoSlug = resolveGitHubRepo();
  const fallbackReleaseUrl = `https://github.com/${repoSlug}/releases/latest`;
  const visitorOs = detectVisitorPlatform();

  // Highlight visitor's detected OS pill & card, and set auto-detected primary CTA labels
  document.querySelectorAll(`[data-os-pill="${visitorOs}"], [data-os-card="${visitorOs}"]`).forEach((el) => {
    el.classList.add("is-detected");
  });
  document.querySelectorAll('[data-direct-download="auto"] [data-dl-label]').forEach((lbl) => {
    lbl.textContent = PRIMARY_LABELS[visitorOs] || PRIMARY_LABELS.win;
  });

  const downloadLinks = document.querySelectorAll("[data-direct-download]");

  const getTargetKey = (el) => {
    const raw = (el.getAttribute("data-direct-download") || "auto").trim();
    if (!raw || raw === "auto") {
      return AUTO_TARGET_MAP[visitorOs] || "win";
    }
    return raw;
  };

  const applyResolvedUrls = (assetMap) => {
    if (!assetMap) return;
    downloadLinks.forEach((btn) => {
      const targetUrl = assetMap[getTargetKey(btn)];
      if (targetUrl) {
        btn.setAttribute("href", targetUrl);
        btn.setAttribute("download", "");
      }
    });
  };

  // Pre-resolve all platform direct download URLs from latest release
  resolveLatestPlatformAssets(repoSlug).then(applyResolvedUrls);

  downloadLinks.forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      const targetKey = getTargetKey(btn);
      const labelEl = btn.querySelector("[data-dl-label]");
      const originalText = labelEl ? labelEl.textContent : "";

      if (cachedAssetMap && cachedAssetMap[targetKey]) {
        triggerDirectDownload(cachedAssetMap[targetKey]);
        return;
      }

      if (labelEl) labelEl.textContent = "İndirme Başlatılıyor...";
      btn.style.pointerEvents = "none";
      const assetMap = await resolveLatestPlatformAssets(repoSlug);
      btn.style.pointerEvents = "";
      if (labelEl) labelEl.textContent = originalText;

      if (assetMap) applyResolvedUrls(assetMap);

      const url = assetMap ? assetMap[targetKey] : null;
      if (url) {
        triggerDirectDownload(url);
      } else {
        window.location.href = fallbackReleaseUrl;
      }
    });
  });

  // 1. Screenshot Gallery Tabs
  const tabButtons = document.querySelectorAll(".gallery-tab");
  const previewImg = document.getElementById("gallery-image");
  const captionTitle = document.getElementById("gallery-title");
  const captionDesc = document.getElementById("gallery-desc");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetKey = btn.dataset.screen;
      const item = GALLERY_SCREENS.find((s) => s.key === targetKey);
      if (!item || !previewImg) return;

      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      previewImg.style.opacity = "0.25";
      setTimeout(() => {
        previewImg.src = item.src;
        previewImg.alt = item.title;
        if (captionTitle) captionTitle.textContent = item.title;
        if (captionDesc) captionDesc.textContent = item.desc;
        previewImg.style.opacity = "1";
      }, 130);
    });
  });

  // 2. Lightbox Zoom for all Launcher Screenshots
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");

  document.querySelectorAll("[data-zoomable]").forEach((img) => {
    img.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.getAttribute("src");
      lightboxImg.alt = img.getAttribute("alt") || "Lenos Launcher Ekran Görüntüsü";
      lightbox.classList.add("active");
    });
  });

  const closeLightbox = () => {
    if (lightbox) lightbox.classList.remove("active");
  };

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // 3. FAQ Accordion
  document.querySelectorAll(".faq-question").forEach((qBtn) => {
    qBtn.addEventListener("click", () => {
      const parent = qBtn.closest(".faq-item");
      if (!parent) return;
      const isOpen = parent.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
      if (!isOpen) parent.classList.add("open");
    });
  });
});
