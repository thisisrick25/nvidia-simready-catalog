export type ThemeId =
  | "lavender-press"
  | "newsprint"
  | "night-edition"
  | "gazette-mono"
  | "swiss-poster"
  | "forest-ochre"
  | "riso-pastel"
  | "nvidia-simready";

export interface ThemeDef {
  id: ThemeId;
  name: string;
  desc: string;
  bandColor: string;
}

export const THEMES: ThemeDef[] = [
  {
    id: "lavender-press",
    name: "Lavender Press",
    desc: "The house edition: violet masthead, lilac stock, vermilion signal.",
    bandColor: "#6C50F6",
  },
  {
    id: "newsprint",
    name: "Newsprint",
    desc: "Warm uncoated stock, black masthead, cobalt and brick inks.",
    bandColor: "#1A1714",
  },
  {
    id: "night-edition",
    name: "Night Edition",
    desc: "Charcoal pages and an amber masthead for after-hours reading.",
    bandColor: "#F2B84B",
  },
  {
    id: "gazette-mono",
    name: "Gazette Mono",
    desc: "Black on white; greys carry the data, labels carry the meaning.",
    bandColor: "#0A0A0A",
  },
  {
    id: "swiss-poster",
    name: "Swiss Poster",
    desc: "International Style red and black with one cobalt counterpoint.",
    bandColor: "#D7141A",
  },
  {
    id: "forest-ochre",
    name: "Forest & Ochre",
    desc: "Field-guide greens, ochre and rust on oat-coloured paper.",
    bandColor: "#24432E",
  },
  {
    id: "riso-pastel",
    name: "Riso Pastel",
    desc: "Two-drum risograph: fluoro pink and medium blue on cream.",
    bandColor: "#D6246E",
  },
  {
    id: "nvidia-simready",
    name: "NVIDIA SimReady",
    desc: "Signature NVIDIA green masthead (#76B900) on dark studio stock.",
    bandColor: "#76B900",
  },
];

export interface SectionDef {
  id: string;
  num: string;
  short: string;
  folioL: string;
  folioR: string;
}

export const SECTIONS: SectionDef[] = [
  { id: "s01", num: "01", short: "Overview", folioL: "002", folioR: "003" },
  { id: "s02", num: "02", short: "Storage & Domains", folioL: "010", folioR: "011" },
  { id: "s03", num: "03", short: "Validation Gap", folioL: "018", folioR: "019" },
  { id: "s04", num: "04", short: "Mass Tiers", folioL: "026", folioR: "027" },
  { id: "s05", num: "05", short: "Growth", folioL: "034", folioR: "035" },
  { id: "s06", num: "06", short: "Packaging Waves", folioL: "042", folioR: "043" },
  { id: "s07", num: "07", short: "Feature Matrix", folioL: "050", folioR: "051" },
  { id: "s08", num: "08", short: "Readiness", folioL: "058", folioR: "059" },
  { id: "s09", num: "09", short: "Size Correlation", folioL: "066", folioR: "067" },
  { id: "s10", num: "10", short: "Asset Index", folioL: "074", folioR: "075" },
];

export const PALETTE = [
  "var(--violet)",
  "var(--vermilion)",
  "var(--magenta)",
  "var(--ink)",
  "var(--violet-ink)",
  "var(--vermilion-ink)",
  "var(--ink-2)",
  "var(--neutral-data)",
];

const RULE_DESCRIPTIONS: Record<string, string> = {
  "RB.MB.001": "Rigid-body mass-balance and centre-of-mass compliance",
  "AA.001": "Asset spatial alignment and ground-plane Z-up anchor",
  "VM.MDL.001": "MDL shader schema and OmniPBR parameter compliance",
  "GSP.001": "Geometry spatial placement and bounding hierarchy",
  "NP.008": "Neutral physics API attribute completeness",
  "HI.009": "USD prim hierarchy naming and defaultPrim rules",
  "COL.001": "Collider approximation and physics scene binding",
  "VM.MAT.001": "Material binding path and surface semantic token",
  "RB.001": "RigidBodyAPI schema presence check",
  "NP.005": "Neutral physics joint and mass unit compliance",
  "VM.TEX.002": "Texture path resolution and color-space tagging",
  "PMT.001": "Physics material friction and restitution compliance",
};

const AUTO_PREFIXES = new Set([
  "airsystem", "bodypart", "brakesystem", "carframe", "climate", "consumable",
  "coolingsystem", "digitalsystem", "drivetrain", "electrical", "electricalsystem",
  "engine", "engineassembly", "enginecomponent", "environment", "equipment",
  "exhaustsystem", "facilityequipment", "facilityfurniture", "facilitysystem",
  "fireprotection", "fuelsystem", "handtool", "hvac", "interiorpart", "lighting",
  "machine", "powertool", "ppe", "robotics", "safety", "safetyboard", "sanitary",
  "security", "servicetool", "steering", "steeringsystem", "storagesystem",
  "structure", "suspension", "testingtool", "tiretool", "vehiclesupport",
  "ventilation", "waste", "wastemanagement", "wheelassembly", "workshopsystem",
  "workstation",
]);

