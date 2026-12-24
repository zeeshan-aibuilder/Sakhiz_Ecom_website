import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import {
  categories as catalogCategories,
  heroSlides as catalogHeroSlides,
  products as catalogProducts,
} from "../data/catalog.js";
import { fetchRemoteStoreState, pushRemoteStoreState } from "../lib/supabase.js";
import { sanitizeImageSrc, sanitizeText, slugify } from "../utils/security.js";

const STORAGE_KEY = "sk-appearance-settings";
const AppearanceContext = createContext(null);
export const categoryThemeOptions = ["obsidian", "burgundy", "sand", "olive"];
export const paletteOptions = ["heritage", "olive", "oxblood"];

export const HOME_PLACEMENT_OPTIONS = [
  "Standard Catalog Only",
  "Signature Hero Spotlight",
  "Bestsellers Edit",
  "New Season Arrivals",
  "Limited Edition Reserve",
  "Luxury Gifting Pick",
  "The Evening & Oud Edit",
  "Everyday Essentials",
  "Collector's Choice",
  "Festive & Eid Special",
];

export const VARIANT_TYPE_OPTIONS = [
  "Size / Volume",
  "Color / Shade",
  "Edition / Type",
  "Material / Finish",
  "Pack / Set Size",
  "Scent Concentration",
];

