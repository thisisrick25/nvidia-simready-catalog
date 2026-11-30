from pipeline.build_card import (
    README_FETCH_SIZE_END,
    README_FETCH_SIZE_START,
    README_FINDINGS_END,
    README_FINDINGS_START,
    README_INVENTORY_END,
    README_INVENTORY_START,
    README_PIPELINE_MODULES_END,
    README_PIPELINE_MODULES_START,
    README_SUMMARY_END,
    README_SUMMARY_START,
    README_TEST_FILES_END,
    README_TEST_FILES_START,
    render_card,
    render_readme_findings,
    render_readme_inventory,
    render_readme_summary,
    update_root_readme,
)


def _stats():
    return {
        "as_of": "2026-10-27",
        "n_assets": 2576,
        "n_ok": 2570,
        "n_parse_errors": 3,
        "n_no_payloads": 3,
        "total_size_gb": 472.0,
        "n_files": 40000,
        "category_counts": {"props_food": 1200, "props_medical": 800},
        "n_categories": 12,
        "asset_type_counts": {"prop": 2400, "robot": 176},
        "variant_counts": {"PhysX": 2500, "MuJoCo": 2400, "Newton": 2300},
        "articulated_count": 300,
        "articulated_pct": 11.6,
        "mass_stats": {"min": 0.01, "median": 2.0, "mean": 40.0, "max": 900.0, "n": 2500},
        "mass_outlier_threshold_kg": 5000.0,
        "mass_outliers_count": 22,
        "heaviest10": [["engineAssembly_v6_a01", 900.0]],
        "lightest10": [["food_produce_banana_m01", 0.20842493]],
        "validation_profile_counts": {"Robotics-Prop": 2500},
        "validation_feature_rates": {"FET000_CORE": [2400, 2500]},
        "validation_pass_rate": 71.2,
        "failing_requirements_top": [
            ["RB.MB.001", 500],
            ["AA.001", 400],
            ["VM.MDL.001", 300],
        ],
        "approximation_counts": {"sdf": 1800, "convexHull": 400},
        "size_mb_stats": {"median": 7.13, "mean": 183.0, "max": 79000.0},
        "packaged_date_min": "2026-09-01",
        "packaged_date_max": "2026-10-27",
        "growth_by_date": {"2026-10-27": 2576},
    }


def test_render_card_structure():
    md = render_card(_stats())
    assert md.startswith("---\n")
    assert "license: cc-by-4.0" in md
    assert "nvidia/simready-assets" in md
    assert "2,576" in md
    assert "472 GB" in md
    assert "payloads" in md
    assert "CC-BY-4.0" in md
    assert "assets/categories.png" in md
    assert "simready-foundation" in md


def test_render_card_handles_sparse_stats():
    md = render_card({"as_of": "2026-10-27", "n_assets": 0, "n_ok": 0,
                     "n_parse_errors": 0, "n_no_payloads": 0, "total_size_gb": 0,
                     "n_files": 0, "category_counts": {}, "n_categories": 0,
                     "asset_type_counts": {}, "variant_counts": {},
                     "articulated_count": 0, "articulated_pct": 0,
                     "mass_stats": None, "heaviest10": [], "lightest10": [],
                     "validation_profile_counts": {},
                     "validation_feature_rates": {}, "validation_pass_rate": None,
                     "failing_requirements_top": [], "approximation_counts": {},
                     "size_mb_stats": None, "packaged_date_min": None,
                     "packaged_date_max": None, "growth_by_date": {}})
    assert "n/a" in md


def test_render_readme_findings_uses_current_stats():
    findings = render_readme_findings(_stats())

    assert "**2,576 assets** across **12 taxonomy groups**" in findings
    assert "PhysX 2,500**, **MuJoCo 2,400**, **Newton 2,300**" in findings
    assert "Median mass **2 kg**; 22 exceed 5,000 kg" in findings
    assert "RB.MB.001, AA.001, VM.MDL.001" in findings
    assert "2026-09-01 to 2026-10-27" in findings


def test_render_readme_summary_uses_current_stats():
    assert render_readme_summary(_stats()) == (
        "472 GB dataset of 2,576 simulation-ready 3D models "
        "for robotics and Physical AI."
    )


def test_render_readme_inventory_uses_current_file_count():
    assert "**40,000 files**" in render_readme_inventory(_stats())


def test_update_root_readme_replaces_only_generated_section(tmp_path):
    readme_path = tmp_path / "README.md"
    (tmp_path / "pipeline").mkdir()
    (tmp_path / "tests").mkdir()
    (tmp_path / "pipeline" / "one.py").touch()
    (tmp_path / "pipeline" / "two.py").touch()
    (tmp_path / "tests" / "test_one.py").touch()
    readme_path.write_text(
        f"Intro\n{README_SUMMARY_START}old summary{README_SUMMARY_END}\n\n"
        f"{README_INVENTORY_START}old inventory{README_INVENTORY_END}\n"
        f"full dataset: {README_FETCH_SIZE_START}old size{README_FETCH_SIZE_END}\n"
        f"pipeline modules: {README_PIPELINE_MODULES_START}old modules"
        f"{README_PIPELINE_MODULES_END}\n"
        f"test files: {README_TEST_FILES_START}old tests{README_TEST_FILES_END}\n"
        f"## Key Findings\n{README_FINDINGS_START}\nold findings\n"
        f"{README_FINDINGS_END}\n\n## Next section\nKeep this.\n",
        encoding="utf-8",
    )

    update_root_readme(_stats(), readme_path)
    updated = readme_path.read_text(encoding="utf-8")

    assert "old summary" not in updated
    assert "472 GB dataset of 2,576 simulation-ready 3D models" in updated
    assert "**40,000 files**" in updated
    assert f"full dataset: {README_FETCH_SIZE_START}472 GB" in updated
    assert f"pipeline modules: {README_PIPELINE_MODULES_START}2" in updated
    assert f"test files: {README_TEST_FILES_START}1" in updated
    assert "old findings" not in updated
    assert "**2,576 assets** across **12 taxonomy groups**" in updated
    assert "## Next section\nKeep this." in updated