const HOSPITAL_PREFIXES = new Set([
  "ct", "iv", "tv", "xray", "anesthesia", "arm", "bandage", "bed", "bedding",
  "bin", "blinds", "blood", "bottle", "cabinet", "cannulae", "cart", "catheter",
  "chair", "clogs", "defibrillator", "desk", "detector", "device", "disinfectant",
  "dispenser", "drainage", "drape", "extractor", "facemask", "fauset", "grid",
  "headlight", "hemodialysis", "humidifier", "instrument", "lamp", "laser",
  "light", "lung", "mask", "medicine", "mirror", "monitor", "needle", "oximeter",
  "pad", "panel", "pendant", "phone", "pump", "purifier", "refrigerator", "robot",
  "robotic", "screen", "sign", "sink", "socket", "sofa", "stapler", "stethoscope",
  "supply", "syringe", "thermometer", "toilet", "tray", "trolley", "tube",
  "ultrasound", "unit", "video", "warmer", "washbasin", "wheelchair",
]);

const WAREHOUSE_PREFIXES = new Set([
  "barrier", "box", "bucket", "case", "computer", "container", "conveyor",
  "crate", "drum", "extrusion", "fireextinguisher", "handtruck", "hopper",
  "ibctank", "ladder", "machineguard", "pack", "pail", "pallet", "palletjack",
  "paper", "pipe", "rack", "rail", "ramp", "scaffold", "set", "shelve", "stool",
  "table", "tape", "tilttruck", "trash", "trashcan", "vehicle", "warehouse",
  "water", "wire",
]);

const KITCHEN_PREFIXES = new Set([
  "kitchenware", "dishware", "utensil", "grocery", "cookware", "appliance",
]);

const MARBLES_PREFIXES = new Set([
  "paint", "stationery", "stationary", "toy", "primitives", "measurement",
  "magazines", "book", "accessory", "power",
]);

export function classifyDomain(raw: Pick<RawAssetJson, "asset" | "taxonomy_group">): string {
  const tg = (raw.taxonomy_group || "").toLowerCase();
  const nl = (raw.asset || "").toLowerCase();
  const prefix = nl.split("_")[0];

  if (
    tg === "props_isaac" ||
    tg === "omniverse" ||
    tg === "simready_usd" ||
    tg === "sim_ready" ||
    tg.startsWith("hardware_gear_") ||
    tg.startsWith("primitives_") ||
    tg.startsWith("labware_")
  ) {
    return "Isaac & Core Sim";
  }
  if (tg === "props_food") return "Food & Grocery";
  if (
    tg === "props_kitchen_france" ||
    tg === "props_kitchenware" ||
    tg === "props_endeavor_kitchen"
  ) {
    return "Kitchen & Dining";
  }
  if (tg === "props_warehouse" || tg.startsWith("warehouse_")) {
    return "Warehouse & Logistics";
  }
  if (tg.startsWith("props_automotive")) return "Automotive & Tools";
  if (tg === "props_hospital") return "Hospital & Medical";

  if (prefix === "food") return "Food & Grocery";
  if (AUTO_PREFIXES.has(prefix)) return "Automotive & Tools";
  if (HOSPITAL_PREFIXES.has(prefix)) return "Hospital & Medical";
  if (WAREHOUSE_PREFIXES.has(prefix)) return "Warehouse & Logistics";
  if (KITCHEN_PREFIXES.has(prefix)) return "Kitchen & Dining";
  if (MARBLES_PREFIXES.has(prefix)) return "Marbles & Primitives";
  if (prefix === "storage") {
    return nl.includes("kitchen") ? "Kitchen & Dining" : "Automotive & Tools";
  }
  if (prefix === "fixture") {
    return nl.includes("cabinet") || nl.includes("kitchen")
      ? "Kitchen & Dining"
      : "Automotive & Tools";
  }
  if (prefix === "furniture") return "Automotive & Tools";
  if (prefix === "misc") return "Kitchen & Dining";
  if (prefix === "tool") return "Marbles & Primitives";
  if (prefix === "cleaning" || prefix === "decor" || prefix === "utensils") {
    return "General Props & Other";
  }
  return "General Props & Other";
}

export interface RawAssetJson {
  asset: string;
  asset_type: string | null;
  taxonomy_root: string | null;
  taxonomy_group: string | null;
  uuid: string | null;
  up_axis: string | null;
  meters_per_unit: number | null;
  variants: string[];
  mesh_count: number | null;
  rigid_body_count: number | null;
  mass_kg: number | null;
  has_articulation: boolean | null;
  joint_types: string | null;
  materials: string | null;
  shader_classes: string | null;
  semantic_tokens: string | null;
  validation_profile: string | null;
  validation_profile_version: string | null;
  validated_date: string | null;
  export_profile: string | null;
  features_total: number | null;
  features_passed: number | null;
  all_features_passed: boolean | null;
  failing_features: string | null;
  license: string | null;
  package_id: string | null;
  packaged_date: string | null;
  size_total_bytes: number | null;
  size_payload_bytes: number | null;
  geometry_size_bytes: number | null;
  texture_size_bytes: number | null;
  source_asset_size_bytes: number | null;
  metadata_size_bytes: number | null;
  thumb_url: string | null;
  parse_status: string | null;
}

export interface RawStatsJson {
  as_of: string;
  n_assets: number;
  n_ok: number;
  n_parse_errors: number;
  n_no_payloads: number;
  n_no_physics_payload: number;
  total_size_gb: number;
  n_files: number;
  variant_counts?: Record<string, number>;
  articulated_count: number;
  articulated_pct: number;
  mass_stats?: {
    min: number;
    median: number;
    mean: number;
    max: number;
    n: number;
  } | null;
  mass_outlier_threshold_kg: number;
  mass_outliers_count: number;
  mass_outliers_pct: number;
  heaviest10?: [string, number][];
  validation_pass_rate: number | null;
  failing_requirements_top?: [string, number][];
  approximation_counts?: Record<string, number>;
  size_mb_stats?: {
    median: number;
    mean: number;
    max: number;
  } | null;
  packaged_date_min?: string | null;
  packaged_date_max?: string | null;
  growth_by_date?: Record<string, number>;
}

