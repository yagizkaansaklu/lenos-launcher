// Lenos Launcher Promotional Website Interactive Controller

// GitHub repository slug ("owner/repo") for /releases/latest redirects.
// Automatically adapts if hosted on <owner>.github.io/<repo>/.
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

const GALLERY_SCREENS = [
  {
    key: "home",
    title: "Ana Sayfa — Merkezi Kontrol Ekranı",
    desc: "Seçili profilini değiştir, tek tıkla OYNA butonuna bas, aktif indirmeleri canlı şeritte izle ve önerilen Modrinth paketlerini keşfet.",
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
    desc: "Yüklü modları modern şalter ile tek tıkla aç/kapat, bağımlılık sayılarını gör ve SHA-512 hash kontrolüyle toplu güncelle.",
    src: "assets/screenshots/installed_mods.png",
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
    desc: "Çerçevesiz Obsidian & Royal Gold açılış ekranı başlangıçta Java çalışma zamanlarını ve veritabanını saniyeler içinde hazırlar.",
    src: "assets/screenshots/splash.png",
  },
];

document.addEventListener("DOMContentLoaded", () => {
  // 0. Bind all download buttons to GitHub Releases -> /releases/latest
  const repoSlug = resolveGitHubRepo();
  const latestReleaseUrl = `https://github.com/${repoSlug}/releases/latest`;
  document.querySelectorAll("[data-github-latest]").forEach((link) => {
    link.setAttribute("href", latestReleaseUrl);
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

  // 4. Copy SHA-256 Checksum Button
  const copyBtn = document.getElementById("copy-sha-btn");
  const shaCode = document.getElementById("sha-value");
  if (copyBtn && shaCode) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shaCode.textContent.trim());
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Kopyalandı!";
        setTimeout(() => {
          copyBtn.textContent = prev;
        }, 1800);
      } catch {
        // Fallback selection
      }
    });
  }
});
