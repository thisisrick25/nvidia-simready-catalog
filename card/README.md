---
license: cc-by-4.0
task_categories:
- robotics
tags:
- robotics
- simulation
- OpenUSD
- Isaac-Sim
- synthetic-data
- physics
- mujoco
size_categories:
- 1K<n<10K
pretty_name: SimReady Assets (NVIDIA)
---

# NVIDIA SimReady Assets — Community Dataset Card

> [!NOTE]
> This card was produced by the community catalog project and offered to NVIDIA; numbers are computed programmatically from the repo tree and payload files on 2026-12-07. Verify against https://huggingface.co/datasets/nvidia/simready-assets for the latest state.

NVIDIA's **SimReady Assets** are simulation-ready 3D models for robotics and Physical AI: every asset ships with tuned physics (mass, inertia, collision approximations), materials, and variants for **PhysX**, **MuJoCo**, and **Newton** physics engines. The dataset contains **3,452 assets** totaling **506.04 GB** under **CC-BY-4.0**.

## Dataset at a glance

|  |  |
|---|---|
| Assets | 3,452 |
| Total size | 506.04 GB |
| Files | 199,867 |
| Categories | 268 |
| Articulated assets | 5 (0.1%) |
| PhysX variant | 3,444 |
| MuJoCo variant | 3,444 |
| Newton variant | 3,444 |
| License | CC-BY-4.0 |
| Data as of | 2026-12-07 |

## Directory structure

Each asset lives in its own top-level directory:

```
<asset_name>/
├── com.nvidia.simready.packaging.json   # package id, license, sha256 hashes
├── .metadata/                           # bill of materials
├── simready_usd/
│   ├── sm_<asset_name>_01.usd           # main SimReady USD (binary USDC)
│   ├── payloads/
│   │   ├── base.usda                    # structure + variant sets
│   │   ├── instances.usda               # per-mesh physics (neutral)
│   │   ├── instances_physx.usda          # per-mesh physics (PhysX)
│   │   ├── instances_mujoco.usda         # per-mesh physics (MuJoCo)
│   │   ├── instances_newton.usda         # per-mesh physics (Newton)
│   │   ├── materials.usda                # material definitions
│   │   ├── geometries.usd                # mesh data (the big file)
│   │   └── PhysX/ MuJoCo/ Newton/ Physics/   # engine payload subdirs
│   ├── source_assets/                    # original DCC files
│   └── Textures/
└── .thumbs/256x256/                     # rendered thumbnails (lit/unlit)
```

**Tip:** for metadata and physics you only need the small text `.usda` payload files; `geometries.usd` holds the mesh data and dominates download size.

## Naming conventions

Asset names follow `<category>_<type>_<variant>` (e.g. `food_produce_banana_m01`, `appliance_dishwasher_a01`). Variant suffixes (`a01`, `b01`, `m01`, ...) distinguish design variants of the same object type. See NVIDIA's naming guide in the [simready-foundation](https://github.com/NVIDIA/simready-foundation) repo for the authoritative conventions.

## What's in the catalog

| Category (taxonomy group) | Assets |
|---|---|
| common_assets | 2,305 |
| simready_usd | 461 |
| props_isaac | 105 |
| props_food | 88 |
| omniverse | 83 |
| props_kitchen_france | 64 |
| props_warehouse | 32 |
| SIM_READY | 30 |
| props_kitchenware | 6 |
| props_automotive_workshop_tools | 5 |
| props_softbody | 4 |
| props_endeavor_kitchen | 3 |
| akorkodola | 2 |
| props_automotive_parts | 2 |
| Art-Team | 1 |
| simready_assets_debug | 1 |
| appliance_stoveHood_a01 | 1 |
| automotive_warningTriangle_folding_a01 | 1 |
| automotive_warningTriangle_freestanding_a01 | 1 |
| automotive_wheelChock_a01 | 1 |

![Assets per category](assets/categories.png)

## Physics

Per-mesh physics properties (`physics:mass`, `physics:centerOfMass`, `physics:diagonalInertia`, collision `physics:approximation`) are authored in the `instances_*.usda` payloads. Asset mass below is the sum of per-mesh masses from the PhysX instance file.

| Mass (per-asset sum) | Value |
|---|---|
| Minimum | 0.000109254 kg |
| Median | 0.832016 kg |
| Mean | 2957.1 kg |
| Maximum | 952461 kg |

> [!WARNING]
> **Known data quality note:** 42 assets (1.22%) report a summed mass above 5000 kg (e.g. warehouse structural modules, an exhaust manifold at ~500,000 kg) — these look like authoring/export defects in NVIDIA's source USD rather than real weights. We report the numbers as-is, unmodified; use the **median** above rather than the mean when reasoning about a typical asset.

Collision approximations in use: `convexDecomposition` (19), `convexHull` (2), `sdf` (11,906)

![Mass distribution](assets/mass_hist.png)
![Download size](assets/sizes_hist.png)

### Heaviest assets

