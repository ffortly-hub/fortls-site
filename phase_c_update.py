#!/usr/bin/env python3
"""
FORTLS Phase C Updater
Run after build.py and extra.py to append the 4 new browser tools,
generate the 8 evergreen SEO guides, and sync blog.html, sitemap.xml, and feed.xml.
"""

from pathlib import Path
from datetime import datetime, timezone
import re

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "ROOT"
BLOG_DIR = SITE / "blog"
TOOLS_SRC = ROOT / "fortls-tools" / "src" / "tools.js"
TOOLS_SITE = SITE / "assets" / "js" / "tools.js"

TODAY = "2026-11-25"
RFC_DATE = "Wed, 25 Nov 2026 12:00:00 +0000"

# ---------------------------------------------------------
# 1. APPEND 4 NEW TOOLS TO tools.js
# ---------------------------------------------------------
NEW_TOOLS_JS = """
/* === FORTLS Phase C Tools === */
(function () {
  function trackEvent(name, params) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name, page_path: location.pathname }, params || {}));
    if (typeof window.clarity === "function") {
      window.clarity("event", name);
    }
  }

  function bindToolUI() {
    const flagBtn = document.getElementById("btn-build-flags");
    if (flagBtn) {
      flagBtn.addEventListener("click", () => {
        const compiler = document.getElementById("cf-compiler").value;
        const profile = document.getElementById("cf-profile").value;
        const std = document.getElementById("cf-std").value;
        const omp = document.getElementById("cf-omp").checked;
        const warn = document.getElementById("cf-warn").checked;
        const bounds = document.getElementById("cf-bounds").checked;
        const flags = [];

        if (compiler === "gfortran") {
          if (std !== "default") flags.push("-std=" + std);
          if (profile === "debug") flags.push("-O0", "-g", "-fbacktrace");
          if (profile === "release") flags.push("-O3", "-march=native", "-flto");
          if (profile === "profile") flags.push("-O2", "-g", "-pg");
          if (warn) flags.push("-Wall", "-Wextra", "-Wpedantic", "-fimplicit-none");
          if (bounds) flags.push("-fcheck=all", "-ffpe-trap=invalid,zero,overflow");
          if (omp) flags.push("-fopenmp");
        } else {
          if (std !== "default") flags.push("-stand:" + std);
          if (profile === "debug") flags.push("-O0", "-g", "-traceback");
          if (profile === "release") flags.push("-O3", "-xHost", "-ipo");
          if (profile === "profile") flags.push("-O2", "-g", "-profile-functions");
          if (warn) flags.push("-warn", "all", "-implicitnone");
          if (bounds) flags.push("-check", "all", "-fpe0");
          if (omp) flags.push("-qopenmp");
        }

        const out = document.getElementById("cf-output");
        out.value = `${compiler} ${flags.join(" ")} main.f90 -o app\\n\\n# FPM command:\\nfpm build --compiler ${compiler} --flag "${flags.join(" ")}"`;
      });
    }

    const ciBtn = document.getElementById("btn-build-ci");
    if (ciBtn) {
      ciBtn.addEventListener("click", () => {
        const os = document.getElementById("ci-os").value;
        const compiler = document.getElementById("ci-compiler").value;
        const runTest = document.getElementById("ci-test").checked;
        const yaml = [
          "name: Fortran CI",
          "on: [push, pull_request]",
          "jobs:",
          "  build:",
          `    runs-on: ${os}`,
          "    steps:",
          "      - uses: actions/checkout@v4",
          "      - uses: fortran-lang/setup-fpm@v4",
          "        with:",
          `          compiler: ${compiler}`,
          `      - run: fpm build --compiler ${compiler}`,
          runTest ? `      - run: fpm test --compiler ${compiler}` : ""
        ].filter(Boolean).join("\\n");
        document.getElementById("ci-output").value = yaml;
      });
    }

    const optBtn = document.getElementById("btn-opt-fortls");
    if (optBtn) {
      optBtn.addEventListener("click", () => {
        const raw = document.getElementById("opt-input").value;
        const out = document.getElementById("opt-output");
        try {
          const obj = JSON.parse(raw);
          ["nthreads", "symbol_skip_mem", "use_signature_help"].forEach(k => delete obj[k]);
          const defaults = [".git", "build", "_build", ".fpm"];
          obj.excl_paths = Array.from(new Set([...(Array.isArray(obj.excl_paths) ? obj.excl_paths : []), ...defaults]));
          if (!Array.isArray(obj.source_dirs) || !obj.source_dirs.length) obj.source_dirs = ["src"];
          out.value = JSON.stringify(obj, null, 2);
        } catch (err) {
          out.value = "Invalid JSON: " + err.message;
        }
      });
    }

    const fpmBtn = document.getElementById("btn-val-fpm");
    if (fpmBtn) {
      fpmBtn.addEventListener("click", () => {
        const txt = document.getElementById("fpm-input").value;
        const issues = [];
        if (!/^\\s*name\\s*=\\s*["'][a-zA-Z0-9_-]+["']/m.test(txt)) {
          issues.push("Error: Missing or invalid top-level `name = \\"package_name\\"`");
        }
        if (!/^\\s*version\\s*=\\s*["']\\d+\\.\\d+\\.\\d+["']/m.test(txt)) {
          issues.push("Warning: Missing SemVer `version = \\"0.1.0\\"`");
        }
        if (!/^\\s*license\\s*=\\s*["'][^"']+["']/m.test(txt)) {
          issues.push("Warning: Missing SPDX `license = \\"MIT\\"`");
        }
        document.getElementById("fpm-output").textContent = issues.length
          ? issues.join(" | ")
          : "Valid fpm.toml manifest structure.";
      });
    }

    document.querySelectorAll("[data-phasec-copy]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("data-phasec-copy"));
        if (!target) return;
        navigator.clipboard.writeText(target.value || target.textContent);
        trackEvent("tool_copy", { tool_name: btn.getAttribute("data-tool-name") });
      });
    });

    document.querySelectorAll("[data-phasec-download]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("data-phasec-download"));
        const filename = btn.getAttribute("data-filename") || "output.txt";
        if (!target) return;
        const blob = new Blob([target.value || target.textContent], { type: "text/plain;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        trackEvent("tool_download", { tool_name: btn.getAttribute("data-tool-name"), output_filename: filename });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindToolUI);
  } else {
    bindToolUI();
  }
})();
"""

