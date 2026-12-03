(()=>{const $=i=>document.getElementById(i),list=v=>v.split(/\n|,/).map(s=>s.trim()).filter(Boolean);
const B=["autocomplete_no_prefix", "autocomplete_no_snippets", "autocomplete_name_only", "lowercase_intrinsics", "use_signature_help", "variable_hover", "hover_signature", "enable_code_actions", "symbol_skip_mem", "incremental_sync", "preserve_keyword_order", "debug_log"],ARR=["source_dirs","ext_source_dirs","excl_paths","excl_suffixes","incl_suffixes","pp_suffixes","include_dirs"];
const T={pp_defs:"object",nthreads:"number",max_line_length:"number",max_comment_line_length:"number",hover_language:"string",config:"string",notify_init:"boolean",disable_diagnostics:"boolean"};
ARR.forEach(k=>T[k]="array");B.forEach(k=>T[k]="boolean");
const strip=s=>{let o="",q=0,i=0;while(i<s.length){const c=s[i],n=s[i+1];if(q){o+=c;if(c==="\\"){o+=n||"";i++}else if(c==='"')q=0}else if(c==='"'){q=1;o+=c}else if(c==="/"&&n==="/"){while(i<s.length&&s[i]!=="\n")i++;continue}else if(c==="/"&&n==="*"){i+=2;while(i<s.length&&!(s[i]==="*"&&s[i+1]==="/"))i++;i++}else o+=c;i++}return o};
const gen=()=>{if(!$("g-out"))return;const o={};[["source_dirs","g-src"],["ext_source_dirs","g-ext"],["excl_paths","g-exp"],["excl_suffixes","g-exs"],["include_dirs","g-inc"]].forEach(([k,id])=>{const l=list($(id).value);if(l.length)o[k]=l});B.forEach(k=>{if($("b-"+k).checked)o[k]=true});if($("g-size").value)o.nthreads=+$("g-size").value;$("g-out").value=JSON.stringify(o,null,2)+"\n"};
const q=s=>'"'+s.replace(/\\/g,"\\\\").replace(/"/g,'\\"')+'"',g=i=>$(i).value.trim();
const fpm=()=>{if(!$("f-out"))return;let o="name = "+q(g("f-name")||"my_project")+"\nversion = "+q(g("f-ver")||"0.1.0")+"\n";[["license","f-lic"],["author","f-au"],["maintainer","f-mt"]].forEach(([k,i])=>{if(g(i))o+=k+" = "+q(g(i))+"\n"});
o+="\n[build]\nauto-executables = "+$("f-ae").checked+"\nauto-tests = "+$("f-at").checked+"\nauto-examples = "+$("f-ax").checked+"\n";if($("f-lib").checked)o+="\n[install]\nlibrary = true\n";
o+='\n[fortran]\nimplicit-typing = false\nimplicit-external = false\nsource-form = "free"\n';const d=list($("f-dep").value.replace(/\n/g,",").replace(/,\s*(?=\S)/g,"\n")).map(l=>l.split(/\s+/)).filter(a=>a[0]);
if(d.length){o+="\n[dependencies]\n";d.forEach(a=>{o+=a[0]+" = "+(a[1]?"{ git = "+q(a[1])+" }":'"*"')+"\n"})}$("f-out").value=o};
const lint=()=>{const s=$("l-out");let j;try{j=JSON.parse(strip($("l-in").value))}catch(e){s.className="bad";s.textContent="Invalid JSON: "+e.message;return null}
if(!j||typeof j!=="object"||Array.isArray(j)){s.className="bad";s.textContent="Top level must be a JSON object.";return null}const m=[];
for(const[k,v]of Object.entries(j)){const t=T[k];if(!t){m.push('? "'+k+'" is not in this tool\'s list (a typo, or an option from a newer fortls).');continue}const a=Array.isArray(v)?"array":v===null?"null":typeof v;if(a!==t)m.push('! "'+k+'" should be '+t+", found "+a+".")}
s.className=m.length?"warn":"ok";s.textContent=m.length?m.join("\n"):"Valid syntax; all keys recognised with the expected types.";return j};
const vsc=()=>{if(!$("v-out"))return;const o={};if(g("v-path")&&g("v-path")!=="fortls")o["fortran.fortls.path"]=g("v-path");o["fortran.linter.compiler"]=$("v-cc").value;const i=list($("v-inc").value);if(i.length)o["fortran.linter.includePaths"]=i;const d=list($("v-dir").value);if(d.length)o["fortran.fortls.directories"]=d;o["fortran.formatting.formatter"]=$("v-fmt").value;if($("v-sync").checked)o["fortran.fortls.incrementalSync"]=true;$("v-out").value=JSON.stringify(o,null,2)+"\n"};
const flash=(id,t)=>{const s=$("g-st")||$("l-out");const o=s.textContent;s.textContent=t;setTimeout(()=>{s.textContent=o},1200)};
document.addEventListener("input",()=>{gen();fpm();vsc()});document.addEventListener("change",()=>{gen();fpm();vsc()});
document.addEventListener("click",e=>{const t=e.target;if(t.dataset.copy){const v=$(t.dataset.copy).value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>flash(0,"Copied."),()=>{$(t.dataset.copy).select();document.execCommand("copy")})}
if(t.dataset.dl){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$(t.dataset.dl).value],{type:"text/plain"}));a.download=t.dataset.name;a.click();URL.revokeObjectURL(a.href)}
if(t.id==="l-go")lint();if(t.id==="l-fmt"){const j=lint();if(j)$("l-in").value=JSON.stringify(j,null,2)+"\n"}});
gen();fpm();vsc()})();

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
        out.value = `${compiler} ${flags.join(" ")} main.f90 -o app\n\n# FPM command:\nfpm build --compiler ${compiler} --flag "${flags.join(" ")}"`;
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
        ].filter(Boolean).join("\n");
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
        if (!/^\s*name\s*=\s*["'][a-zA-Z0-9_-]+["']/m.test(txt)) {
          issues.push("Error: Missing or invalid top-level `name = \"package_name\"`");
        }
        if (!/^\s*version\s*=\s*["']\d+\.\d+\.\d+["']/m.test(txt)) {
          issues.push("Warning: Missing SemVer `version = \"0.1.0\"`");
        }
        if (!/^\s*license\s*=\s*["'][^"']+["']/m.test(txt)) {
          issues.push("Warning: Missing SPDX `license = \"MIT\"`");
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

