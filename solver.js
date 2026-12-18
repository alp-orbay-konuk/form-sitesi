export const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Bir formu sadece çözülebilir şekilde gösterir (düzenleme yok).
export function renderSolver(app,S,imgs={}){
  let ans={};
  const qs=Array.isArray(S.qs)?S.qs:[];
  const IM=imgs||{};
  // Soru resmi kaynağı: önce Firestore resmi (data URL), yoksa https link.
  const srcOf=q=>{
    const d=q.img&&Object.prototype.hasOwnProperty.call(IM,q.img)?IM[q.img]:'';
    if(typeof d==='string'&&d.startsWith('data:image/'))return d;
    const u=String(q.imgUrl==null?'':q.imgUrl).trim();
    return /^https:\/\//i.test(u)?u:'';
  };
  // Yüklenemeyen resimler gizlenir (inline onerror yok). Dinleyici app başına bir kez eklenir.
  if(!app.dataset.imgErr){
    app.dataset.imgErr='1';
    app.addEventListener('error',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('qimg'))e.target.hidden=true},true);
  }
  document.documentElement.style.setProperty('--ac',S.accent||'#4f46e5');
  function render(){
    let h=`<div class="card head"><div class="t">${esc(S.title)}</div>${S.desc?`<p>${esc(S.desc)}</p>`:''}</div>`;
    if(!qs.length){app.innerHTML=h+'<div class="empty">Bu formda henüz soru yok.</div>';return}
    let done=0,right=0;
    qs.forEach((q,i)=>{
      const a=ans[q.id],ok=a&&a===q.correct;
      if(a){done++;if(ok)right++}
      const btn=(v,t)=>`<button data-act="a" data-v="${v}" ${a?'disabled':''} class="${a===v?'pick '+(ok?'ok':'bad'):''} ${a&&v===q.correct?'right':''}">${esc(t)}</button>`;
      const src=srcOf(q);
      h+=`<div class="card" data-i="${i}">${src?`<img class="qimg" src="${esc(src)}" alt="Soru ${i+1} resmi" referrerpolicy="no-referrer" loading="lazy">`:''}<p class="q">${i+1}. ${esc(q.text)}</p><div class="ans">${btn('yes',q.yes)}${btn('no',q.no)}</div>`;
      if(a){
        h+=`<div class="fb ${ok?'ok':'bad'}">${esc(ok?S.okMsg:S.badMsg)}</div>`;
        if(q.info&&String(q.info).trim())h+=`<div class="info"><b>Bilgi:</b> ${esc(q.info)}</div>`;
      }
      h+='</div>';
    });
    if(done===qs.length)h+=`<div class="card"><div class="big">${right} / ${qs.length}</div><p class="sc">Form tamamlandı.</p><button class="pri" data-act="again">Baştan başla</button></div>`;
    else h+=`<p class="sc">Cevaplanan: ${done} / ${qs.length} · Doğru: ${right}</p>`;
    app.innerHTML=h;
  }
  app.onclick=e=>{
    const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
    if(b.dataset.act==='a'){ans[qs[+b.closest('[data-i]').dataset.i].id]=b.dataset.v;render()}
    else if(b.dataset.act==='again'){ans={};render();scrollTo(0,0)}
  };
  render();
}