export interface RawValidationJson {
  asset: string;
  feature: string;
  version: string;
  passed: boolean;
  failing_requirements: string;
  dependencies: string;
  validated_date: string;
  profile: string;
}

export interface RawMaterialJson {
  asset: string;
  material: string;
  shader_class: string | null;
  semantic_tokens: string | null;
  base_name: string | null;
}

export interface CatalogAsset {
  asset: string;
  domain: string;
  tg: string;
  meshes: number;
  rb: number;
  massKg: number | null;
  art: boolean;
  jt: string;
  sizeMB: number;
  texMB: number;
  geomMB: number;
  srcMB: number;
  pyMB: number;
  fp: number;
  ft: number;
  passPct: number;
  ff: string;
  tk: string;
  sh: string;
  mats: number;
  mt: string;
  pd: string;
  id: string;
  ps: string;
  variants: string[];
  thumbUrl: string | null;
  packageId: string | null;
  validationProfile: string | null;
  validationVersion: string | null;
  validatedDate: string | null;
  upAxis: string | null;
  metersPerUnit: number | null;
  license: string | null;
}

export function normalizeAsset(raw: RawAssetJson): CatalogAsset {
  const ft = raw.features_total ?? 0;
  const fp = raw.features_passed ?? 0;
  const passPct = ft > 0 ? Math.round((fp / ft) * 100) : 0;
  const matList = (raw.materials || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    asset: raw.asset,
    domain: classifyDomain(raw),
    tg: raw.taxonomy_group || "common_assets",
    meshes: raw.mesh_count ?? 0,
    rb: raw.rigid_body_count ?? 0,
    massKg: typeof raw.mass_kg === "number" ? raw.mass_kg : null,
    art: Boolean(raw.has_articulation),
    jt: raw.joint_types || "",
    sizeMB: (raw.size_total_bytes ?? 0) / 1e6,
    texMB: (raw.texture_size_bytes ?? 0) / 1e6,
    geomMB: (raw.geometry_size_bytes ?? 0) / 1e6,
    srcMB: (raw.source_asset_size_bytes ?? 0) / 1e6,
    pyMB: (raw.size_payload_bytes ?? 0) / 1e6,
    fp,
    ft,
    passPct,
    ff: raw.failing_features || "",
    tk: raw.semantic_tokens || "",
    sh: raw.shader_classes || "opaque",
    mats: matList.length,
    mt: raw.materials || "",
    pd: raw.packaged_date || "",
    id: raw.uuid || "",
    ps: raw.parse_status || "ok",
    variants: raw.variants || [],
    thumbUrl: raw.thumb_url || null,
    packageId: raw.package_id || null,
    validationProfile: raw.validation_profile || "Robotics-Prop",
    validationVersion: raw.validation_profile_version || "3.1.0",
    validatedDate: raw.validated_date || null,
    upAxis: raw.up_axis || "Z",
    metersPerUnit: raw.meters_per_unit ?? 1.0,
    license: raw.license || "CC-BY-4.0",
  };
}

export type ScatterShape = "circle" | "square" | "triangle" | "diamond" | "hollow";

export interface DomainRow {
  region: string;
  n: number;
  share: number;
  totalGB: number;
  medianMass: number;
}

export interface LiveCatalogData {
  asOf: string;
  kpis: {
    nAssets: number;
    nOk: number;
    nNoPayloads: number;
    nFiles: number;
    totalSizeGb: number;
    medianSizeMb: number;
    validationPassRate: number;
    validationChecksCount: number;
    medianMassKg: number;
    meanMassKg: number;
    minMassGrams: number;
    maxMassKg: number;
    heaviestAssetName: string;
    engineParityCount: number;
    engineParityPct: number;
    articulatedCount: number;
    articulatedPct: number;
    massOutlierThresholdKg: number;
    massOutliersCount: number;
    massOutliersPct: number;
    sdfCount: number;
    collisionMeshCount: number;
    sdfPct: number;
    topRuleCode: string;
    topRuleCount: number;
    top3FailureSharePct: number;
    totalRuleFailures: number;
    materialsCount: number;
    opaquePct: number;
    dateMin: string;
    dateMax: string;
  };
  heroMatrix: {
    total: number;
    unitSize: number;
    totalAssets: number;
    domain: { name: string; count: number; actual: number }[];
    assetSize: { name: string; count: number; actual: number }[];
    meshes: { name: string; count: number; actual: number }[];
  };
  payloadLayers: {
    name: string;
    value: number;
    gb: number;
    color: string;
    text: string;
  }[];
  domainSummary: DomainRow[];
  validationPriorities: { item: string; y2024: number; y2026: number }[];
  massLimits: {
    maxAll: number;
    labels: string[];
    colors: string[];
    onColors: string[];
    regions: Record<string, { n: number; values: [number, number, number] }>;
    regionOrder: string[];
  };
  growthLine: { day: number; label: string; value: number }[];
  growthEvents: {
    id: string;
    pos: number;
    date: string;
    short: string;
    title: string;
    summary: string;
    why: string;
  }[];
  volumeWaves: {
    series: { key: "auto" | "wf" | "km" | "hi"; label: string; color: string }[];
    years: { year: string; auto: number; wf: number; km: number; hi: number; total: number }[];
  };
  exposureHeatmap: {
    cols: string[];
    rows: { sector: string; vals: number[] }[];
  };
  waffleData: Record<string, { verified: number; estimated: number; none: number }>;
  waffleKeys: string[];
  likertData: { id: number; text: string; vals: number[] }[];
  failingRules: { code: string; count: number; feat: string; desc: string }[];
  pricingScatter: {
    sectors: { name: string; color: string; shape: ScatterShape }[];
    deals: {
      id: number;
      asset: string;
      sector: string;
      score: number;
      bps: number;
      meshes: number;
      massKg: number;
    }[];
  };
  outlookBars: {
    maxAll: number;
    labels: string[];
    colors: string[];
    onColors: string[];
    values: number[];
  };
  catalog: CatalogAsset[];
}

