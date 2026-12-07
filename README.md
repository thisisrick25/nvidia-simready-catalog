# SimReady Catalog — Dataset Card & Explorer for NVIDIA SimReady Assets

NVIDIA's [SimReady Assets](https://huggingface.co/datasets/nvidia/simready-assets) is a <!-- generated-dataset-summary:start -->506.04 GB dataset of 3,452 simulation-ready 3D models for robotics and Physical AI.<!-- generated-dataset-summary:end -->
Every asset ships with tuned physics (mass, inertia, collision shapes), PBR materials,
and engine-specific variants for PhysX, MuJoCo, and Newton. The dataset is released
under CC-BY-4.0. As of this writing, **NVIDIA ships no dataset card, no summary
statistics, and no documentation beyond the assets themselves.**

**This project fills that gap by building a complete HuggingFace dataset card** — including
summary statistics, charts, and an interactive explorer — and publishing it to HuggingFace.

## Dataset Card Purpose

A **HuggingFace dataset card** provides essential metadata, statistics, and usage guidance for a dataset.
NVIDIA's SimReady Assets dataset lacks one. This project produces a **full dataset card** in
the HuggingFace format (Markdown + YAML frontmatter) and publishes it to:

- **HF Dataset**: `thisisrick25/nvidia-simready-catalog` (dataset card + Parquet tables)
- **HF Static Space**: `thisisrick25/nvidia-simready-catalog` (interactive explorer)
- **HF Dataset Card (Markdown)**: `card/README.md` (rendered on HF Datasets hub)

The dataset card includes:
- **Dataset description & intended uses**
- **Dataset composition**: asset counts, categories, sizes, physics variants
- **Physics metadata**: mass statistics, rigid bodies, articulation, collision shapes
- **Validation results**: SimReady Foundation FET feature pass/fail rates
- **Usage examples**: Isaac Sim, usd-core Python, MuJoCo
- **Citation (BibTeX)** and **license** (CC-BY-4.0)

## Related Resources

