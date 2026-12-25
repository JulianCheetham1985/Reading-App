/* Navigation guard for saved player links. Anonymous links remain reviewable.
   This is a static-site progression rule, not an authentication boundary. */
(() => {
  const level=document.currentScript.dataset.level;
  const player=new URLSearchParams(location.search).get('player');
  if(!player||level==='level1'||level==='arcade')return;
  let open=[];
  try {const value=JSON.parse(localStorage.getItem('ll.access.'+player)||'[]');if(Array.isArray(value))open=value;}catch(_){}
  if(open.includes(level))return;
  window.RQ_ENTRY_LOCKED=true;
  document.addEventListener('DOMContentLoaded',()=>{
    const app=document.getElementById('app');if(app)app.hidden=true;
    const panel=document.createElement('main');panel.style.cssText='max-width:520px;margin:12vh auto;padding:28px;color:#f4efe6;font:18px/1.7 Lexend,system-ui,sans-serif';
    panel.innerHTML='<h1>This world is still locked</h1><p>Open the family world picker to check your progress. The next world opens after 15 attempts in the previous level, with at least half right.</p><a href="../app.html" style="color:#f7d18c">Back to the world picker →</a>';
    document.body.appendChild(panel);panel.querySelector('a').focus();
  });
})();