function medianOf(nums: number[]): number {
  if (!nums.length) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function shortDateLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });
}

function shortDayMonth(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getUTCDate()).padStart(2, "0");
  const mon = d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return `${day} ${mon}`;
}

export function buildLiveCatalogData(
  stats: RawStatsJson,
  rawAssets: RawAssetJson[],
  rawValidation: RawValidationJson[],
  rawMaterials: RawMaterialJson[]
): LiveCatalogData {
  const catalog = rawAssets.map(normalizeAsset);
  const domainByAsset = new Map<string, string>();
  catalog.forEach((c) => domainByAsset.set(c.asset, c.domain));

  const nAssets = stats.n_assets || catalog.length;
  const totalBytes = rawAssets.reduce((s, a) => s + (a.size_total_bytes || 0), 0);
  const texBytes = rawAssets.reduce((s, a) => s + (a.texture_size_bytes || 0), 0);
  const srcBytes = rawAssets.reduce(
    (s, a) => s + (a.source_asset_size_bytes || 0),
    0
  );
  const geomBytes = rawAssets.reduce(
    (s, a) => s + (a.geometry_size_bytes || 0),
    0
  );
  const payBytes = rawAssets.reduce(
    (s, a) => s + (a.size_payload_bytes || 0),
    0
  );
  const otherBytes = Math.max(0, totalBytes - texBytes - srcBytes - geomBytes - payBytes);
  const denomBytes = Math.max(1, totalBytes);

  const payloadLayers = [
    {
      name: "Textures",
      value: Number(((texBytes / denomBytes) * 100).toFixed(1)),
      gb: Number((texBytes / 1e9).toFixed(1)),
      color: "var(--violet)",
      text: "var(--on-violet)",
    },
    {
      name: "Source files",
      value: Number(((srcBytes / denomBytes) * 100).toFixed(1)),
      gb: Number((srcBytes / 1e9).toFixed(1)),
      color: "var(--vermilion)",
      text: "var(--on-vermilion)",
    },
    {
      name: "Geometry",
      value: Number(((geomBytes / denomBytes) * 100).toFixed(1)),
      gb: Number((geomBytes / 1e9).toFixed(1)),
      color: "var(--magenta)",
      text: "var(--on-magenta)",
    },
    {
      name: "Thumbs/Other",
      value: Number(((otherBytes / denomBytes) * 100).toFixed(1)),
      gb: Number((otherBytes / 1e9).toFixed(1)),
      color: "var(--ink)",
      text: "var(--paper)",
    },
    {
      name: "Payloads",
      value: Number(((payBytes / denomBytes) * 100).toFixed(1)),
      gb: Number((payBytes / 1e9).toFixed(1)),
      color: "var(--neutral-data)",
      text: "var(--ink)",
    },
  ];

  // Group by domain
  const domainGroups = new Map<string, CatalogAsset[]>();
  catalog.forEach((c) => {
    const arr = domainGroups.get(c.domain) || [];
    arr.push(c);
    domainGroups.set(c.domain, arr);
  });

  const domainSummary: DomainRow[] = Array.from(domainGroups.entries())
    .map(([region, list]) => {
      const masses = list
        .map((x) => x.massKg)
        .filter((m): m is number => m !== null && m > 0);
      const totalGB = list.reduce((s, x) => s + x.sizeMB, 0) / 1000;
      return {
        region,
        n: list.length,
        share: Number(((list.length / Math.max(1, catalog.length)) * 100).toFixed(1)),
        totalGB: Number(totalGB.toFixed(1)),
        medianMass: Number(medianOf(masses).toFixed(2)),
      };
    })
    .sort((a, b) => b.n - a.n);

  // Hero unit matrix (~292 units)
  const unitSize = Math.max(1, Math.round(catalog.length / 292));
  const toUnits = (groups: { name: string; actual: number }[]) =>
    groups.map((g) => ({
      name: g.name,
      actual: g.actual,
      count: Math.max(1, Math.round(g.actual / unitSize)),
    }));

  const sizeBuckets = [
    { name: "< 25 MB", actual: catalog.filter((a) => a.sizeMB < 25).length },
    {
      name: "25–75 MB",
      actual: catalog.filter((a) => a.sizeMB >= 25 && a.sizeMB < 75).length,
    },
    {
      name: "75–250 MB",
      actual: catalog.filter((a) => a.sizeMB >= 75 && a.sizeMB < 250).length,
    },
    { name: "> 250 MB", actual: catalog.filter((a) => a.sizeMB >= 250).length },
  ];

  const meshBuckets = [
    {
      name: "1 mesh (single-body)",
      actual: catalog.filter((a) => a.meshes <= 1).length,
    },
    {
      name: "2–5 meshes",
      actual: catalog.filter((a) => a.meshes >= 2 && a.meshes <= 5).length,
    },
    {
      name: "6–15 meshes",
      actual: catalog.filter((a) => a.meshes >= 6 && a.meshes <= 15).length,
    },
    { name: "16+ meshes", actual: catalog.filter((a) => a.meshes >= 16).length },
  ];

  const domainUnits = toUnits(
    domainSummary.map((d) => ({ name: d.region, actual: d.n }))
  );
  const heroMatrix = {
    total: domainUnits.reduce((s, d) => s + d.count, 0),
    unitSize,
    totalAssets: catalog.length,
    domain: domainUnits,
    assetSize: toUnits(sizeBuckets),
    meshes: toUnits(meshBuckets),
  };

  // Validation aggregation from validation.json
  const HEATMAP_FEATURES = [
    { raw: "FET000_CORE", label: "FET000 Core" },
    { raw: "FET001_BASE_NEUTRAL", label: "FET001 Neut" },
    { raw: "FET003_BASE_NEUTRAL", label: "FET003 Neut" },
    { raw: "FET003_BASE_PHYSX", label: "FET003 PhysX" },
    { raw: "FET004_BASE_NEUTRAL", label: "FET004 Neut" },
    { raw: "FET004_BASE_PHYSX", label: "FET004 PhysX" },
    { raw: "FET005_BASE_NEUTRAL", label: "FET005 Neut" },
  ];

  const valStats = new Map<string, Map<string, { passed: number; total: number }>>();
  const valOverall = new Map<string, { passed: number; total: number }>();
  const ruleFeatureCounts = new Map<string, Map<string, number>>();
  const ruleTotals = new Map<string, number>();

  rawValidation.forEach((v) => {
    const dom = domainByAsset.get(v.asset) || "General Props & Other";
    if (!valStats.has(dom)) valStats.set(dom, new Map());
    const fm = valStats.get(dom)!;
    const prev = fm.get(v.feature) || { passed: 0, total: 0 };
    prev.total += 1;
    if (v.passed) prev.passed += 1;
    fm.set(v.feature, prev);

    const ov = valOverall.get(dom) || { passed: 0, total: 0 };
    ov.total += 1;
    if (v.passed) ov.passed += 1;
    valOverall.set(dom, ov);

    if (!v.passed && v.failing_requirements) {
      const cleaned = v.failing_requirements
        .replace(/[\[\]'"]/g, "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      cleaned.forEach((code) => {
        ruleTotals.set(code, (ruleTotals.get(code) || 0) + 1);
        if (!ruleFeatureCounts.has(code)) ruleFeatureCounts.set(code, new Map());
        const rfm = ruleFeatureCounts.get(code)!;
        rfm.set(v.feature, (rfm.get(v.feature) || 0) + 1);
      });
    }
  });

  const validationPriorities = domainSummary
    .map((d) => {
      const ov = valOverall.get(d.region);
      const core = valStats.get(d.region)?.get("FET000_CORE");
      return {
        item: d.region,
        y2024: ov && ov.total > 0 ? Math.round((ov.passed / ov.total) * 100) : 0,
        y2026: core && core.total > 0 ? Math.round((core.passed / core.total) * 100) : 0,
      };
    })
    .sort((a, b) => b.y2026 - a.y2026);

  const exposureHeatmap = {
    cols: [...HEATMAP_FEATURES.map((f) => f.label), "Overall"],
    rows: domainSummary
      .map((d) => {
        const fm = valStats.get(d.region);
        const ov = valOverall.get(d.region);
        const vals = HEATMAP_FEATURES.map((f) => {
          const entry = fm?.get(f.raw);
          return entry && entry.total > 0
            ? Math.round((entry.passed / entry.total) * 100)
            : 0;
        });
        const ovPct =
          ov && ov.total > 0 ? Math.round((ov.passed / ov.total) * 100) : 0;
        return { sector: d.region, vals: [...vals, ovPct] };
      })
      .sort((a, b) => b.vals[b.vals.length - 1] - a.vals[a.vals.length - 1]),
  };

  // Failing rules from stats + validation.json
  const failingTop =
    stats.failing_requirements_top && stats.failing_requirements_top.length
      ? stats.failing_requirements_top.slice(0, 9)
      : Array.from(ruleTotals.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 9);

  const failingRules = failingTop.map(([code, count]) => {
    const rfm = ruleFeatureCounts.get(code);
    let topFeat = "Robotics-Prop";
    if (rfm && rfm.size > 0) {
      topFeat = Array.from(rfm.entries()).sort((a, b) => b[1] - a[1])[0][0]
        .replace("_BASE_", " ")
        .replace("FET00", "FET00");
    }
    return {
      code,
      count,
      feat: topFeat.split("_").slice(0, 2).join(" "),
      desc: RULE_DESCRIPTIONS[code] || `Robotics-Prop check ${code}`,
    };
  });

  const totalRuleFailures = Array.from(ruleTotals.values()).reduce(
    (s, n) => s + n,
    0
  );
  const top3Sum = failingRules.slice(0, 3).reduce((s, r) => s + r.count, 0);
  const top3FailureSharePct =
    totalRuleFailures > 0 ? Math.round((top3Sum / totalRuleFailures) * 100) : 0;

  // Mass tier distribution (All Catalog + top 4 domains)
  const computeMassTier = (list: CatalogAsset[]): [number, number, number] => {
    const valid = list.filter((a) => a.massKg !== null);
    const n = Math.max(1, valid.length);
    const light = Math.round((valid.filter((a) => (a.massKg ?? 0) < 0.5).length / n) * 100);
    const med = Math.round(
      (valid.filter((a) => (a.massKg ?? 0) >= 0.5 && (a.massKg ?? 0) <= 10).length /
        n) *
        100
    );
    const heavy = Math.max(0, 100 - light - med);
    return [light, med, heavy];
  };

  const topMassDomains = [
    "Automotive & Tools",
    "Warehouse & Logistics",
    "Food & Grocery",
    "Hospital & Medical",
  ].filter((d) => domainGroups.has(d));

  const massRegions: Record<string, { n: number; values: [number, number, number] }> = {
    "All Catalog": { n: catalog.length, values: computeMassTier(catalog) },
  };
  topMassDomains.forEach((d) => {
    const list = domainGroups.get(d) || [];
    massRegions[d] = { n: list.length, values: computeMassTier(list) };
  });

  const maxTierPct = Math.max(
    45,
    ...Object.values(massRegions).flatMap((r) => r.values)
  );

  // Waffle & Likert validation readiness from assets.json
  const computeWaffle = (list: CatalogAsset[]) => {
    const n = Math.max(1, list.length);
    const high = Math.round((list.filter((a) => a.passPct >= 65).length / n) * 100);
    const mid = Math.round(
      (list.filter((a) => a.passPct >= 40 && a.passPct < 65).length / n) * 100
    );
    const low = Math.max(0, 100 - high - mid);
    return { verified: high, estimated: mid, none: low };
  };

  const waffleKeys = [
    "All Catalog",
    "Automotive & Tools",
    "Hospital & Medical",
    "Food & Grocery",
    "Warehouse & Logistics",
  ].filter((k) => k === "All Catalog" || domainGroups.has(k));

  const waffleData: Record<string, { verified: number; estimated: number; none: number }> = {
    "All Catalog": computeWaffle(catalog),
  };
  waffleKeys.slice(1).forEach((k) => {
    waffleData[k] = computeWaffle(domainGroups.get(k) || []);
  });

  const likertData = domainSummary.slice(0, 6).map((d, idx) => {
    const list = domainGroups.get(d.region) || [];
    const n = Math.max(1, list.length);
    const b1 = Math.round((list.filter((a) => a.passPct < 30).length / n) * 100);
    const b2 = Math.round(
      (list.filter((a) => a.passPct >= 30 && a.passPct < 50).length / n) * 100
    );
    const b3 = Math.round(
      (list.filter((a) => a.passPct >= 50 && a.passPct < 60).length / n) * 100
    );
    const b4 = Math.round(
      (list.filter((a) => a.passPct >= 60 && a.passPct < 75).length / n) * 100
    );
    const b5 = Math.max(0, 100 - b1 - b2 - b3 - b4);
    return {
      id: idx + 1,
      text: `${d.region} (n=${fmt(d.n)})`,
      vals: [b1, b2, b3, b4, b5],
    };
  });

  // Growth trajectory from stats.growth_by_date
  const growthEntries = Object.entries(stats.growth_by_date || {}).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const firstDateMs = growthEntries.length
    ? new Date(`${growthEntries[0][0]}T00:00:00Z`).getTime()
    : 0;
  let cum = 0;
  const allCumPoints = growthEntries.map(([iso, added]) => {
    cum += added;
    const day = Math.round(
      (new Date(`${iso}T00:00:00Z`).getTime() - firstDateMs) / 86400000
    );
    return { iso, day, label: shortDateLabel(iso), value: cum, added };
  });

  // Pick up to ~8 key points including first, surges, and last
  const keyGrowthPoints =
    allCumPoints.length <= 8
      ? allCumPoints
      : allCumPoints.filter(
          (p, i) =>
            i === 0 ||
            i === allCumPoints.length - 1 ||
            p.added >= 35 ||
            i % Math.max(1, Math.floor(allCumPoints.length / 6)) === 0
        );

  const growthLine = keyGrowthPoints.map(({ day, label, value }) => ({
    day,
    label,
    value,
  }));

  // Group assets into up to 6 chronological packaging waves for S05 & S06
  const waveBuckets: {
    label: string;
    dateRange: string;
    assets: CatalogAsset[];
    pos: number;
  }[] = [];

  if (allCumPoints.length > 0) {
    const datedAssets = catalog.filter((a) => Boolean(a.pd));
    const bucketSize = Math.max(1, Math.ceil(allCumPoints.length / 6));
    // Anchor first 2 standalone big dates if first two dates hold >50% of assets
    const dateGroups = new Map<string, CatalogAsset[]>();
    datedAssets.forEach((a) => {
      const arr = dateGroups.get(a.pd) || [];
      arr.push(a);
      dateGroups.set(a.pd, arr);
    });

    const sortedDates = Array.from(dateGroups.keys()).sort();
    const chunks: string[][] = [];
    let curChunk: string[] = [];
    sortedDates.forEach((dt) => {
      const cnt = dateGroups.get(dt)?.length || 0;
      if (cnt >= 150) {
        if (curChunk.length) {
          chunks.push(curChunk);
          curChunk = [];
        }
        chunks.push([dt]);
      } else {
        curChunk.push(dt);
        if (chunks.length < 4 && curChunk.length >= bucketSize) {
          chunks.push(curChunk);
          curChunk = [];
        }
      }
    });
    if (curChunk.length) chunks.push(curChunk);

    // Merge trailing chunks if more than 6
    while (chunks.length > 6) {
      const last = chunks.pop()!;
      chunks[chunks.length - 1].push(...last);
    }

    chunks.forEach((dtList) => {
      const first = dtList[0];
      const last = dtList[dtList.length - 1];
      const list = dtList.flatMap((d) => dateGroups.get(d) || []);
      const pos = Math.round(
        (new Date(`${last}T00:00:00Z`).getTime() - firstDateMs) / 86400000
      );
      const d1 = shortDateLabel(first);
      const d2 = shortDateLabel(last);
      const label = first === last ? d1 : `${d1}–${d2.split(" ")[1] || d2}`;
      const dateRange =
        first === last
          ? shortDayMonth(first)
          : `${shortDayMonth(first)}–${shortDayMonth(last)}`;
      waveBuckets.push({ label, dateRange, assets: list, pos });
    });
  }

  let runningCum = 0;
  const growthEvents = waveBuckets.map((wb, idx) => {
    runningCum += wb.assets.length;
    const domCounts = new Map<string, number>();
    wb.assets.forEach((a) =>
      domCounts.set(a.domain, (domCounts.get(a.domain) || 0) + 1)
    );
    const topDoms = Array.from(domCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([d, n]) => `${d} (${fmt(n)})`)
      .join(", ");
    return {
      id: `wave-${idx}`,
      pos: wb.pos,
      date: wb.dateRange,
      short: `${idx === 0 ? "Seed" : `W${idx + 1}`} (${idx === 0 ? fmt(wb.assets.length) : `+${fmt(wb.assets.length)}`})`,
      title: `${wb.label}: ${fmt(wb.assets.length)} assets packaged`,
      summary: `Packaged ${fmt(wb.assets.length)} OpenUSD assets led by ${topDoms || "catalog props"}, bringing cumulative packaged assets to ${fmt(runningCum)}.`,
      why:
        idx === waveBuckets.length - 1
          ? `Completed the ${stats.as_of} snapshot totaling ${stats.total_size_gb} GB across ${fmt(stats.n_files)} files (${fmt(nAssets - stats.n_ok)} unpackaged repo items).`
          : `Contributed ${fmt((wb.assets.length / Math.max(1, stats.n_ok)) * 100, 1)} % of the ${fmt(stats.n_ok)} packaged catalog entries.`,
    };
  });

  const volumeWaves = {
    series: [
      { key: "auto" as const, label: "Automotive & Tools", color: "var(--violet)" },
      { key: "wf" as const, label: "Warehouse & Food", color: "var(--vermilion)" },
      { key: "km" as const, label: "Kitchen & Marbles", color: "var(--magenta)" },
      { key: "hi" as const, label: "Hospital & Isaac", color: "var(--ink)" },
    ],
    years: waveBuckets.map((wb) => {
      const auto = wb.assets.filter((a) => a.domain === "Automotive & Tools").length;
      const wf = wb.assets.filter(
        (a) =>
          a.domain === "Warehouse & Logistics" || a.domain === "Food & Grocery"
      ).length;
      const km = wb.assets.filter(
        (a) =>
          a.domain === "Kitchen & Dining" || a.domain === "Marbles & Primitives"
      ).length;
      const hi = wb.assets.length - auto - wf - km;
      return {
        year: wb.label,
        auto,
        wf,
        km,
        hi,
        total: wb.assets.length,
      };
    }),
  };

  // Section 09: Sample 40 representative assets across top 5 domains directly from assets.json
  const scatterSectors: { name: string; color: string; shape: ScatterShape }[] = [
    { name: "Automotive & Tools", color: "var(--violet)", shape: "circle" },
    { name: "Hospital & Medical", color: "var(--vermilion)", shape: "square" },
    { name: "Warehouse & Logistics", color: "var(--magenta)", shape: "triangle" },
    { name: "Isaac & Core Sim", color: "var(--ink)", shape: "diamond" },
    { name: "Kitchen & Dining", color: "var(--ink-3)", shape: "hollow" },
  ];

  const sampledDeals: LiveCatalogData["pricingScatter"]["deals"] = [];
  let dealId = 1;
  scatterSectors.forEach((sec) => {
    const candidates = (domainGroups.get(sec.name) || [])
      .filter((a) => a.texMB > 0 && a.sizeMB > 0 && a.sizeMB <= 515 && a.texMB <= 255)
      .sort((a, b) => a.texMB - b.texMB);
    if (!candidates.length) return;
    for (let k = 0; k < 8; k++) {
      const idx = Math.min(
        candidates.length - 1,
        Math.round((k / 7) * (candidates.length - 1))
      );
      const a = candidates[idx];
      sampledDeals.push({
        id: dealId++,
        asset: a.asset,
        sector: sec.name,
        score: Number(a.texMB.toFixed(1)),
        bps: Number(a.sizeMB.toFixed(1)),
        meshes: a.meshes,
        massKg: Number((a.massKg ?? 0).toFixed(2)),
      });
    }
  });

  // Section 10a: Material semantics directly from materials.json
  let metalCnt = 0;
  let plasticCnt = 0;
  let otherMatCnt = 0;
  let opaqueMatCnt = 0;
  rawMaterials.forEach((m) => {
    if ((m.shader_class || "").toLowerCase().includes("opaque")) {
      opaqueMatCnt += 1;
    }
    const toks = (m.semantic_tokens || "").toLowerCase();
    if (toks.includes("metal")) metalCnt += 1;
    else if (toks.includes("plastic")) plasticCnt += 1;
    else otherMatCnt += 1;
  });
  const totalMats = Math.max(1, rawMaterials.length);
  const metalPct = Math.round((metalCnt / totalMats) * 100);
  const plasticPct = Math.round((plasticCnt / totalMats) * 100);
  const otherMatPct = Math.max(0, 100 - metalPct - plasticPct);
  const opaquePct = Math.round((opaqueMatCnt / totalMats) * 100);

  const outlookBars = {
    maxAll: Math.max(40, metalPct, plasticPct, otherMatPct) + 6,
    labels: ["Metal", "Plastic", "Rubber / Paper / Other"],
    colors: ["var(--violet)", "var(--vermilion)", "var(--magenta)"],
    onColors: ["var(--on-violet)", "var(--on-vermilion)", "var(--on-magenta)"],
    values: [metalPct, plasticPct, otherMatPct],
  };

  // KPI calculations
  const variantVals = Object.values(stats.variant_counts || {});
  const engineParityCount = variantVals.length
    ? Math.max(...variantVals)
    : stats.n_ok;
  const engineParityPct = Number(
    ((engineParityCount / Math.max(1, nAssets)) * 100).toFixed(1)
  );
  const approxCounts = stats.approximation_counts || {};
  const sdfCount = approxCounts.sdf || 0;
  const collisionMeshCount = Object.values(approxCounts).reduce(
    (s, n) => s + n,
    0
  );
  const sdfPct =
    collisionMeshCount > 0
      ? Number(((sdfCount / collisionMeshCount) * 100).toFixed(1))
      : 0;

  return {
    asOf: stats.as_of,
    kpis: {
      nAssets,
      nOk: stats.n_ok,
      nNoPayloads: stats.n_no_payloads,
      nFiles: stats.n_files,
      totalSizeGb: stats.total_size_gb,
      medianSizeMb: stats.size_mb_stats?.median ?? 0,
      validationPassRate: stats.validation_pass_rate ?? 0,
      validationChecksCount: rawValidation.length,
      medianMassKg: stats.mass_stats?.median ?? 0,
      meanMassKg: stats.mass_stats?.mean ?? 0,
      minMassGrams: Number(((stats.mass_stats?.min ?? 0) * 1000).toFixed(2)),
      maxMassKg: stats.mass_stats?.max ?? 0,
      heaviestAssetName: stats.heaviest10?.[0]?.[0] || "structural outlier",
      engineParityCount,
      engineParityPct,
      articulatedCount: stats.articulated_count,
      articulatedPct: stats.articulated_pct,
      massOutlierThresholdKg: stats.mass_outlier_threshold_kg,
      massOutliersCount: stats.mass_outliers_count,
      massOutliersPct: stats.mass_outliers_pct,
      sdfCount,
      collisionMeshCount,
      sdfPct,
      topRuleCode: failingRules[0]?.code || "—",
      topRuleCount: failingRules[0]?.count || 0,
      top3FailureSharePct,
      totalRuleFailures,
      materialsCount: rawMaterials.length,
      opaquePct,
      dateMin: stats.packaged_date_min || "",
      dateMax: stats.packaged_date_max || "",
    },
    heroMatrix,
    payloadLayers,
    domainSummary,
    validationPriorities,
    massLimits: {
      maxAll: Math.min(100, maxTierPct + 5),
      labels: ["< 0.5 kg (Light)", "0.5–10 kg (Medium)", "> 10 kg (Heavy)"],
      colors: ["var(--violet)", "var(--vermilion)", "var(--magenta)"],
      onColors: ["var(--on-violet)", "var(--on-vermilion)", "var(--on-magenta)"],
      regions: massRegions,
      regionOrder: Object.keys(massRegions),
    },
    growthLine,
    growthEvents,
    volumeWaves,
    exposureHeatmap,
    waffleData,
    waffleKeys,
    likertData,
    failingRules,
    pricingScatter: {
      sectors: scatterSectors,
      deals: sampledDeals,
    },
    outlookBars,
    catalog,
  };
}