export const PLACEHOLDER_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="680" viewBox="0 0 600 680"><rect width="600" height="680" fill="#1e191b"/><rect x="210" y="190" width="180" height="290" rx="26" fill="none" stroke="#d4ad86" stroke-width="3"/><rect x="265" y="140" width="70" height="50" rx="8" fill="none" stroke="#d4ad86" stroke-width="3"/><text x="300" y="545" fill="#d4ad86" font-family="Georgia,serif" font-size="22" text-anchor="middle" letter-spacing="4">SAKHIZ</text></svg>`,
  );

export const defaultBrandSettings = {
  announcementText: "Complimentary delivery on orders over Rs. 10,000",
  announcementCta: "A little something, beautifully chosen",
  logoPath: "/images/sakhiz.jpeg",
  heroCtaText: "Shop the collection",
};

export const defaultOfferSettings = {
  isActive: true,
  productId: "",
  badge: "LIMITED OFFER",
  title: "Flat 15% Off First Order",
  description: "Order any 2 fragrances today and enjoy complimentary luxury gift wrapping.",
  ctaText: "Explore Offer",
  ctaLink: "/shop",
  imageUrl: "",
};

export const defaultStoreConfig = {
  storeName: "Sakhiz",
  whatsappNumber: "923147635801",
  freeDeliveryMin: 10000,
  standardDeliveryFee: 250,
  luckyDrawTarget: 3,
  luckyDrawPrize: "Signature Oud Gift Box",
};

const defaultSettings = {
  theme: "light",
  palette: "heritage",
  categoryThemes: {},
  brandSettings: defaultBrandSettings,
  offerSettings: defaultOfferSettings,
  storeConfig: defaultStoreConfig,
  heroSlides: catalogHeroSlides,
  productOverrides: {},
  customProducts: [],
  deletedProductIds: [],
  customCategories: [],
  deletedCategoryIds: [],
};

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeHeroSlide(raw, idx = 0) {
  return {
    id: raw.id || `slide-${idx + 1}-${Date.now().toString(36)}`,
    eyebrow: sanitizeText(raw.eyebrow ?? "Signature Release", 50) || "Signature Release",
    title: sanitizeText(raw.title ?? "Crafted to", 60) || "Crafted to",
    emphasis: sanitizeText(raw.emphasis ?? "linger.", 50) || "linger.",
    copy: sanitizeText(raw.copy ?? "Considered compositions made to stay with you.", 200),
    image: sanitizeImageSrc(raw.image ?? "") || "/images/hero-still-life.svg",
    imageAlt: sanitizeText(raw.imageAlt ?? raw.title ?? "Sakhiz Hero", 120),
    productName: sanitizeText(raw.productName ?? "SK Reserve", 50),
    productType: sanitizeText(raw.productType ?? "Extrait de Parfum", 50),
  };
}

function normalizeCategoryRecord(raw, fallback = {}) {
  const name = sanitizeText(raw.name ?? fallback.name ?? "New Collection", 44) || "New Collection";
  const slug = slugify(raw.slug || name) || `col-${Date.now().toString(36)}`;
  const id = fallback.id ?? raw.id ?? slug;
  const image = sanitizeImageSrc(raw.image ?? fallback.image ?? "") || "/images/oud-noir.svg";
  const coverImage =
    sanitizeImageSrc(raw.coverImage ?? raw.image ?? fallback.coverImage ?? "") || image;
  const presentationTheme = categoryThemeOptions.includes(raw.presentationTheme)
    ? raw.presentationTheme
    : fallback.presentationTheme ?? "burgundy";

  return {
    id,
    slug,
    name,
    shortName: sanitizeText(raw.shortName ?? name, 24) || name,
    descriptor: sanitizeText(raw.descriptor ?? fallback.descriptor ?? "Curated signature edit", 80),
    image,
    coverImage,
    presentationTheme,
    shopEyebrow: sanitizeText(raw.shopEyebrow ?? fallback.shopEyebrow ?? "Curated collection", 60),
    shopDescription: sanitizeText(
      raw.shopDescription ?? fallback.shopDescription ?? "Considered pieces selected for you.",
      180,
    ),
    isCustom: fallback.isCustom ?? true,
  };
}

function normalizeProductRecord(raw, fallback = {}) {
  const name = sanitizeText(raw.name ?? fallback.name ?? "Untitled Piece", 80) || "Untitled Piece";
  const categoryId =
    sanitizeText(raw.categoryId ?? fallback.categoryId ?? "fragrance", 64) || "fragrance";

  const price =
    Number.isFinite(Number(raw.price)) && Number(raw.price) > 0
      ? Math.round(Number(raw.price))
      : fallback.price ?? 5000;

  const rawSale =
    raw.salePrice === "" || raw.salePrice === null || raw.salePrice === undefined
      ? null
      : Number(raw.salePrice);
  const salePrice =
    rawSale !== null && Number.isFinite(rawSale) && rawSale > 0 && rawSale < price
      ? Math.round(rawSale)
      : null;

  const image =
    raw.image === ""
      ? PLACEHOLDER_PRODUCT_IMAGE
      : sanitizeImageSrc(raw.image ?? fallback.image ?? "") || PLACEHOLDER_PRODUCT_IMAGE;

  const homePlacement = sanitizeText(
    raw.homePlacement ??
      fallback.homePlacement ??
      (raw.featured === false || fallback.featured === false
        ? "Standard Catalog Only"
        : "Signature Hero Spotlight"),
    60,
  );
  const featured = homePlacement !== "Standard Catalog Only";

  const variantGroupName =
    sanitizeText(raw.variantGroupName ?? fallback.variantGroupName ?? "Size / Volume", 40) ||
    "Size / Volume";

  const highlights = Array.isArray(raw.highlights)
    ? raw.highlights.map((h) => sanitizeText(String(h), 40)).filter(Boolean).slice(0, 8)
    : fallback.highlights ?? [];

  const details = Array.isArray(raw.details)
    ? raw.details.map((d) => sanitizeText(String(d), 80)).filter(Boolean).slice(0, 8)
    : fallback.details ?? [];

  let variants = Array.isArray(raw.variants)
    ? raw.variants
        .filter((v) => isRecord(v) && sanitizeText(v.label, 36))
        .map((v, idx) => {
          const vPrice =
            Number.isFinite(Number(v.price)) && Number(v.price) > 0
              ? Math.round(Number(v.price))
              : price;
          const vRawSale =
            v.salePrice === "" || v.salePrice === null || v.salePrice === undefined
              ? null
              : Number(v.salePrice);
          const vSale =
            vRawSale !== null && Number.isFinite(vRawSale) && vRawSale > 0 && vRawSale < vPrice
              ? Math.round(vRawSale)
              : null;
          return {
            id: slugify(v.id || v.label) || `variant-${idx + 1}`,
            label: sanitizeText(v.label, 36),
            price: vPrice,
            salePrice: vSale,
          };
        })
    : fallback.variants ?? [];

  if (!variants.length) {
    variants = [{ id: "standard", label: "Standard", price, salePrice }];
  }

  return {
    id: fallback.id ?? raw.id ?? `${slugify(name)}-${Date.now().toString(36)}`,
    slug: slugify(raw.slug || name) || `item-${Date.now().toString(36)}`,
    name,
    sku: sanitizeText(raw.sku ?? fallback.sku ?? "SK-NEW", 24) || "SK-NEW",
    categoryId,
    stockStatus: ["in-stock", "low-stock", "out-of-stock"].includes(raw.stockStatus)
      ? raw.stockStatus
      : fallback.stockStatus ?? "in-stock",
    subtitle: sanitizeText(raw.subtitle ?? fallback.subtitle ?? "", 140),
    description: sanitizeText(raw.description ?? fallback.description ?? "", 1200),
    image,
    salesLabel: sanitizeText(raw.salesLabel ?? fallback.salesLabel ?? "", 32),
    price,
    salePrice,
    rating: Number.isFinite(Number(raw.rating))
      ? Math.min(5, Math.max(1, Number(raw.rating)))
      : fallback.rating ?? 4.9,
    reviewCount: Number.isFinite(Number(raw.reviewCount))
      ? Math.max(0, Math.round(Number(raw.reviewCount)))
      : fallback.reviewCount ?? 1,
    featured,
    homePlacement,
    variantGroupName,
    highlights,
    details,
    variants,
  };
}

function hydrateSettingsFromObject(stored) {
  if (!isRecord(stored)) return defaultSettings;

  const categoryThemes = Object.fromEntries(
    Object.entries(isRecord(stored.categoryThemes) ? stored.categoryThemes : {}).filter(
      ([, theme]) => categoryThemeOptions.includes(theme),
    ),
  );

  const brandSettings = { ...defaultBrandSettings };
  if (isRecord(stored.brandSettings)) {
    if (typeof stored.brandSettings.announcementText === "string") {
      brandSettings.announcementText = sanitizeText(stored.brandSettings.announcementText, 120);
    }
    if (typeof stored.brandSettings.announcementCta === "string") {
      brandSettings.announcementCta = sanitizeText(stored.brandSettings.announcementCta, 60);
    }
    if (typeof stored.brandSettings.logoPath === "string") {
      brandSettings.logoPath = sanitizeImageSrc(stored.brandSettings.logoPath);
      if (
        brandSettings.logoPath === "/images/sk-logo.png" ||
        brandSettings.logoPath === "/images/sakhiz-mark.svg"
      ) {
        brandSettings.logoPath = defaultBrandSettings.logoPath;
      }
    }
    if (typeof stored.brandSettings.heroCtaText === "string") {
      brandSettings.heroCtaText = sanitizeText(stored.brandSettings.heroCtaText, 36);
    }
  }

  const offerSettings = { ...defaultOfferSettings };
  if (isRecord(stored.offerSettings)) {
    if (typeof stored.offerSettings.isActive === "boolean") {
      offerSettings.isActive = stored.offerSettings.isActive;
    }
    if (typeof stored.offerSettings.productId === "string") {
      offerSettings.productId = sanitizeText(stored.offerSettings.productId, 80);
    }
    if (typeof stored.offerSettings.badge === "string") {
      offerSettings.badge = sanitizeText(stored.offerSettings.badge, 28);
    }
    if (typeof stored.offerSettings.title === "string") {
      offerSettings.title = sanitizeText(stored.offerSettings.title, 60);
    }
    if (typeof stored.offerSettings.description === "string") {
      offerSettings.description = sanitizeText(stored.offerSettings.description, 160);
    }
    if (typeof stored.offerSettings.ctaText === "string") {
      offerSettings.ctaText = sanitizeText(stored.offerSettings.ctaText, 30);
    }
    if (typeof stored.offerSettings.ctaLink === "string") {
      offerSettings.ctaLink = sanitizeText(stored.offerSettings.ctaLink, 200);
    }
    if (typeof stored.offerSettings.imageUrl === "string") {
      offerSettings.imageUrl = sanitizeImageSrc(stored.offerSettings.imageUrl);
    }
  }

  const storeConfig = { ...defaultStoreConfig };
  if (isRecord(stored.storeConfig)) {
    if (typeof stored.storeConfig.storeName === "string") {
      storeConfig.storeName =
        sanitizeText(stored.storeConfig.storeName, 40) || defaultStoreConfig.storeName;
      if (storeConfig.storeName === "SK Store") {
        storeConfig.storeName = defaultStoreConfig.storeName;
      }
    }
    if (typeof stored.storeConfig.whatsappNumber === "string") {
      const digits = stored.storeConfig.whatsappNumber.replace(/[^0-9]/g, "").slice(0, 15);
      if (digits) storeConfig.whatsappNumber = digits;
    }
    if (Number.isFinite(Number(stored.storeConfig.freeDeliveryMin))) {
      storeConfig.freeDeliveryMin = Math.max(0, Number(stored.storeConfig.freeDeliveryMin));
    }
    if (Number.isFinite(Number(stored.storeConfig.standardDeliveryFee))) {
      storeConfig.standardDeliveryFee = Math.max(
        0,
        Number(stored.storeConfig.standardDeliveryFee),
      );
    }
    if (Number.isFinite(Number(stored.storeConfig.luckyDrawTarget))) {
      storeConfig.luckyDrawTarget = Math.max(1, Number(stored.storeConfig.luckyDrawTarget));
    }
    if (typeof stored.storeConfig.luckyDrawPrize === "string") {
      storeConfig.luckyDrawPrize = sanitizeText(stored.storeConfig.luckyDrawPrize, 80);
    }
  }

  const heroSlides =
    Array.isArray(stored.heroSlides) && stored.heroSlides.length > 0
      ? stored.heroSlides.filter(isRecord).map((s, idx) => normalizeHeroSlide(s, idx))
      : catalogHeroSlides;

  const customProducts = Array.isArray(stored.customProducts)
    ? stored.customProducts.filter(isRecord).map((item) => normalizeProductRecord(item))
    : [];

  const deletedProductIds = Array.isArray(stored.deletedProductIds)
    ? stored.deletedProductIds.filter((id) => typeof id === "string")
    : [];

  const customCategories = Array.isArray(stored.customCategories)
    ? stored.customCategories.filter(isRecord).map((c) => normalizeCategoryRecord(c))
    : [];

  const deletedCategoryIds = Array.isArray(stored.deletedCategoryIds)
    ? stored.deletedCategoryIds.filter((id) => typeof id === "string")
    : [];

  const productOverrides = isRecord(stored.productOverrides) ? stored.productOverrides : {};

  return {
    ...defaultSettings,
    theme: stored.theme === "dark" ? "dark" : "light",
    palette: paletteOptions.includes(stored.palette) ? stored.palette : "heritage",
    categoryThemes,
    brandSettings,
    offerSettings,
    storeConfig,
    heroSlides,
    productOverrides,
    customProducts,
    deletedProductIds,
    customCategories,
    deletedCategoryIds,
  };
}

function readSettings() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { settings: defaultSettings, error: "" };
    return { settings: hydrateSettingsFromObject(JSON.parse(saved)), error: "" };
  } catch (error) {
    console.error("Unable to load saved storefront settings.", error);
    return {
      settings: defaultSettings,
      error: "Saved settings could not be loaded. Defaults are active.",
    };
  }
}

export function AppearanceProvider({ children }) {
  const [initialState] = useState(readSettings);
  const [settings, setSettings] = useState(initialState.settings);
  const [storageError, setStorageError] = useState(initialState.error);
  const [cloudSynced, setCloudSynced] = useState(false);

  // Pull latest storefront data from Supabase on mount so all visitors see live admin updates
  useEffect(() => {
    let active = true;
    fetchRemoteStoreState().then((remotePayload) => {
      if (!active || !remotePayload) return;
      const merged = hydrateSettingsFromObject(remotePayload);
      setSettings(merged);
      setCloudSynced(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // Ignore local quota warning when hydrated from cloud
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.palette = settings.palette;
  }, [settings.theme, settings.palette]);

  const saveSettings = useCallback((nextSettings) => {
    setSettings(nextSettings);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
      setStorageError("");
    } catch (error) {
      console.error("Unable to save storefront settings.", error);
      setStorageError("Local storage full — configure Cloudinary/Supabase in Store Settings.");
    }
    // Sync to Supabase in background
    pushRemoteStoreState(nextSettings).then((ok) => {
      if (ok) setCloudSynced(true);
    });
  }, []);

  const syncNowToCloud = useCallback(async () => {
    const ok = await pushRemoteStoreState(settings);
    if (ok) setCloudSynced(true);
    return ok;
  }, [settings]);

  const setTheme = useCallback(
    (theme) => {
      if (theme === "light" || theme === "dark") saveSettings({ ...settings, theme });
    },
    [saveSettings, settings],
  );

  const setPalette = useCallback(
    (palette) => {
      if (paletteOptions.includes(palette)) saveSettings({ ...settings, palette });
    },
    [saveSettings, settings],
  );

  const resetStorefrontSettings = useCallback(() => {
    saveSettings(defaultSettings);
  }, [saveSettings]);

  const setHeroSlides = useCallback(
    (slidesArray) => {
      const normalized = Array.isArray(slidesArray) && slidesArray.length > 0
        ? slidesArray.map((s, idx) => normalizeHeroSlide(s, idx))
        : catalogHeroSlides;
      saveSettings({ ...settings, heroSlides: normalized });
    },
    [saveSettings, settings],
  );

  const setCategoryTheme = useCallback(
    (categoryId, theme) => {
      if (categoryThemeOptions.includes(theme)) {
        saveSettings({
          ...settings,
          categoryThemes: { ...settings.categoryThemes, [categoryId]: theme },
        });
      }
    },
    [saveSettings, settings],
  );

  const addCategory = useCallback(
    (rawCategory) => {
      const normalized = normalizeCategoryRecord(rawCategory, { isCustom: true });
      const existsInCustom = settings.customCategories.findIndex(
        (c) => c.id === normalized.id || c.slug === normalized.slug,
      );
      if (existsInCustom !== -1) {
        normalized.id = `${normalized.id}-${Date.now().toString(36).slice(-3)}`;
        normalized.slug = normalized.id;
      }
      saveSettings({
        ...settings,
        customCategories: [normalized, ...settings.customCategories],
      });
      return normalized;
    },
    [saveSettings, settings],
  );

  const deleteCategory = useCallback(
    (categoryId) => {
      const isCustom = settings.customCategories.some((c) => c.id === categoryId);
      if (isCustom) {
        saveSettings({
          ...settings,
          customCategories: settings.customCategories.filter((c) => c.id !== categoryId),
        });
        return;
      }
      saveSettings({
        ...settings,
        deletedCategoryIds: settings.deletedCategoryIds.includes(categoryId)
          ? settings.deletedCategoryIds
          : [...settings.deletedCategoryIds, categoryId],
      });
    },
    [saveSettings, settings],
  );

  const setBrandSettings = useCallback(
    (patch) => {
      const nextBrand = { ...settings.brandSettings };
      if (Object.hasOwn(patch, "announcementText")) {
        nextBrand.announcementText = sanitizeText(patch.announcementText, 120);
      }
      if (Object.hasOwn(patch, "announcementCta")) {
        nextBrand.announcementCta = sanitizeText(patch.announcementCta, 60);
      }
      if (Object.hasOwn(patch, "logoPath")) {
        nextBrand.logoPath = sanitizeImageSrc(patch.logoPath);
      }
      if (Object.hasOwn(patch, "heroCtaText")) {
        nextBrand.heroCtaText = sanitizeText(patch.heroCtaText, 36);
      }
      saveSettings({ ...settings, brandSettings: nextBrand });
    },
    [saveSettings, settings],
  );

  const setOfferSettings = useCallback(
    (patch) => {
      const nextOffer = { ...settings.offerSettings };
      if (typeof patch.isActive === "boolean") nextOffer.isActive = patch.isActive;
      if (typeof patch.productId === "string") nextOffer.productId = sanitizeText(patch.productId, 80);
      if (typeof patch.badge === "string") nextOffer.badge = sanitizeText(patch.badge, 28);
      if (typeof patch.title === "string") nextOffer.title = sanitizeText(patch.title, 60);
      if (typeof patch.description === "string") nextOffer.description = sanitizeText(patch.description, 160);
      if (typeof patch.ctaText === "string") nextOffer.ctaText = sanitizeText(patch.ctaText, 30);
      if (typeof patch.ctaLink === "string") nextOffer.ctaLink = sanitizeText(patch.ctaLink, 200);
      if (typeof patch.imageUrl === "string") nextOffer.imageUrl = sanitizeImageSrc(patch.imageUrl);
      saveSettings({ ...settings, offerSettings: nextOffer });
    },
    [saveSettings, settings],
  );

  const setStoreConfig = useCallback(
    (patch) => {
      const next = { ...settings.storeConfig };
      if (typeof patch.storeName === "string") {
        next.storeName = sanitizeText(patch.storeName, 40) || defaultStoreConfig.storeName;
      }
      if (typeof patch.whatsappNumber === "string") {
        const digits = patch.whatsappNumber.replace(/[^0-9]/g, "").slice(0, 15);
        if (digits) next.whatsappNumber = digits;
      }
      if (patch.freeDeliveryMin !== undefined) {
        next.freeDeliveryMin = Math.max(0, Number(patch.freeDeliveryMin) || 0);
      }
      if (patch.standardDeliveryFee !== undefined) {
        next.standardDeliveryFee = Math.max(0, Number(patch.standardDeliveryFee) || 0);
      }
      if (patch.luckyDrawTarget !== undefined) {
        next.luckyDrawTarget = Math.max(1, Number(patch.luckyDrawTarget) || 3);
      }
      if (typeof patch.luckyDrawPrize === "string") {
        next.luckyDrawPrize = sanitizeText(patch.luckyDrawPrize, 80);
      }
      saveSettings({ ...settings, storeConfig: next });
    },
    [saveSettings, settings],
  );

  const addProduct = useCallback(
    (rawProduct) => {
      const created = normalizeProductRecord(rawProduct);
      saveSettings({
        ...settings,
        customProducts: [created, ...settings.customProducts],
      });
      return created;
    },
    [saveSettings, settings],
  );

  const updateProductFull = useCallback(
    (productId, fullPatch) => {
      const customIdx = settings.customProducts.findIndex((p) => p.id === productId);
      if (customIdx !== -1) {
        const existing = settings.customProducts[customIdx];
        const updated = normalizeProductRecord(fullPatch, existing);
        const nextCustom = [...settings.customProducts];
        nextCustom[customIdx] = updated;
        saveSettings({ ...settings, customProducts: nextCustom });
        return updated;
      }

      const base = catalogProducts.find((p) => p.id === productId);
      if (!base) return null;

      const currentMerged = normalizeProductRecord(
        settings.productOverrides[productId] ?? {},
        base,
      );
      const updated = normalizeProductRecord(fullPatch, currentMerged);
      saveSettings({
        ...settings,
        productOverrides: {
          ...settings.productOverrides,
          [productId]: updated,
        },
      });
      return updated;
    },
    [saveSettings, settings],
  );

  const deleteProduct = useCallback(
    (productId) => {
      const isCustom = settings.customProducts.some((p) => p.id === productId);
      if (isCustom) {
        saveSettings({
          ...settings,
          customProducts: settings.customProducts.filter((p) => p.id !== productId),
        });
        return;
      }

      const nextOverrides = { ...settings.productOverrides };
      delete nextOverrides[productId];
      const nextDeleted = settings.deletedProductIds.includes(productId)
        ? settings.deletedProductIds
        : [...settings.deletedProductIds, productId];

      saveSettings({
        ...settings,
        productOverrides: nextOverrides,
        deletedProductIds: nextDeleted,
      });
    },
    [saveSettings, settings],
  );

  const getProduct = useCallback(
    (product) => {
      if (!product) return product;
      const override = settings.productOverrides[product.id];
      if (!override) return product;
      return normalizeProductRecord(override, product);
    },
    [settings.productOverrides],
  );

  const allCategories = useMemo(() => {
    const deletedSet = new Set(settings.deletedCategoryIds);
    const activeBuiltIn = catalogCategories.filter((c) => !deletedSet.has(c.id));
    return [...settings.customCategories, ...activeBuiltIn];
  }, [settings.customCategories, settings.deletedCategoryIds]);

  const allProducts = useMemo(() => {
    const deletedSet = new Set(settings.deletedProductIds);
    const activeBuiltIn = catalogProducts
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => getProduct(item));
    return [...settings.customProducts, ...activeBuiltIn];
  }, [settings.customProducts, settings.deletedProductIds, getProduct]);

  const value = useMemo(
    () => ({
      theme: settings.theme,
      palette: settings.palette,
      categoryThemes: settings.categoryThemes,
      brandSettings: settings.brandSettings,
      offerSettings: settings.offerSettings,
      storeConfig: settings.storeConfig,
      heroSlides: settings.heroSlides,
      productOverrides: settings.productOverrides,
      allCategories,
      allProducts,
      cloudSynced,
      syncNowToCloud,
      setTheme,
      setPalette,
      resetStorefrontSettings,
      setHeroSlides,
      setCategoryTheme,
      addCategory,
      deleteCategory,
      setBrandSettings,
      setOfferSettings,
      setStoreConfig,
      addProduct,
      updateProductFull,
      deleteProduct,
      getProduct,
      storageError,
    }),
    [
      settings,
      allCategories,
      allProducts,
      cloudSynced,
      syncNowToCloud,
      setTheme,
      setPalette,
      resetStorefrontSettings,
      setHeroSlides,
      setCategoryTheme,
      addCategory,
      deleteCategory,
      setBrandSettings,
      setOfferSettings,
      setStoreConfig,
      addProduct,
      updateProductFull,
      deleteProduct,
      getProduct,
      storageError,
    ],
  );

  return (
    <AppearanceContext.Provider value={value}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error("useAppearance must be used inside AppearanceProvider.");
  }
  return context;
}
