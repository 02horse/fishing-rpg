/* v91 hotfix: ★11~★15 어종/도감/입장 + 모바일 입력 복구 */
(() => {
  'use strict';
  const base = V80_BASE;
  const oldAreaLock = areaLock;
  areaLock = function (i) { if (i >= base && i < base + 5) return ''; return oldAreaLock(i); };

  GBAND.push(850, 1100, 1450, 1800);
  GRADES.push(
    { n:'초월의 입질',ic:'🪐',c:'#80deea',win:.36,dm:3.1 },
    { n:'용왕의 입질',ic:'🐉',c:'#80cbc4',win:.33,dm:3.45 },
    { n:'창세의 입질',ic:'🌌',c:'#ce93d8',win:.30,dm:3.8 },
    { n:'무한의 입질',ic:'✨',c:'#fff176',win:.27,dm:4.2 }
  );
  GSTAR_P.push(5.0, 6.2, 7.6, 9.2);

  const tierFish = [
    [
      ['태초의 대왕아귀',700,735,.22,4,'#6b536e',.72],
      ['심연 청새치',710,740,.18,4,'#3e7692',.16],
      ['고대 은상어',720,745,.2,4,'#8aabb8',.22],
      ['심해 황금참치',705,738,.25,4,'#d4a017',.26]
    ],
    [
      ['용왕의 붉바리',850,930,.16,4,'#d45b48',.42],
      ['천년 자바리',900,1010,.12,4,'#7c5845',.42],
      ['폭풍 대방어',870,980,.14,4,'#8fa8b0',.25],
      ['왕관 귀상어',940,1080,.1,4,'#728b9b',.2]
    ],
    [
      ['별빛 크라켄',1100,1220,.09,4,'#9b4c83',.55],
      ['은하 황새치',1150,1320,.08,4,'#79a9d5',.16],
      ['성운 개복치',1120,1280,.1,4,'#b4b8cb',.85],
      ['공허 심해아귀',1250,1440,.07,4,'#65517d',.72]
    ],
    [
      ['고대 해룡',1450,1580,.06,4,'#4c9b91',.4],
      ['용궁 황금잉어',1500,1650,.07,4,'#e4b93f',.38],
      ['심연의 백상아리',1550,1720,.05,4,'#a7c1d0',.22],
      ['천공 대왕오징어',1600,1790,.05,4,'#b36b9c',.58]
    ],
    [
      ['창세의 고래',1800,2200,.025,4,'#9ab8d2',.7],
      ['태초의 해신',1900,2350,.02,4,'#d5b76b',.42],
      ['무한의 크라켄',1850,2300,.02,4,'#9b4667',.6],
      ['심연의 별왕',2000,2400,.015,4,'#b7a8dc',.5]
    ]
  ];
  const tierDesc = [
    '700~849cm 태초 어종만 출현 · 해구의 고대종',
    '850~1099cm 용왕 등급 어종만 출현',
    '1100~1449cm 초월 어종만 출현',
    '1450~1799cm 창세 어종만 출현',
    '1800cm 이상 무한 등급 어종만 출현 · 최종 낚시터'
  ];
  tierFish.forEach((fish, i) => { S[base+i].fish=fish; S[base+i].desc=tierDesc[i]; });

  const bossRanges=[[760,840],[950,1090],[1250,1440],[1550,1790],[2400,3200]];
  BOSSES.forEach(b=>{if(b.spot>=base&&b.spot<base+5)b.cm=bossRanges[b.spot-base].slice();});

  const oldPickFish=pickFish;
  pickFish=function(){
    const r=oldPickFish.apply(this,arguments);
    if(r&&r.f&&spot>=base&&spot<base+5&&!r.f.special){
      const grade=10+(spot-base),min=GBAND[grade],next=GBAND[grade+1],before=r.grade;
      r.cm=Math.max(min,Math.round(r.cm));
      if(next!=null)r.cm=Math.min(next-1,r.cm);
      r.grade=grade;
      if(!r.boss&&before!==grade){let E=null;try{E=envBonus();}catch(_){}r.dm=GRADES[grade].dm*((E&&E.diff)||1);}
    }
    return r;
  };

  const oldStarTargets=starTargets;
  starTargets=function(i){
    if(i>=base&&i<base+5){const out=Array.from({length:GRADES.length},()=>[]);out[10+(i-base)]=S[i].fish.filter(f=>f&&!f.special);return out;}
    const out=oldStarTargets(i),last=GRADES.length-1;
    if(out[last])out[last]=out[last].filter(f=>calcGrade(f,Math.round(f[2]*1.15))>=last);
    if(out[10])S[i].fish.forEach(f=>{if(f&&f.g11&&!f.special&&!out[10].includes(f))out[10].push(f);});
    return out;
  };

  starDetails=function(s){
    const i=S.indexOf(s);
    if(s.secret&&(state.aff[s.secret]||0)<SECRET_AFF)return '';
    const T=starTargets(i),cols=['#b0bec5','#81c784','#aed581','#4fc3f7','#ffb74d','#ff8a65','#ff5252','#e040fb','#ffd700','#00e5ff','#fff59d','#80deea','#80cbc4','#ce93d8','#fff176'];
    return '<details style="margin:4px 0"><summary style="cursor:pointer;color:#ffe082;font-size:12px">⭐ 별 1~15 대상어종 보기 · 별 = 크기</summary>'+
      T.map((a,k)=>'<div style="font-size:11.5px;color:'+cols[k]+';margin-top:2px"><b style="display:inline-block;min-width:38px">★ '+(k+1)+'</b> <span style="opacity:.75">('+gBand(k)+')</span> '+(a.length?a.map(f=>known(i,f[0])||f[4]<4?f[0]:'???').join(' · '):'-')+'</div>').join('')+'</details>';
  };

  if(!WEBGL_INIT_ERROR&&renderer.domElement&&renderer.domElement.addEventListener){
    renderer.domElement.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      if(document.getElementById('webgl-recover-screen'))return;
      const o=document.createElement('div');o.id='webgl-recover-screen';
      o.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(5,18,28,.96);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:12px;font-weight:800';
      o.innerHTML='<div style="font-size:24px">🎣 그래픽 연결이 끊어졌어요</div><div style="font-size:14px;line-height:1.7">모바일 브라우저가 그래픽 메모리를 회수했어요.<br>저장 데이터는 유지되며 다시 연결할 수 있어요.</div><button style="padding:13px 24px;border:0;border-radius:12px;background:#4fc3f7;color:#06202e;font-weight:900;font-size:16px">다시 연결</button>';
      o.querySelector('button').onclick=()=>location.reload();document.body.appendChild(o);
    });
  }

  if(typeof PointerEvent==='undefined'&&typeof actBtn!=='undefined'){
    actBtn.addEventListener('touchstart',e=>{e.preventDefault();if(!held)pressAction();},{passive:false});
    actBtn.addEventListener('touchend',e=>{e.preventDefault();if(held)releaseAction();},{passive:false});
    actBtn.addEventListener('touchcancel',()=>{if(held&&ph!=='charge')releaseAction();},{passive:true});
  }
  console.info('[v91] top-tier fishing and mobile recovery patch loaded');
})();