export function fmt(val: number, dec = 0): string {
  return new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(val);
}

export function makeSnippets(m: CatalogAsset) {
  const tg = m.tg || "common_assets";
  const safePrim = m.asset.replace(/[^a-zA-Z0-9_]/g, "_");
  return {
    openusd: {
      label: "OpenUSD (pxr)",
      code: [
        "from pxr import Usd, UsdPhysics",
        "",
        `stage = Usd.Stage.Open("./${m.asset}/simready_usd/sm_${m.asset}_01.usd")`,
        "prim = stage.GetDefaultPrim()",
        'print(prim.GetName(), "metersPerUnit:", stage.GetMetadata("metersPerUnit"))',
      ].join("\n"),
    },
    isaac: {
      label: "Isaac Sim",
      code: [
        "import omni.isaac.core.utils.stage as stage_utils",
        "",
        `usd_path = "/simready_content/${tg}/${m.asset}/sm_${m.asset}_01.usd"`,
        "stage_utils.add_reference_to_stage(",
        "    usd_path=usd_path,",
        `    prim_path="/World/${safePrim}"`,
        ")",
      ].join("\n"),
    },
    mujoco: {
      label: "HF + MuJoCo",
      code: [
        "from huggingface_hub import hf_hub_download",
        "",
        "usda_path = hf_hub_download(",
        '    repo_id="nvidia/simready-assets",',
        `    filename="${m.asset}/simready_usd/payloads/instances_mujoco.usda"`,
        ")",
      ].join("\n"),
    },
  };
}
