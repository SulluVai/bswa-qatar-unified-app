/* BSWA Qatar V28 — install PWA controls and dynamic theme favicon. No backend access. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const supportsSW = 'serviceWorker' in navigator;
  const secure = location.protocol === 'https:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const osIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pendingPrompt = null;
  let installed = window.matchMedia?.('(display-mode: standalone)')?.matches || navigator.standalone === true;
  const en = () => document.documentElement.lang === 'en';
  const t = (bn, english) => en() ? english : bn;
  const button = $('bswaPwaInstallBtn');
  const headerButton = $('bswaPwaInstallHeader');
  const instructions = $('bswaPwaInstructions');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const favicon = $('bswaPwaFavicon');

  function updateTheme(){
    const dark = document.documentElement.dataset.theme === 'dark';
    if(metaTheme)metaTheme.content = dark ? '#0b2635' : '#f4f7f7';
    if(favicon)favicon.href = dark ? '/icons/bswa-dark-64.png' : '/icons/bswa-light-64.png';
  }
  function redraw(){
    if(!button||!instructions)return;
    const label = installed ? t('ইনস্টল করা হয়েছে','Installed') : t('অ্যাপ ইনস্টল করুন','Install App');
    button.textContent = label;
    button.disabled = !!installed;
    headerButton?.toggleAttribute('hidden',installed || !pendingPrompt);
    if(installed){
      instructions.textContent=t('অ্যাপটি ইনস্টল করা অবস্থায় চলছে।','The app is running in installed mode.');
    }else if(pendingPrompt){
      instructions.textContent=t('BSWA অ্যাপ ফোন বা কম্পিউটারে যুক্ত করতে ইনস্টল চাপুন।','Select Install to add BSWA to your device.');
    }else if(osIOS){
      instructions.textContent=t('iPhone/iPad: Safari-তে খুলে Share → Add to Home Screen নির্বাচন করুন।','iPhone/iPad: open in Safari and choose Share → Add to Home Screen.');
    }else{
      instructions.textContent=t('ব্রাউজারের মেনু থেকে Install App / Add to Home Screen নির্বাচন করুন।','Use your browser menu: Install app / Add to Home Screen.');
    }
  }
  async function requestInstall(){
    if(installed)return;
    if(pendingPrompt){
      const event=pendingPrompt;pendingPrompt=null;
      try { await event.prompt(); await event.userChoice; } catch(err){ console.info('BSWA install UI unavailable',err); }
      redraw();
    }else{
      redraw();
      // The browser's own menu must be used on iOS and non-prompt browsers.
      instructions?.scrollIntoView({block:'nearest',behavior:'smooth'});
    }
  }
  button?.addEventListener('click',requestInstall);
  headerButton?.addEventListener('click',requestInstall);
  window.addEventListener('beforeinstallprompt', event=>{
    event.preventDefault();pendingPrompt=event;redraw();
  });
  window.addEventListener('appinstalled',()=>{installed=true;pendingPrompt=null;redraw();});
  window.matchMedia?.('(display-mode: standalone)')?.addEventListener?.('change',event=>{installed=event.matches;redraw();});
  const watch=new MutationObserver(records=>{
    if(records.some(r=>r.attributeName==='data-theme')) updateTheme();
    if(records.some(r=>r.attributeName==='lang')) redraw();
  });
  watch.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','lang']});
  updateTheme();redraw();
  if(supportsSW&&secure){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(err=>console.warn('BSWA service worker registration unsuccessful:',err));
    },{once:true});
  }
})();