def update_tools_js():
    for path in (TOOLS_SRC, TOOLS_SITE):
        if path.exists():
            content = path.read_text(encoding="utf-8")
            if "FORTLS Phase C Tools" not in content:
                path.write_text(content.rstrip() + "\n" + NEW_TOOLS_JS, encoding="utf-8")
                print(f"[OK] Updated {path}")

# ---------------------------------------------------------
# 2. INJECT 4 TOOL CARDS INTO site/tools.html
# ---------------------------------------------------------
PHASE_C_TOOLS_HTML = """
<section id="compiler-flags" class="card" style="margin-top:2rem;">
  <h2>Compiler Flags Builder (gfortran &amp; ifx)</h2>
  <p>Generate debug, release, and OpenMP compiler flags for CLI builds and FPM.</p>
  <div style="display:grid;gap:0.75rem;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin:1rem 0;">
    <label>Compiler <select id="cf-compiler"><option value="gfortran">gfortran</option><option value="ifx">ifx (Intel)</option></select></label>
    <label>Profile <select id="cf-profile"><option value="debug">Debug</option><option value="release">Release</option><option value="profile">Profiling</option></select></label>
    <label>Standard <select id="cf-std"><option value="default">Default</option><option value="f2008">Fortran 2008</option><option value="f2018">Fortran 2018</option></select></label>
  </div>
  <div style="display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:1rem;">
    <label><input type="checkbox" id="cf-warn" checked> Strict warnings</label>
    <label><input type="checkbox" id="cf-bounds" checked> Runtime bounds &amp; FPE checks</label>
    <label><input type="checkbox" id="cf-omp"> Enable OpenMP</label>
  </div>
  <button type="button" id="btn-build-flags">Generate flags</button>
  <textarea id="cf-output" rows="4" readonly style="width:100%;margin-top:0.75rem;font-family:monospace;"></textarea>
  <div style="display:flex;gap:0.75rem;margin-top:0.5rem;flex-wrap:wrap;">
    <button type="button" data-phasec-copy="cf-output" data-tool-name="compiler-flags-builder">Copy</button>
    <button type="button" data-phasec-download="cf-output" data-filename="compiler-flags.txt" data-tool-name="compiler-flags-builder">Download</button>
    <a href="/blog/gfortran-flags-debug-and-release">Guide: gfortran Flags →</a>
  </div>
</section>

<section id="github-actions" class="card" style="margin-top:2rem;">
  <h2>GitHub Actions CI Generator</h2>
  <p>Create a ready-to-use <code>.github/workflows/ci.yml</code> workflow using <code>setup-fpm</code>.</p>
  <div style="display:grid;gap:0.75rem;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin:1rem 0;">
    <label>Runner OS <select id="ci-os"><option value="ubuntu-latest">ubuntu-latest</option><option value="macos-latest">macos-latest</option><option value="windows-latest">windows-latest</option></select></label>
    <label>Compiler <select id="ci-compiler"><option value="gcc">gfortran (gcc)</option><option value="intel">Intel Fortran (ifx)</option></select></label>
    <label style="align-self:end;"><input type="checkbox" id="ci-test" checked> Run <code>fpm test</code></label>
  </div>
  <button type="button" id="btn-build-ci">Generate workflow</button>