| Asset | Mass (kg) |
|---|---|
| modular_warehouse_h10m_corner_out_a01 | 952461 |
| modular_warehouse_a07_h10m_straight_a01 | 613228 |
| modular_warehouse_a03_h10m_straight_a01 | 549670 |
| modular_warehouse_a11_h10m_straight_a01 | 538893 |
| exhaustSystem_exhaust_manifold_f01 | 501226 |
| modular_warehouse_h450cm_straight_e01 | 488196 |
| modular_warehouse_a10_h10m_straight_a01 | 417495 |
| modular_warehouse_a12_h10m_straight_a01 | 406372 |
| modular_warehouse_h10m_straight_90_a04 | 404025 |
| modular_warehouse_a08_h10m_straight_a01 | 401658 |

### Lightest assets

| Asset | Mass (kg) |
|---|---|
| hardware_bearing_caster_a01 | 0.000109254 |
| factory_nut_m4_loose | 0.000267644 |
| factory_nut_m4_tight | 0.000268642 |
| hardware_screw_95_a01 | 0.000406182 |
| hardware_screw_99_physics_a01 | 0.0005 |
| cleaning_soapBar_a01 | 0.000625362 |
| factory_bolt_m4_loose | 0.000628067 |
| factory_bolt_m04_loose | 0.00063011 |
| screw_high_res | 0.000635557 |
| factory_bolt_m4_tight | 0.000651207 |

## Physics engine variants

Each asset declares MuJoCo / Newton / PhysX physics variants in `base.usda` (`Variants → Physics`), so the same asset can be simulated in any of the three engines:

![Variant coverage](assets/variants.png)

## Validation (SimReady Foundation)

Assets embed their own validation results (`SimReady_Metadata → validation`), produced by NVIDIA's [simready-foundation](https://github.com/NVIDIA/simready-foundation) tooling against the `Robotics-Prop` profile. Overall pass rate across parsed validation rows: **55.6%**.

| Feature | Pass rate | Passed / total |
|---|---|---|
| FET000_CORE | 91.8% | 3,167 / 3,451 |
| FET001_BASE_NEUTRAL | 1.5% | 54 / 3,670 |
| FET003_BASE_NEUTRAL | 99.9% | 3,664 / 3,669 |
| FET003_BASE_PHYSX | 99.3% | 3,590 / 3,617 |
| FET004_BASE_NEUTRAL | 42.8% | 1,571 / 3,670 |
| FET004_BASE_PHYSX | 42.5% | 1,538 / 3,617 |
| FET005_BASE_NEUTRAL | 65.2% | 2,392 / 3,670 |
| FET006_BASE_MDL | 1.2% | 40 / 3,450 |
| FET100_BASE_ISAACSIM | 0.0% | 0 / 1 |

Most common failing requirements:

| Failing requirement | Occurrences |
|---|---|
| RB.MB.001 | 3,933 |
| AA.001 | 3,444 |
| VM.MDL.001 | 3,397 |
| GSP.001 | 1,190 |
| NP.008 | 169 |
| HI.009 | 83 |
| COL.001 | 38 |
| VM.MAT.001 | 25 |
| RB.001 | 20 |
| NP.005 | 9 |
| VM.TEX.002 | 3 |
| PMT.001 | 3 |
| NP.006 | 2 |
| JT.002 | 2 |
| ISA.001 | 1 |

![Validation pass rates](assets/validation.png)

## Growth

Packaging dates extracted from package IDs run 2026-10-08 → 2026-12-03:

![Growth](assets/growth.png)

## How to use

**Isaac Sim / Omniverse:** add the dataset as a local or cloud asset root; `sm_*.usd` files are drop-in placeable with physics already tuned.

**Plain OpenUSD (Python):**
```python
# pip install usd-core
from pxr import Usd, UsdPhysics
stage = Usd.Stage.Open("food_produce_banana_m01/simready_usd/sm_food_produce_banana_m01_01.usd")
for prim in stage.Traverse():
    mass = UsdPhysics.MassAPI(prim)
    if mass:
        print(prim.GetPath(), mass.GetMassAttr().Get())
```

**MuJoCo / Newton:** load the same `sm_*.usd` and activate the MuJoCo (or Newton) physics variant; or use `payloads/instances_mujoco.usda` directly.

## License & attribution

[NVIDIA SimReady Assets](https://huggingface.co/datasets/nvidia/simready-assets) © NVIDIA Corporation is licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). This independently generated card and its tables, statistics, and charts catalog, parse, aggregate, and visualize the upstream material. When sharing or adapting the assets or derived catalog content, credit "NVIDIA SimReady Assets," link to the source dataset and license, indicate changes made, and do not imply endorsement by NVIDIA.

## Citation

```bibtex
@dataset{nvidia_simready_assets,
  title  = {NVIDIA SimReady Assets},
  author = {NVIDIA Corporation},
  year   = {2026},
  url    = {https://huggingface.co/datasets/nvidia/simready-assets},
  license = {CC-BY-4.0}
}
```

## Companion resources

- **Catalog parquets** (per-asset physics/validation/size tables): see this project's companion dataset
- **Interactive stats portal**: see this project's Space
- **SimReady Foundation** (validation specs & tooling): https://github.com/NVIDIA/simready-foundation
- **Isaac Sim**: https://developer.nvidia.com/isaac/sim

_Generated from repository data as of 2026-12-07; the dataset grows daily — re-run the pipeline for fresh numbers._