| Resource | Links |
|----------|-------|
| **Dataset Card (HF)** | [thisisrick25/nvidia-simready-catalog](https://huggingface.co/datasets/thisisrick25/nvidia-simready-catalog) |
| **Interactive Explorer (HF Space)** | [thisisrick25/nvidia-simready-catalog](https://huggingface.co/spaces/thisisrick25/nvidia-simready-catalog) · [Static](https://thisisrick25-nvidia-simready-catalog.static.hf.space/) |
| **GitHub Repository** | [thisisrick25/nvidia-simready-catalog](https://github.com/thisisrick25/nvidia-simready-catalog) |
| **Source Dataset** | [nvidia/simready-assets](https://huggingface.co/datasets/nvidia/simready-assets) |
| **SimReady Foundation** | [GitHub](https://github.com/NVIDIA/simready-foundation) |
| **Isaac Sim** | [NVIDIA Developer](https://developer.nvidia.com/isaac/sim) |

## Key Findings

<!-- generated-key-findings:start -->
- **3,452 assets** across **268 taxonomy groups**
- **199,867 files** totaling 506.04 GB
- Physics variants: **PhysX 3,444**, **MuJoCo 3,444**, **Newton 3,444**; **8 assets** have no payload files
- **5 articulated assets**
- Median mass **0.832016 kg**; 42 exceed 5,000 kg
- **55.6% validation pass rate** across FET features; top failing requirements are RB.MB.001, AA.001, VM.MDL.001
- Deploy dates span **2026-10-08 to 2026-12-03**, with the bulk (2,123 assets) packaged on 2026-10-09
- Licensed **CC-BY-4.0**
<!-- generated-key-findings:end -->

## Dataset Card Artifacts Produced

Running the pipeline generates these **dataset card artifacts**:

| Output | Description |
|--------|-------------|
| `card/README.md` | **Rendered HuggingFace dataset card** (Markdown + YAML frontmatter) — published to HF Datasets |
| `card/assets/*.png` | **6 charts**: categories, mass, sizes, variants, validation, growth — embedded in dataset card |
| `data/assets.parquet` | One row per asset with 35+ columns of metadata |
| `data/meshes.parquet` | Per-mesh physics (mass, inertia, collision shape) |
| `data/materials.parquet` | Per-material shader class and semantic tokens |
| `data/validation.parquet` | Per-feature validation pass/fail results |
| `data/stats.json` | Aggregated statistics for the whole dataset |
| `portal/public/data/*.json` | Browser-sized JSON exports for the interactive explorer |

## Quick Start

```bash
pip install -e .[dev]
export HF_TOKEN=hf_...           # read-only token; needed for gated downloads
python -m pipeline.run_all
```

For a fast smoke test that downloads only a handful of assets:

```bash
python -m pipeline.run_all --limit 5
```

You can also skip stages you've already run:

```bash
python -m pipeline.run_all --skip-inventory --skip-fetch
```

## Pipeline Overview

The pipeline produces the **dataset card** as its primary output:

```mermaid
graph TD
    A[NVIDIA Dataset<br/>nvidia/simready-assets] --> B[inventory]
    B --> C[fetch selected payloads]
    C --> D[extract Parquets]
    D --> E[aggregate stats.json]
    E --> F[charts]
    E --> G[build_card]
    D --> H[portal/public/data/*.json]
    
    G --> I[HF Dataset<br/>Dataset Card + Parquets]
    F --> I
    H --> I
    
    G --> J[HF Static Space<br/>Interactive Explorer]
    H --> J
    
    style I fill:#ff6b6b,color:#fff
    style J fill:#ff6b6b,color:#fff
```

**Stage 6 (`build_card.py`)** is where the dataset card is rendered — it reads `stats.json` and chart PNGs,
produces `card/README.md` with YAML frontmatter, and embeds all 6 charts.

## Portal (Next.js) — Interactive Explorer for the Dataset Card

The Next.js portal (`portal/`) is the **interactive explorer for the dataset card**, deployed as a Hugging Face Static Space:

- **Overview tab**: KPI cards, mass/size histograms (log scale), variants bar chart, growth line chart, validation signal
- **Assets tab**: searchable, filterable, sortable table with thumbnails; category multiselect, validation filter, articulated filter; click row for detail sheet
- **Validation tab**: pass rates by feature (horizontal bar chart), top failing requirements table, assets with failures table
- **About tab**: attribution, dataset card links, and citation

Run locally:
```bash
cd portal && npm run dev
```
Or from repo root:
```bash
npm run portal
```

The portal reads JSON data from `portal/public/data/` (generated by the pipeline export stage).
The static export is generated in Next.js's default `portal/out/` directory.
Run `npm run build` from `portal/` (or `npm run portal:build` from the repository root) to generate it.

The portal's static export is committed to this directory so the HF Static Space can serve it directly.
The JSON source data lives in `public/data/` and is copied into the export's `/data/` path.

## Architecture

The pipeline parses USDA files with regular expressions rather than importing the
`pxr` USD library, so the only dependencies are standard data-science packages
(`pandas`, `matplotlib`, `pyarrow`). This keeps the install lightweight and avoids
the heavy `usd-core` wheel. Binary USD enrichment via `pxr` is supported but optional.

Each asset is extracted inside its own try/except; one broken payload never crashes
the run. The `parse_status` column tracks the outcome per asset: `ok`,
`no_payloads`, `no_physics_payload`, or `parse_error`.

The pipeline contains <!-- generated-pipeline-module-count:start -->14<!-- generated-pipeline-module-count:end --> modules.

## Pipeline Deep Dive

### Stage 1: Inventory

<!-- generated-inventory-summary:start -->
`inventory.py` calls the HuggingFace tree API to list every file in the dataset repo without downloading anything. Each of the **199,867 files** is classified by kind (payload_usda, packaging_json, thumbnail, texture, geometry, metadata, etc.) and written to `data/inventory.parquet`.
<!-- generated-inventory-summary:end -->

### Stage 2: Fetch

`fetch.py` uses `huggingface_hub.snapshot_download()` with `allow_patterns` to pull
only the files the pipeline needs: `.usda` payloads, `sm_*.usd` scene files,
packaging JSONs, metadata, and thumbnails. This selectively downloads a subset
instead of the full <!-- generated-fetch-size:start -->506.04 GB<!-- generated-fetch-size:end -->
dataset. The `--limit N` flag restricts the download to the first N assets for quick iteration.

### Stage 3: Extract

`extract.py` walks every downloaded asset directory and parses:

- **Physics payload** (`instances_physx.usda` preferred, falling back to Newton,
  MuJoCo, or generic `instances.usda`): header metadata, per-mesh mass/inertia/
  collision shape, joints, articulation, validation results, materials
- **Packaging JSON**: license, package ID, deploy date, SHA-256 hashes
- **Binary USD** (optional): `asset_info` from the default prim via `pxr.Usd`

Output: Parquet tables (`assets`, `meshes`, `materials`, `validation`).

### Stage 4: Aggregate

`aggregate.py` reads the Parquet tables and computes summary statistics: asset counts,
category distribution, variant coverage, articulation percentages, mass stats with
outlier flagging at the configured threshold, validation pass rates per FET feature,
top failing requirements, size distribution, and a growth timeline by deploy date.
Output: `data/stats.json`.

### Stage 5: Charts

`charts.py` generates matplotlib PNGs in NVIDIA green (#76b900): category bar
chart, mass histogram (log scale), size histogram (log scale), variant coverage,
validation pass rates, and cumulative growth over time.

### Stage 6: Build Card (Dataset Card Rendering)

`build_card.py` renders a **full HuggingFace dataset card** as Markdown with YAML front
matter, at-a-glance stats table, category breakdown, physics summary, heaviest/
lightest asset tables, variant coverage, validation results, growth timeline, usage
examples (Isaac Sim, usd-core Python, MuJoCo), BibTeX citation, and license info.
Output: `card/README.md` with 6 embedded chart PNGs.

### Stage 7: Publish

`publish.py` uploads the generated artifacts to HuggingFace. It publishes the
dataset card and Parquet tables as a HF dataset, and the static portal as a
HF Space. Requires a write-access `HF_TOKEN`.

```bash
python -m pipeline.publish --namespace thisisrick25 --what both
```

## Portal (Gradio - Legacy)

The Gradio portal (`portal/app.py`) provides an alternative dashboard for
exploring the catalog. It carries its own copy of the data in `portal/data/` for HF Space deployment.

Run locally:
```bash
python portal/app.py
```

## Testing

Run the full test suite from the repo root:

```bash
pytest
```

The test suite has <!-- generated-test-file-count:start -->12<!-- generated-test-file-count:end --> files covering every pipeline stage. Tests use
real USDA and JSON fixtures (a banana asset) from `tests/fixtures/` rather than
mocks, so they exercise the actual parsing logic. No additional dependencies beyond
`pyproject.toml` are needed.

## Contributing

1. Fork the repo and create a feature branch
2. Make your changes
3. Run `pytest` and confirm all tests pass
4. Open a pull request

The `data/` directory is gitignored and fully regenerable by running the
pipeline. Do not commit generated data files.

## License and attribution

Original source code in this repository—including the pipeline, portal application,
tests, and configuration—is licensed under the [MIT License](LICENSE).

[NVIDIA SimReady Assets](https://huggingface.co/datasets/nvidia/simready-assets) ©
NVIDIA Corporation is licensed under
[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
The upstream assets, thumbnails, and metadata, together with derived catalog content
such as dataset cards, charts, statistics, and Parquet/JSON exports, retain CC BY 4.0
terms. See [LICENSE-DATA](LICENSE-DATA) for the data license and attribution notice.

This project catalogs, parses, aggregates, visualizes, and presents upstream material;
these changes do not imply endorsement by NVIDIA. Third-party dependencies and
trademarks retain their respective licenses and rights.