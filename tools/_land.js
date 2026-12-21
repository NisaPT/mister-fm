// v184: nos testes de ecrã vertical (390x844, 360x640) desliga o aviso «põe na horizontal» (localStorage mfm_portrait=1). Uso: require('./_land'); logo a seguir a require('playwright').
const { chromium } = require('playwright'); const lau = chromium.launch.bind(chromium); const S = "try{localStorage.setItem('mfm_portrait','1')}catch(e){}";
chromium.launch = async (...a) => { const b = await lau(...a), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (o) => { const c = await nc(o); await c.addInitScript(S); return c; };
  b.newPage = async (o) => { const p = await np(o); await p.addInitScript(S); return p; }; return b; };
