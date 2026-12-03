(()=>{const CANON_ORIGIN="https://fortls.com";
const syncCanonical=()=>{const raw=location.pathname.replace(/\/index\.html$/i,"").replace(/\.html$/i,"").replace(/\/+$/,"");const clean=raw===""||raw==="/index"?"/":raw;const url=CANON_ORIGIN+clean;let c=document.querySelector('link[rel="canonical"]');if(!c){c=document.createElement("link");c.rel="canonical";document.head.appendChild(c)}if(c.getAttribute("href")!==url)c.setAttribute("href",url);let o=document.querySelector('meta[property="og:url"]');if(!o){o=document.createElement("meta");o.setAttribute("property","og:url");document.head.appendChild(o)}if(o.getAttribute("content")!==url)o.setAttribute("content",url)};
syncCanonical();
const GTM="GTM-P54LMMLJ",GA4="G-1X1ZLKFJ9S",CL="zbdjwrsl12",K="fortls-consent",DIRECT=false;
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});
const rd=()=>{try{const j=JSON.parse(localStorage.getItem(K));if(j&&Date.now()-j.t<31536e6)return j.v}catch(e){}return null};
const getConsent=()=>{try{if(localStorage.getItem("fortls_consent")==="granted")return"yes";if(localStorage.getItem("fortls_consent")==="denied")return"no"}catch(e){}return rd()};
const wr=v=>{try{localStorage.setItem(K,JSON.stringify({v:v,t:Date.now()}));localStorage.setItem("fortls_consent",v==="yes"?"granted":"denied")}catch(e){}};
let on=false;
const loadGA=()=>{on=true;gtag("consent","update",{analytics_storage:"granted"});
(function(w,d,s,l,i){w[l].push({"gtm.start":Date.now(),event:"gtm.js"});const f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=1;j.src="https://www.googletagmanager.com/gtm.js?id="+i;f.parentNode.insertBefore(j,f)})(window,document,"script","dataLayer",GTM);
if(DIRECT){gtag("js",new Date());gtag("config",GA4);const s=document.createElement("script");s.async=1;s.src="https://www.googletagmanager.com/gtag/js?id="+GA4;document.head.appendChild(s)}};
const loadCL=()=>{(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script",CL);window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"})};
const purge=()=>{const h=location.hostname,p=h.split(".").slice(-2).join(".");document.cookie.split(";").forEach(c=>{const n=c.split("=")[0].trim();if(!/^(_ga|_ga_.+|_gid|_gat.*|_clck|_clsk)$/.test(n))return;const x="=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";document.cookie=n+x;[h,"."+h,"."+p,p].forEach(d=>{document.cookie=n+x+";domain="+d})})};
const hasConsent=()=>{try{return localStorage.getItem("fortls_consent")==="granted"}catch(e){return false}};
const track=(ev,p)=>{if(!hasConsent())return;const payload=Object.assign({event:ev,page_path:location.pathname},p||{});window.dataLayer=window.dataLayer||[];window.dataLayer.push(payload);if(typeof window.clarity==="function"){window.clarity("event",ev);for(const k in p)window.clarity("set",k,String(p[k]))}};
document.addEventListener("click",e=>{const t=e.target.closest("a,button");if(!t)return;const pe=t.closest("[data-placement]"),pl=pe?pe.dataset.placement:t.closest("footer")?"footer":t.closest("header")?"header":"content";
if(t.dataset.copy||t.dataset.dl){const s=t.closest("section.tool");track(t.dataset.copy?"tool_copy":"tool_download",{tool_name:s?s.id:"unknown",placement:pl});return}
const h=(t.getAttribute("href")||"").trim();if(!h)return;
if(/^\/go\/(cloudways|vultr)(?:[/?#]|$)/i.test(h)){const partner=h.match(/^\/go\/(cloudways|vultr)/i)[1].toLowerCase();track("affiliate_click",{partner_name:partner,placement:pl});return}
if(/^\/go\/beehiiv(?:[/?#]|$)/i.test(h)||/^\/newsletter(?:[/?#]|$)/i.test(h)){track("newsletter_click",{destination:h,placement:pl});return}
if(/^\/go\/github-sponsors(?:[/?#]|$)/i.test(h)||/:\/\/github\.com/i.test(h)){track("github_sponsor_click",{destination:h,placement:pl});return}
if(/^\/go\/kofi(?:[/?#]|$)/i.test(h)||/ko-fi\.com/i.test(h)){track("kofi_click",{destination:h,placement:pl});return}
if(/^\/go\/paypal(?:[/?#]|$)/i.test(h)||/paypal\.me/i.test(h)){track("paypal_click",{destination:h,placement:pl});return}
if(/^\/go\/afternic(?:[/?#]|$)/i.test(h)){track("offer_click",{destination:"afternic",placement:pl});return}
if(/^\/downloads\/.+\S/i.test(h)||/\.pdf(?:[?#]|$)/i.test(h)){const fname=h.split("/").pop().split(/[?#]/)[0];track("file_download",{file_name:fname,file_category:t.dataset.category||(/\.pdf$/i.test(fname)?"cheat-sheet":"template"),placement:pl})}});
const cs=document.getElementById("cs");
if(cs)cs.onclick=e=>{e.preventDefault();gtag("consent","update",{analytics_storage:"denied"});purge();try{localStorage.removeItem(K);localStorage.removeItem("fortls_consent")}catch(x){}location.reload()};
const v=getConsent();
if(v==="yes"){try{localStorage.setItem("fortls_consent","granted")}catch(e){}loadGA();loadCL();return}
if(v==="no")return;
const b=document.createElement("div");b.className="consent";b.setAttribute("role","dialog");b.setAttribute("aria-label","Analytics consent");
b.innerHTML='<p>We use Google Analytics and Microsoft Clarity to improve FORTLS. Nothing loads unless you accept. <a href="/privacy">Privacy</a>.</p><button>Accept</button><button class="alt">Decline</button>';
document.body.appendChild(b);const [y,n]=b.querySelectorAll("button");
y.onclick=()=>{wr("yes");b.remove();loadGA();loadCL()};n.onclick=()=>{wr("no");b.remove()}})();
