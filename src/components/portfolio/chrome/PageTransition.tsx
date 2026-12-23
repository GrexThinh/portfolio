// First-visit loader and the blue scan-line page transition.
// The inline script must run before the overlay paints, so it sits in front of it in the server HTML.

import { InlineScript } from "./InlineScript";
import { Loader } from "./Loader";
import "./PageTransition.css";

const BOOT = `(function(){try{var h=document.documentElement,p=location.pathname;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var f=sessionStorage.getItem('sh-pt');if(f){var t='';try{t=JSON.parse(f).p||''}catch(x){}var n=function(x){return x.replace(/\\/+$/,'')||'/'};if(!t||n(t)===n(p)){h.classList.add('shl-arrive','sh-hold-pt');setTimeout(function(){if(!window.__shlRun)h.classList.remove('shl-arrive','sh-hold-pt')},3000);return}}if(window.__shlDone)return;if(sessionStorage.getItem('sh-loaded'))return;h.classList.add('shl-go','sh-hold-ld');setTimeout(function(){if(!window.__shlRun)h.classList.remove('shl-go','sh-hold-ld')},5000)}catch(e){}})()`;

export function PageTransition() {
  return (
    <>
      <InlineScript html={BOOT} />
      <Loader />
    </>
  );
}
