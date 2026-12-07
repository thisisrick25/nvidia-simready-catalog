import {
  buildLiveCatalogData,
  LiveCatalogData,
  RawAssetJson,
  RawMaterialJson,
  RawStatsJson,
  RawValidationJson,
} from "./explorerData";

let liveCatalogPromise: Promise<LiveCatalogData> | null = null;

function getDataBaseUrl(): string {
  const prefix = (process.env.NEXT_PUBLIC_ASSET_PREFIX || "").replace(/\/$/, "");
  return `${prefix}/data`;
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch ${path}: HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export function loadLiveCatalog(): Promise<LiveCatalogData> {
  if (!liveCatalogPromise) {
    const base = getDataBaseUrl();
    liveCatalogPromise = Promise.all([
      fetchJson<RawStatsJson>(`${base}/stats.json`),
      fetchJson<RawAssetJson[]>(`${base}/assets.json`),
      fetchJson<RawValidationJson[]>(`${base}/validation.json`),
      fetchJson<RawMaterialJson[]>(`${base}/materials.json`),
    ]).then(([stats, assets, validation, materials]) =>
      buildLiveCatalogData(stats, assets, validation, materials)
    );
  }
  return liveCatalogPromise;
}
