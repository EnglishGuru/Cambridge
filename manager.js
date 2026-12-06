(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'book',safe=n=>n.replace(/[^\w.\-]+/g,'_');
const b64=s=>btoa(unescape(encodeURIComponent(s))),b64buf=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),r2=v=>Math.round(v*100)/100,isAbs=u=>/^https?:/.test(u||'');
const C=window.CFG||{},G={o:C.owner||location.hostname.split('.')[0],r:C.repo||location.pathname.split('/')[1]||'',b:C.branch||'main',t:'',m:''};
const KINDS={circle:{n:'Hotspot',i:'◯',box:1,col:'#e5173f',h:'Drag a shape around the correct option (or just click to place one).'},blank:{n:'Blank',i:'👁',col:'#0a7a2f',h:'Click on the blank where the answer word should appear.'},note:{n:'Answer',i:'💬',col:'#ffb400',h:'Click just after the question. The full answer shows in a small bubble.'},audio:{n:'Audio',i:'🎧',col:'#e8c46a',h:'Click on the headphone icon in the book.'},video:{n:'Video',i:'▶',box:1,col:'#e8c46a',h:'Drag a rectangle over “Watch this!”.'},
 question:{n:'Question',i:'❓',col:'#e8710a',h:'Click where the question button should appear, then write the question on the right.'},
 popup:{n:'Image popup',i:'🖼',col:'#17a05a',h:'Click where the picture button should appear, then upload the image on the right.'},
 flash:{n:'Flashcards',i:'🗂',col:'#7a4cd8',h:'Click where the flashcards button should appear, then type the cards on the right.'},
 shape:{n:'Shape',i:'⬜',box:1,col:'#e5173f',h:'Drag to draw a rectangle, ellipse or arrow on the page.'},
 text:{n:'Text',i:'🅣',box:1,col:'#12263a',h:'Drag a box, then type the text on the right.'},
 btn:{n:'Button',i:'🔘',col:'#1769ff',h:'Click where the button should appear, then set its text and action on the right.'},
 link:{n:'Match line',i:'🔗',col:'#17a05a',h:'Drag a line from one item to the item it matches. Students will connect the same two dots.'},
 target:{n:'Tap target',i:'🎯',box:1,col:'#17a05a',h:'Drag a box around a correct item that students should find and tap.'}};
const GL={target:'🎯',note:'💬',audio:'🎧',video:'▶',question:'❓',popup:'🖼',flash:'🗂'},DEFBOX={circle:[16,4],video:[16,4],shape:[16,8],text:[26,6]};
function initKind(h){const k=h.k;if(k=='btn'){if(h.a==null)h.a='Button';if(!h.act)h.act='text'}if(k=='question'&&!h.q)h.q={type:'mcq',t:'',opts:['','','',''],ok:0,ex:''};if(k=='flash'&&!h.cards)h.cards=[];if(k=='shape'&&!h.sh)h.sh='rect';if(k=='text'&&h.a==null)h.a='Your text'}
let sb,L,onClose,root,dirty=false,saving=false,tm,hist=[],redoS=[],clip=null;
const S={step:3,tbx:'el',preset:null,b:0,u:0,p:0,set:new Set(),tool:'select',zoom:1,prev:false,tab:'gen',dev:'desk'};Object.defineProperty(S,'sel',{get(){return this.set.size==1?[...this.set][0]:-1},set(v){this.set=v<0?new Set():new Set([v])}});
const BK=()=>L.books[S.b],UN=()=>BK()&&BK().units[S.u],PG=()=>UN()&&UN().pages[S.p],HS=()=>PG()?PG().hs:[];

const CSS=`
#mg{position:fixed;inset:0;z-index:50;background:#eef3f8;color:#12263a;font:14px/1.4 system-ui,Segoe UI,Tahoma,sans-serif;display:flex;flex-direction:column}
#mg *{box-sizing:border-box}#mg button:not(.h){font:inherit;cursor:pointer}#lay{touch-action:none}
#mg header{height:60px;background:#fff;border-bottom:1px solid #dfe7ee;display:flex;align-items:center;gap:10px;padding:0 14px;flex:none}
.brand{display:flex;align-items:center;gap:10px}.brand .lg2{width:40px;height:40px;border-radius:50%;background:#6d3fd1;color:#fff;display:flex;align-items:center;justify-content:center;font-size:19px}.brand b{display:block;font-size:17px;color:#14284d}.brand small{color:#6b7f8f;font-size:12px}
#mg .sp{flex:1}#mg header select{width:210px;padding:7px 10px;border:1px solid #cfdae4;border-radius:10px;font-weight:600}
.pill{padding:5px 12px;border-radius:99px;font-size:12.5px;background:#e8eef3;color:#4b6073;white-space:nowrap}.pill.saved{background:#dff5e6;color:#17803d}.pill.saving,.pill.dirty{background:#fff2cf;color:#9a6a00}.pill.error{background:#fde2e2;color:#b42323}
.gh{background:#fff;border:1px solid #cfdae4;color:#12263a;border-radius:10px;padding:7px 12px}.gh:hover{background:#eef4f8}.gh.dg,.pr.dg{color:#c63b3b}.gh.wide{width:100%;margin-top:6px}
.pr{background:#1565e8;border:0;color:#fff;border-radius:10px;padding:9px 16px;font-weight:700}.pr.dg{background:#d64545;color:#fff}
.body{flex:1;min-height:0;display:grid;grid-template-columns:292px 1fr 330px}
aside{background:#fff;overflow:auto;padding:12px}#mL{border-right:1px solid #dfe7ee}#mR{border-left:1px solid #dfe7ee;padding:0}
.sec{margin-bottom:16px}.sh{font-weight:700;color:#14284d;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}
.sh button,.lk{background:#e8f0fe;border:0;color:#1565e8;border-radius:8px;padding:4px 10px;font-weight:600}.lk{width:100%;margin:4px 0;text-align:left}
.bcard{display:flex;gap:10px;background:#f4f8fc;border-radius:12px;padding:10px}.bcard .cov{width:72px;height:92px;border-radius:8px;background:#dbe7f3;display:flex;align-items:center;justify-content:center;font-size:30px;overflow:hidden;flex:none}.bcard img{width:100%;height:100%;object-fit:cover}.bcard b{display:block;color:#14284d}.bcard small{display:block;color:#6b7f8f}
.ut{display:flex;align-items:center;gap:6px;padding:8px;border-radius:10px;cursor:pointer;border:1px solid transparent}.ut:hover{background:#f1f6f9}.ut.on{background:#e6efff;border-color:#b9d0fb}.ut span{flex:1;min-width:0}.ut small{display:block;color:#7a8d9c}.ut.hid{opacity:.55}
.ic2{font-style:normal;opacity:.55;padding:0 3px;cursor:pointer}.ic2:hover{opacity:1}
.drop{display:block;border:2px dashed #b9cad8;border-radius:12px;text-align:center;padding:12px 8px;color:#4b6073;cursor:pointer;margin-bottom:10px}.drop small{display:block;color:#8a9bab}.drop.over{background:#e8f4f8;border-color:#1565e8}
.th{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.t{position:relative;border:2px solid transparent;border-radius:8px;overflow:hidden;cursor:pointer;background:#e9eff4}.t img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}.t.on{border-color:#1565e8}
.t span{position:absolute;left:3px;bottom:3px;background:#000b;color:#fff;font-size:11px;padding:0 5px;border-radius:5px}.t b{position:absolute;right:3px;top:3px;background:#1565e8;color:#fff;font-size:10px;padding:0 5px;border-radius:99px}
#mC{display:flex;flex-direction:column;min-width:0}
#mT{background:#fff;border-bottom:1px solid #dfe7ee;padding:8px 12px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.tool{display:flex;align-items:center;gap:6px;padding:8px 12px;border:0;color:#fff;border-radius:9px;font-weight:700}.tool i{font-style:normal}.tool.t-select{background:#1565e8}.tool.t-circle{background:#0b9dc0}.tool.t-blank{background:#ee8a00}.tool.t-note{background:#7a4cd8}.tool.t-audio{background:#17a05a}.tool.t-video{background:#d6336c}.tool.t-question{background:#e8710a}.tool.t-popup{background:#17a05a}.tool.t-flash{background:#7a4cd8}.tool.t-shape{background:#546e7a}.tool.t-text{background:#455a64}.tool.t-link{background:#00897b}.tool.t-target{background:#2e7d32}
.tool{opacity:.72}.tool.on{opacity:1;box-shadow:0 0 0 3px #1565e855}
#hint{padding:6px 14px;background:#fff8e1;border-bottom:1px solid #f0e2b0;color:#7a5b00;font-size:13px}
#cvw{flex:1;min-height:0;overflow:auto;display:flex;padding:12px}#stg{position:relative;margin:auto;flex:none;background:#fff;box-shadow:0 6px 28px #0003}
#stg>img{width:100%;height:100%;display:block;user-select:none;-webkit-user-drag:none;pointer-events:none}#lay{position:absolute;inset:0}#lay:not(.prev):not(.t-select){cursor:crosshair}
.e{position:absolute;border-radius:50%}.e .n{position:absolute;left:-2px;top:-2px;transform:translate(-30%,-65%);background:#1565e8;color:#fff;font-size:11px;font-weight:700;min-width:18px;text-align:center;border-radius:99px;padding:0 4px;pointer-events:none;z-index:3}
.ed-circle,.ed-video{border:3px dashed var(--c,#e5173f);background:#e5173f14;cursor:move}.ed-video{background:#e8a20022;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;color:#b57b00}
.ed-blank,.ed-note,.ed-audio{transform:translate(-50%,-50%);cursor:move;background:#ffb400;box-shadow:0 1px 5px #0006;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.ed-blank{border-radius:99px;padding:1px 9px;min-height:calc(var(--u)*2.4);font:700 calc(var(--u)*1.8)/1.2 system-ui;color:#5a3a00}.ed-blank em{font-style:normal}
.ed-note{width:calc(var(--u)*3.2);height:calc(var(--u)*3.2);font-size:calc(var(--u)*1.8)}.ed-audio{width:5.5%;aspect-ratio:1;background:#e8c46acc;border:3px solid var(--c,#c99a22);font-size:calc(var(--u)*2.4)}
.e.sel{outline:3px solid #1565e8;outline-offset:2px;z-index:4}.e.lk{cursor:pointer}
.lkb{position:absolute;right:-8px;top:-12px;font-size:11px;pointer-events:none;z-index:3}
.hd{position:absolute;width:12px;height:12px;background:#fff;border:2px solid #1565e8;border-radius:3px}.hd.nw{left:-8px;top:-8px;cursor:nwse-resize}.hd.ne{right:-8px;top:-8px;cursor:nesw-resize}.hd.sw{left:-8px;bottom:-8px;cursor:nesw-resize}.hd.se{right:-8px;bottom:-8px;cursor:nwse-resize}
.dr{position:absolute;border:2px dashed #1565e8;background:#1565e822;pointer-events:none}
.rh{background:#1f3a8a;color:#fff;padding:12px 14px;font-weight:700;font-size:16px}
.tabs{display:flex;border-bottom:1px solid #dfe7ee}.tabs button{flex:1;border:0;background:#fff;padding:10px 4px;color:#5b7083;font-weight:600;border-bottom:3px solid transparent}.tabs button.on{color:#1565e8;border-color:#1565e8}
.pbody{padding:12px}
.f{display:block;margin:8px 0;font-weight:600;color:#35506a}.f input,.f textarea,.f select,#mg select{display:block;width:100%;margin-top:4px;padding:8px 10px;border:1px solid #c5d3df;border-radius:9px;font:inherit;font-weight:400;color:#12263a;background:#fff}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.f input[type=color]{padding:2px;height:38px}.f input[type=range]{padding:0}
.row{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.mu{color:#6b7f8f;margin:6px 0}.tip{background:#eef4ff;border-radius:10px;padding:9px 11px;color:#35506a;font-size:12.5px;margin-top:12px}
.chk{display:flex;gap:8px;align-items:center;margin:8px 0;font-weight:600;color:#35506a}.chk input{width:auto;margin:0}.pad{display:flex;gap:6px;margin-top:6px}.pad button{flex:1}.pad button[disabled]{opacity:.4;cursor:not-allowed}
.li{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:8px;cursor:pointer}.li:hover{background:#f1f6f9}.li b{background:#1565e8;color:#fff;border-radius:99px;min-width:20px;text-align:center;font-size:12px}.li small{color:#7a8d9c;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;text-align:right}
.file{padding:8px 10px;background:#eef4f8;border-radius:9px;word-break:break-all}.file.none{color:#a05a00;background:#fff4de}.up{display:block;text-align:center;margin-top:8px;padding:9px;border:1.5px dashed #1565e8;color:#1565e8;border-radius:9px;cursor:pointer;font-weight:600}
.empty{margin:auto;color:#6b7f8f;text-align:center}.mcard{margin:auto;background:#fff;border-radius:16px;padding:28px;width:min(440px,92vw);box-shadow:0 10px 40px #0002;text-align:center}.mcard input{display:block;width:100%;margin:8px 0;padding:11px;border:1px solid #c5d3df;border-radius:10px;font:inherit}.mcard .logo{font-size:40px}.er{color:#c63b3b;min-height:20px}
h2{margin:6px 0 8px;font:700 21px system-ui;color:#12263a}pre{text-align:left;background:#0b3a5c;color:#e8f4f8;padding:10px;border-radius:8px;font-size:12px;white-space:pre-wrap;user-select:all;margin:8px 0}
.mdl{position:fixed;inset:0;background:#0008;z-index:60;display:flex;align-items:center;justify-content:center}.mbox{background:#fff;border-radius:14px;padding:20px;width:min(420px,92vw);max-height:88vh;overflow:auto}.mbox h3{margin:0 0 8px;color:#14284d}.mbox .row{justify-content:flex-end}
.hv{display:flex;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #e3eaf0}.hv span{flex:1;font-size:13px}.hv small{display:block;color:#7a8d9c}
.t .lt{position:absolute;left:3px;top:3px;background:#0b3a5ccc;color:#fff;font-size:10px;padding:0 5px;border-radius:5px;font-style:normal}.t.wb{border-color:#ee8a0066}.t.wb.on{border-color:#ee8a00}
.gh.on{background:#e6efff;border-color:#1565e8;color:#1565e8}.devf{margin:auto;flex:none;padding:16px 10px;background:#15202b;border-radius:34px;box-shadow:0 8px 30px #0006}.devf #stg{margin:0;box-shadow:none}
.mbox.wide{width:min(920px,96vw)}.rt{border-collapse:collapse;width:100%}.rt th,.rt td{border-bottom:1px solid #e3eaf0;padding:6px 8px;text-align:left}.rt th{color:#5b7083;font-size:12.5px}
.ed-question,.ed-popup,.ed-flash{transform:translate(-50%,-50%);width:calc(var(--u)*4.2);height:calc(var(--u)*4.2);cursor:move;color:#fff;display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*2.4);box-shadow:0 1px 5px #0006;background:var(--c,#e8710a)}.ed-popup{background:var(--c,#17a05a)}.ed-flash{background:var(--c,#7a4cd8)}
.ed-shape,.ed-text{border:1px dashed #1565e899;border-radius:0;cursor:move}
.ed-link{width:calc(var(--u)*3);height:calc(var(--u)*3);transform:translate(-50%,-50%);background:var(--c,#17a05a);border:3px solid #fff;box-shadow:0 1px 5px #0008;cursor:move;color:#fff;font:700 calc(var(--u)*1.4) system-ui;display:flex;align-items:center;justify-content:center}.ed-link.b{background:#0b9dc0}
.ed-target{border:3px dashed var(--c,#17a05a);background:#17a05a22;border-radius:8px;cursor:move;font-size:calc(var(--u)*2.4);display:flex;align-items:center;justify-content:center}

#mg.ed{flex-direction:row;background:#eef2fb;font-family:Inter,"Segoe UI",system-ui,Tahoma,sans-serif}
#nav{width:196px;flex:none;background:linear-gradient(180deg,#10307a,#091f55);color:#fff;display:flex;flex-direction:column;padding:16px 12px 12px;gap:3px;overflow:hidden}
.brand2{text-align:center;padding:2px 0 16px}.crest{font-size:36px;line-height:1;filter:drop-shadow(0 3px 6px #0005)}
.brand2 b{display:block;font:700 27px Georgia,serif;letter-spacing:.4px;margin-top:2px}.brand2 span{display:block;color:#ffd24d;font-weight:800;font-size:13.5px;margin-top:-2px}
.nvi{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:12px;color:#dbe6ff;background:transparent;border:0;font-weight:600;text-align:left;width:100%;font-size:14px}
.nvi i{font-style:normal;width:24px;text-align:center;font-size:18px}.nvi:hover{background:#ffffff1c}.nvi.on{background:#1f6bff;color:#fff;box-shadow:0 6px 16px #1f6bff66}
.navart{margin-top:auto;text-align:center;padding:12px 4px 6px;background:radial-gradient(circle at 50% 35%,#2b52b8,transparent 72%);border-radius:18px}
.trophy{font-size:56px;line-height:1;filter:drop-shadow(0 5px 10px #0007)}.navart p{margin:6px 0 0;color:#ffd24d;font-weight:800;font-size:14px}
#shell{flex:1;min-width:0;display:flex;flex-direction:column;position:relative}
#top{height:66px;background:#fff;border-bottom:1px solid #e4eaf5;display:flex;align-items:center;gap:12px;padding:0 18px;flex:none}
.logo2{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#9a68ff,#5a2fd6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:21px;box-shadow:0 6px 16px #5a2fd655;flex:none}
.ttl b{display:block;font-size:22px;color:#14284d;line-height:1.15}.ttl small{color:#6b7f9a;font-size:13px}
.bsw{display:flex;align-items:center;gap:10px;border:1px solid #d6dff0;border-radius:14px;padding:6px 12px;background:#fff;min-width:210px}
.bsw img,.bsw .bph{width:34px;height:42px;border-radius:6px;object-fit:cover;background:#dbe7f8;display:flex;align-items:center;justify-content:center;flex:none}
#top #bsel{border:0;background:transparent;font-weight:700;font-size:15px;width:auto;min-width:120px;max-width:240px;margin:0;padding:6px 0;color:#14284d}
.btn-b,.btn-g{border:0;color:#fff;border-radius:12px;padding:11px 18px;font-weight:700;white-space:nowrap}
.btn-b{background:linear-gradient(180deg,#2d80ff,#1553dc);box-shadow:0 6px 16px #1769ff44}.btn-g{background:linear-gradient(180deg,#2ec58b,#18a46b);box-shadow:0 6px 16px #18a46b44}
.avatar{width:46px;height:46px;border-radius:50%;border:2px solid #cfd9ee;background:#e8eefc;font-size:19px;padding:0;color:#14284d}
#umenu{position:absolute;right:18px;top:62px;background:#fff;border:1px solid #dfe6f5;border-radius:14px;box-shadow:0 14px 40px #1b2f6a33;padding:8px;z-index:30;min-width:210px}
#umenu button{display:flex;gap:10px;align-items:center;width:100%;border:0;background:transparent;padding:10px 12px;border-radius:9px;text-align:left;color:#14284d;font-weight:600}#umenu button:hover{background:#eef3ff}
#steps{height:46px;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(90deg,#f6f9ff,#edf2fc);border-bottom:1px solid #e4eaf5}
.stp{display:flex;align-items:center;gap:8px;border:0;background:transparent;color:#7c8aa5;font-weight:600;padding:6px 10px;font-size:14px}
.stp i{width:27px;height:27px;border-radius:50%;background:#c9d2e5;color:#fff;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700}
.stp.done i{background:#1769ff}.stp.done{color:#1769ff}.stp.on i{background:#1769ff;box-shadow:0 0 0 4px #1769ff33}.stp.on{color:#14284d;font-weight:800}
.ln{width:54px;height:2px;background:#c9d2e5;flex:none}.ln.on{background:#1769ff}
#work{flex:1;min-height:0;display:grid;grid-template-columns:250px minmax(0,1fr) 284px;grid-template-rows:minmax(0,1fr);gap:12px;padding:10px 12px 0}#mL,#mR,#mC{min-height:0}
#work aside{border-radius:18px;box-shadow:0 8px 26px #1b2f6a18;border:1px solid #e4eaf5}
#mL{background:#fff;padding:14px;overflow:auto}#mR{background:#fff;padding:0;overflow:auto}
#mC{background:transparent;min-width:0;display:flex;flex-direction:column;gap:8px}
#mT{background:#fff;border:1px solid #e4eaf5;border-radius:16px;padding:8px 10px;display:flex;flex-direction:column;gap:8px;align-items:stretch;box-shadow:0 8px 26px #1b2f6a12}
#mT .tt{display:flex;flex-wrap:wrap;gap:5px;min-width:0}#mT .tc{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:space-between}#mT .tc .grp{display:flex;gap:6px;align-items:center}
.tool{display:flex;flex-direction:row;align-items:center;justify-content:center;gap:6px;min-width:38px;height:36px;padding:0 8px;border:0;color:#fff;border-radius:10px;font-weight:700;font-size:12.5px;box-shadow:0 3px 8px #0002;opacity:.92;white-space:nowrap}
.tool .tl{display:none}#mg[data-w=xl] .tool .tl{display:inline}#mg[data-w=xl] .tool{padding:0 12px}
.tool:hover{opacity:1;transform:translateY(-1px)}.tool.on{opacity:1;box-shadow:0 0 0 3px #1769ff55,0 3px 8px #0003}.tool i{font-style:normal;font-size:17px}
.tool.t-select{background:#1769ff}.tool.t-btn{background:#1769ff}
.ib{width:36px;height:36px;border-radius:10px;border:1px solid #d6dff0;background:#fff;color:#14284d;padding:0;font-size:15px}.ib:hover{background:#eef3ff}
.dv{border:1px solid #d6dff0;background:#fff;border-radius:10px;padding:8px 12px;font-weight:600;color:#14284d}.dv.on{background:#e6efff;border-color:#1769ff;color:#1769ff}
#hint{padding:0 6px;background:transparent;border:0;color:#6b7f9a;font-size:12.5px;min-height:16px;line-height:16px}
#cvw{flex:1;min-height:0;overflow:auto;display:flex;padding:14px;border-radius:18px;background:linear-gradient(180deg,#e7edfb,#dce5f6);border:1px solid #d9e3f5;box-shadow:inset 0 2px 10px #1b2f6a14}
#stg{border-radius:6px;box-shadow:0 12px 36px #1b2f6a40}
#view{flex:1;min-height:0;overflow:auto;display:none;background:#fff;border-radius:18px;border:1px solid #e4eaf5;box-shadow:0 8px 26px #1b2f6a18;padding:22px}
.vcard h2{margin:0 0 14px;font-size:24px;color:#14284d}.vgrid{display:grid;grid-template-columns:200px 1fr;gap:22px;align-items:start}
.vcov{width:200px;height:260px;border-radius:14px;background:#dbe7f8;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:64px;box-shadow:0 10px 28px #1b2f6a33}.vcov img{width:100%;height:100%;object-fit:cover}
.ugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}
.ucard{border:1px solid #dfe6f5;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 6px 18px #1b2f6a14;display:flex;flex-direction:column}.ucard.hid{opacity:.6}
.ucard .um{height:150px;background:#e8eefb;display:flex;align-items:center;justify-content:center;font-size:44px;overflow:hidden}.ucard .um img{width:100%;height:100%;object-fit:cover;object-position:top}
.ucard .ub{padding:12px}.ucard b{display:block;color:#14284d}.ucard small{color:#6b7f9a}.ucard .row{margin-top:10px}.ucard.add{border:2px dashed #b9c8e6;align-items:center;justify-content:center;min-height:240px;color:#1769ff;font-weight:800;cursor:pointer;background:#f6f9ff}
.chk2{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:#f4f8ff;margin:6px 0;font-weight:600;color:#14284d}
.lkrow{display:grid;grid-template-columns:1fr 2fr auto auto;gap:8px;align-items:center;margin:6px 0}.lkrow input{padding:7px 10px;border:1px solid #d3dcee;border-radius:9px;font:inherit;width:100%;color:#14284d}.lkrow b{color:#14284d;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bs-h{display:flex;justify-content:space-between;align-items:center;font-weight:800;color:#14284d;font-size:16px;margin-bottom:10px}
.bcard{display:flex;gap:12px;background:#f2f6ff;border-radius:14px;padding:10px;align-items:center}.bcard .cov{width:74px;height:94px;border-radius:9px;background:#dbe7f3;display:flex;align-items:center;justify-content:center;font-size:32px;overflow:hidden;flex:none;box-shadow:0 4px 12px #1b2f6a30}.bcard img{width:100%;height:100%;object-fit:cover}
.bcard b{display:block;color:#14284d;font-size:14.5px;line-height:1.25}.bcard small{display:block;color:#6b7f9a;margin-top:3px}.lvl{display:inline-block;margin-top:4px;background:#dfe9ff;color:#1769ff;border-radius:99px;padding:1px 10px;font-size:12px;font-weight:700}
.gh.wide{width:100%;margin-top:8px}.sec2{margin-top:14px}
.sh button,.lk{background:#e8f0ff;border:0;color:#1769ff;border-radius:99px;padding:5px 12px;font-weight:700;font-size:12.5px}
.ut{display:flex;align-items:center;gap:9px;padding:7px;border-radius:12px;cursor:pointer;border:1px solid transparent;margin-bottom:4px}.ut:hover{background:#f3f7ff}.ut.on{background:#e3edff;border-color:#b6cdfb}
.ut .ut-t{width:44px;height:38px;border-radius:8px;overflow:hidden;background:#e1e9f8;display:flex;align-items:center;justify-content:center;flex:none}.ut .ut-t img{width:100%;height:100%;object-fit:cover;object-position:top}
.ut span{flex:1;min-width:0}.ut b{display:block;font-size:13px;color:#14284d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ut small{color:#6b7f9a}
.ic2{opacity:.75;font-style:normal;padding:2px 5px;cursor:pointer;border-radius:6px}.ic2:hover{opacity:1;background:#d9e5ff}
.th{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.t{border-radius:10px;border:2px solid #e1e8f6;box-shadow:0 3px 8px #1b2f6a14;background:#fff}.t img{aspect-ratio:3/4}.t.on{border-color:#1769ff;box-shadow:0 0 0 3px #1769ff33}
.t span{left:50%;transform:translateX(-50%);bottom:4px;background:#1769ff;border-radius:99px;min-width:22px;text-align:center;font-weight:700;padding:0 7px}.t.wb span{background:#ee8a00}
.rh2{background:linear-gradient(90deg,#4a2fbd,#3b2aa5);color:#fff;padding:15px 16px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:17px}.rh2 small{opacity:.85;font-weight:600}
.rh2 .x{background:transparent;border:0;color:#fff;font-size:18px;padding:2px 8px;border-radius:8px}.rh2 .x:hover{background:#ffffff26}
.tabs{display:flex;background:#eef1fa;padding:6px 6px 0;gap:4px;border-bottom:0}.tabs button{flex:1;border:0;background:transparent;padding:10px 4px 9px;color:#6b7f9a;font-weight:700;border-radius:12px 12px 0 0;display:flex;flex-direction:column;align-items:center;gap:2px;border-bottom:0;font-size:13px}.tabs button i{font-style:normal;font-size:16px}.tabs button.on{background:#fff;color:#1769ff}
.pbody{padding:14px}
.pvc{display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;border:1px solid #e1e8f6;border-radius:16px;background:#fafcff;margin-bottom:10px}
.pvb{padding:9px 20px;font-weight:800;box-shadow:0 4px 12px #0003;white-space:nowrap}.pvi{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff;box-shadow:0 4px 12px #0003}
.icg{display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 10px}.icg button{width:38px;height:38px;border:1px solid #d6dff0;background:#fff;border-radius:10px;font-size:18px;padding:0}.icg button:hover{background:#e8f0ff}
.f input,.f textarea,.f select,#mg select{border-radius:10px;border-color:#d3dcee}
.gh{border-radius:11px;border-color:#d3dcee}.pr{background:#1769ff;border-radius:11px}
.chk{background:#f4f8ff;border-radius:11px;padding:9px 11px}
#idel{width:100%;background:#fdecec;border-color:#f6caca;color:#c63b3b;font-weight:700;margin-top:6px}
.li{border-radius:10px}.li b{background:#1769ff}
.tip{background:#eef3ff;border-radius:12px;color:#3c4f78}
#tbx{margin:8px 12px 12px;border-radius:18px;background:#fff;border:1px solid #e4eaf5;box-shadow:0 8px 26px #1b2f6a18;padding:8px 14px 6px;display:flex;gap:16px;align-items:stretch;flex:none}
#tbx.min .tb-body{display:none}#tbx.min .tpro{display:none}
.tb-main{flex:1;min-width:0}.tb-tabs{display:flex;gap:8px;align-items:center;margin-bottom:8px}
.tb-tabs button{border:0;background:#f0f3fb;color:#4b5d83;border-radius:10px;padding:6px 15px;font-weight:700}.tb-tabs button.on{background:#1769ff;color:#fff;box-shadow:0 4px 12px #1769ff44}.tb-tabs .sp{flex:1}
.tb-tabs .col{background:transparent;color:#6b7f9a;padding:6px 10px}
.tb-body{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 8px}
.tcard{flex:none;width:88px;height:70px;border-radius:14px;border:1px solid #e8edf8;background:#fff;box-shadow:0 5px 14px #1b2f6a1f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-weight:700;color:#14284d;font-size:13px}
.tcard:hover{transform:translateY(-2px);box-shadow:0 9px 20px #1b2f6a33}.tcard i{font-style:normal;width:38px;height:30px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px}
.tpro{width:290px;flex:none;border-radius:16px;background:linear-gradient(135deg,#eaf0ff,#e0e8ff);padding:12px 14px;display:flex;gap:10px;align-items:center;color:#3c4f78;font-size:13px}.tpro b{display:block;color:#14284d;font-size:15px;margin-bottom:2px}.tpro .owl{font-size:50px;line-height:1}
.menu{position:fixed;z-index:70;background:#fff;border:1px solid #dfe6f5;border-radius:12px;box-shadow:0 14px 40px #1b2f6a40;padding:6px;min-width:160px}.menu button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:9px 12px;border-radius:8px;font-weight:600;color:#14284d}.menu button:hover{background:#eef3ff}
.mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:10px}
.mi{border:1px solid #e1e8f6;border-radius:12px;padding:8px;background:#fff;font-size:12.5px;display:flex;flex-direction:column;gap:6px}.mi .pv{height:90px;border-radius:8px;background:#eef2fb;display:flex;align-items:center;justify-content:center;font-size:34px;overflow:hidden}.mi .pv img{width:100%;height:100%;object-fit:cover}.mi small{color:#6b7f9a;word-break:break-all}
.stat{background:#f2f6ff;border-radius:14px;padding:14px;text-align:center}.stat b{display:block;font-size:26px;color:#1769ff}.stat span{color:#5b6e92;font-weight:600}.sgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}
.mbox.wide{width:min(940px,96vw)}
#tgL,#tgR{display:none}
#mg[data-w=md] #nav{width:70px;padding:12px 8px}#mg[data-w=md] .nvl,#mg[data-w=md] .brand2 b,#mg[data-w=md] .brand2 span,#mg[data-w=md] .navart p{display:none}#mg[data-w=md] .nvi{justify-content:center;padding:11px 6px}#mg[data-w=md] .trophy{font-size:38px}
#mg[data-w=md] #work{grid-template-columns:220px minmax(0,1fr) 250px}#mg[data-w=md] .ttl small{display:none}#mg[data-w=md] .bsw{min-width:150px}
#mg[data-w=sm] #nav{display:none}#mg[data-w=sm] #work{grid-template-columns:1fr}#mg[data-w=sm] #mL,#mg[data-w=sm] #mR{position:fixed;top:112px;bottom:0;z-index:40;display:none;width:min(330px,92vw);border-radius:18px}#mg[data-w=sm] #mL{left:6px}#mg[data-w=sm] #mR{right:6px}
#mg[data-w=sm].showL #mL{display:block}#mg[data-w=sm].showR #mR{display:block}#mg[data-w=sm] #tgL,#mg[data-w=sm] #tgR{display:inline-block}#mg[data-w=sm] .ttl small,#mg[data-w=sm] .bsw{display:none}#mg[data-w=sm] #tbx .tpro{display:none}#mg[data-w=sm] #steps{overflow-x:auto;justify-content:flex-start}
#mg[data-w=sm] #top{gap:8px;padding:0 10px}#mg[data-w=sm] .btn-b,#mg[data-w=sm] .btn-g{padding:9px 12px}
.devf.phone .nomob{display:none}
.ed-btn{transform:translate(-50%,-50%);padding:calc(var(--u)*.7) calc(var(--u)*2);cursor:move;white-space:nowrap;font:700 calc(var(--u)*1.7) system-ui;box-shadow:0 2px 8px #0004;display:flex;align-items:center;justify-content:center}.ed-btn em{font-style:normal}
`;
const SC=CSS.replace(/(^|\})\s*([^{}]+)\{/g,(m,a,sel)=>a+sel.split(',').map(x=>{x=x.trim();return x.startsWith('#mg')?x:'#mg '+x}).join(',')+'{');
const style=document.createElement('style');style.textContent=SC;document.head.appendChild(style);

/* ---------- GitHub (structure + answers) ---------- */
const GH=()=>({Authorization:'Bearer '+G.t,Accept:'application/vnd.github+json'});
const GU=p=>`https://api.github.com/repos/${G.o}/${G.r}/contents/${p.split('/').map(encodeURIComponent).join('/')}`;
const errMsg=s=>s==401?'GitHub token is wrong or expired':s==403?'Token has no permission (needs Contents: Read and write)':s==404?'Repository not found (check owner / repo name / token access)':'GitHub error '+s;
async function ghMeta(p){const r=await fetch(GU(p)+'?ref='+G.b+'&t='+Date.now(),{headers:GH()});if(r.status==404)return null;if(!r.ok)throw new Error(errMsg(r.status));return r.json()}
async function ghPut(p,content,msg){const cur=await ghMeta(p);const r=await fetch(GU(p),{method:'PUT',headers:GH(),body:JSON.stringify({message:msg,content,branch:G.b,sha:cur&&cur.sha})});if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.message||errMsg(r.status))}}
async function ghRead(p,ref){const r=await fetch(GU(p)+'?ref='+(ref||G.b)+'&t='+Date.now(),{headers:{...GH(),Accept:'application/vnd.github.raw'}});if(!r.ok)throw new Error(errMsg(r.status));return r.text()}
function setSt(s,m){const e=$('#mst');if(!e)return;e.className='pill '+s;e.textContent=m||({saved:'✓ Saved',saving:'Saving…',dirty:'Unsaved changes…',error:'Error'})[s]}
const mark=()=>{dirty=true;setSt('dirty');clearTimeout(tm);tm=setTimeout(flush,1000)};
async function flush(){if(saving)return;saving=true;try{while(dirty){dirty=false;setSt('saving');await ghPut('data/library.json',b64(JSON.stringify(L,null,1)),'Update library')}setSt('saved','✓ Saved · live in ~1 min')}catch(e){dirty=true;setSt('error','⚠ '+e.message)}saving=false}
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});

/* ---------- media storage: Backblaze B2 via Supabase Edge Function (or GitHub fallback) + WebP ---------- */
async function toWebp(f){if(!/^image\//.test(f.type)||f.type=='image/webp')return f;try{const bm=await createImageBitmap(f),sc=Math.min(1,1800/bm.width),c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/webp',.86));return b&&b.type=='image/webp'?new File([b],f.name.replace(/\.\w+$/,'')+'.webp',{type:'image/webp'}):f}catch(e){return f}}
async function store(f,kind){const buf=await f.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-1',buf))].slice(0,5).map(x=>x.toString(16).padStart(2,'0')).join(''),key=`${kind}/${h}-${safe(f.name)}`,pv=URL.createObjectURL(f);
 if(G.m=='b2'){if(f.size>60*1024*1024)throw new Error('This file is larger than 60 MB. Compress it, or use a YouTube link for videos.');
  const{data:{session}}=await sb.auth.getSession();const r=await fetch(`${C.supabaseUrl}/functions/v1/media/upload?key=${encodeURIComponent(key)}`,{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:C.supabaseKey,'Content-Type':f.type||'application/octet-stream'},body:f});
  if(!r.ok){let m='';try{m=(await r.json()).error||''}catch(e){}throw new Error('Media upload failed ('+r.status+'): '+m)}const j=await r.json();PREV[j.url]=pv;return j.url}
 const path='media/'+key;await ghPut(path,b64buf(buf),'Add '+key);PREV[path]=pv;return path}

/* ---------- dialogs ---------- */
function dlg(title,fields,ok,danger){return new Promise(res=>{const d=document.createElement('div');d.className='mdl';
 d.innerHTML=`<form class="mbox"><h3>${title}</h3>${fields.map(f=>f.ta?`<label class="f">${f.label}<textarea name="${f.name}" rows="9" placeholder="Intro: 93&#10;6.1: 94-95&#10;6.2: 96-97">${esc(f.value)}</textarea></label>`:f.sel?`<label class="f">${f.label}<select name="${f.name}">${f.sel.map(([v,t])=>`<option value="${v}" ${v==f.value?'selected':''}>${t}</option>`).join('')}</select></label>`:f.html?`<p class="mu">${f.html}</p>`:`<label class="f">${f.label}<input name="${f.name}" ${f.file?'type="file" accept="image/*"':`value="${esc(f.value)}" ${f.num?'type="number"':''}`} autocomplete="off"></label>`).join('')}<div class="row"><button type="button" class="gh" id="dx">Cancel</button><button class="pr ${danger?'dg':''}">${ok||'OK'}</button></div></form>`;
 (root||document.body).appendChild(d);const f=$('form',d),i=$('input:not([type=file])',d);i&&i.focus();const end=v=>{d.remove();res(v)};
 $('#dx',d).onclick=()=>end(null);f.onsubmit=e=>{e.preventDefault();const o={};new FormData(f).forEach((v,k)=>o[k]=v);end(o)}})}

/* ---------- boot / login ---------- */
const loadSB=()=>window.supabase?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/supabase.js?v=3';s.onload=ok;s.onerror=()=>no(new Error('Could not load the login library (check internet)'));document.head.appendChild(s)});
const view=h=>{root.innerHTML=`<header><div class="brand"><span class="lg2">✏️</span><div><b>Interactive Book Editor</b></div></div><span class="sp"></span><button class="gh" id="cl0">✕ Close</button></header><div style="flex:1;display:flex;overflow:auto;padding:16px">${h}</div>`;$('#cl0').onclick=close};
const withT=(p,ms,label)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('No answer while '+label+' (waited '+ms/1000+'s). Check the Supabase URL/key in config.js and your internet.')),ms))]);
const step=m=>view(`<div class="empty"><div style="font-size:34px">⏳</div>${m}</div>`);
function fail(e){const m=(e&&e.message)||String(e);console.error(e&&e.stack||m);view(`<div class="mcard"><div class="logo">⚠️</div><h2>Couldn't connect</h2><p class="er">${esc(m)}</p><div class="row" style="justify-content:center"><button class="pr" id="rt">Try again</button><button class="gh" id="so">Sign out and retry</button></div></div>`);
 $('#rt').onclick=()=>start();$('#so').onclick=async()=>{try{await sb.auth.signOut()}catch(x){}Object.keys(localStorage).filter(k=>k.startsWith('sb-')).forEach(k=>localStorage.removeItem(k));start()}}
addEventListener('unhandledrejection',ev=>{if(root&&root.isConnected&&!$('#cvw')&&$('.empty'))fail(ev.reason)});
async function open(lib,cb){L=lib;onClose=cb;if(root&&root.isConnected)root.remove();root=document.createElement('div');root.id='mg';document.body.appendChild(root);start()}
async function start(){try{
  if(!C.supabaseUrl||!C.supabaseKey)return view(`<div class="mcard"><div class="logo">⚙️</div><h2>One-time setup needed</h2><p class="mu">Open <b>config.js</b> in your GitHub repository and paste your Supabase URL and key, then reload this page.</p></div>`);
  step('Loading login library…');await loadSB();
  if(!sb)sb=supabase.createClient(C.supabaseUrl,C.supabaseKey);
  step('Checking your login…');const{data:{session}}=await withT(sb.auth.getSession(),12000,'checking your login');
  session?await after():login()}catch(e){fail(e)}}
function login(msg=''){view(`<div class="mcard"><div class="logo">📚</div><h2>Teacher login</h2><p class="mu">Same email and password on any device.</p><form id="lf"><input name="e" type="email" placeholder="Email" required autocomplete="username"><input name="p" type="password" placeholder="Password" required autocomplete="current-password"><div class="er">${msg}</div><button class="pr" style="width:100%">Log in</button></form></div>`);
 $('#lf').onsubmit=async ev=>{ev.preventDefault();const f=new FormData(ev.target);let r;try{r=await withT(sb.auth.signInWithPassword({email:f.get('e'),password:f.get('p')}),15000,'logging in')}catch(er){return login(esc(er.message))}r.error?login(esc(r.error.message)):after()}}
const SQLFIX="grant usage on schema public to authenticated;\ngrant select, insert, update, delete on table public.settings to authenticated;";
async function after(){try{step('Reading your settings…');const r=await withT(sb.from('settings').select('key,value'),15000,'reading your settings');
 if(r.error){const pd=/permission denied/i.test(r.error.message);view(`<div class="mcard"><div class="logo">🛠️</div><h2>One more setup step</h2><p class="er">${esc(r.error.message)}</p>${pd?`<p class="mu">Open Supabase → SQL Editor → New query, paste this, press Run, then press Try again:</p><pre>${esc(SQLFIX)}</pre>`:'<p class="mu">Run <b>supabase-setup.sql</b> in the Supabase SQL Editor (with your email inside it).</p>'}<div class="row" style="justify-content:center"><button class="pr" id="rt2">Try again</button><button class="gh" id="so2">Sign out</button></div></div>`);
  $('#rt2').onclick=()=>start();$('#so2').onclick=async()=>{await sb.auth.signOut();start()};return}
 const m={};(r.data||[]).forEach(x=>m[x.key]=x.value);G.m=m.media_mode||'';
 if(!m.gh_token)return tokenView();G.t=m.gh_token;await loadLib()}catch(e){fail(e)}}
function tokenView(msg=''){view(`<div class="mcard"><div class="logo">🔑</div><h2>Connect GitHub</h2><p class="mu">Paste your GitHub token once. It is stored in your private login, so it works on every device.</p><form id="tf"><input name="o" placeholder="GitHub username" value="${esc(G.o)}"><input name="r" placeholder="Repository name" value="${esc(G.r)}"><input name="t" type="password" placeholder="github_pat_…" required><div class="er">${msg}</div><button class="pr" style="width:100%">Connect</button></form></div>`);
 $('#tf').onsubmit=async ev=>{ev.preventDefault();const f=new FormData(ev.target);G.o=f.get('o').trim();G.r=f.get('r').trim();G.t=f.get('t').trim();
  const x=await fetch(`https://api.github.com/repos/${G.o}/${G.r}`,{headers:GH()});if(!x.ok)return tokenView(esc(errMsg(x.status)));
  const u=await sb.from('settings').upsert({key:'gh_token',value:G.t});if(u.error)return tokenView(esc(u.error.message));await loadLib()}}
async function loadLib(){try{const t=await ghRead('data/library.json');{const j=JSON.parse(t);L.books=j.books;L.templates=j.templates||[]}}catch(e){if(/token|permission/i.test(e.message))return tokenView(esc(e.message));return view(`<div class="mcard"><h2>Could not load the library</h2><p class="er">${esc(e.message)}</p></div>`)}
 let chg=false;L.books.forEach(b=>{b.units=b.units||[];if(!b.id){let id=slug(b.title).slice(0,40).replace(/-$/,'')||'book';while(L.books.some(x=>x!==b&&x.id==id))id+='-'+Math.random().toString(36).slice(2,5);b.id=id;chg=true}});if(chg)mark();await signLib();S.b=S.u=S.p=0;S.sel=-1;try{editor()}catch(e){fail(e)}}
async function signLib(){const urls=[];L.books.forEach(b=>{b.cover&&urls.push(b.cover);b.units.forEach(u=>urls.push(...unitUrls(u)))});const list=[...new Set(urls.filter(isB2))];if(!list.length)return;
 try{const{data:{session}}=await sb.auth.getSession();await signUrls(list,{jwt:session.access_token})}catch(e){console.warn('Could not sign media links:',e.message)}}
async function close(){if(dirty)await flush();stopAu&&stopAu();root.remove();onClose&&onClose()}

/* ---------- editor shell ---------- */
/* ================= v2 interface: sidebar, header, steps, structure panel, toolbox ================= */
const NAV=[['dash','🏠','Dashboard',()=>dashboardDlg()],['books','📚','My Books',()=>myBooksDlg()],['add','➕','Add New Book',()=>addBook()],['units','🗂','Manage Units',()=>setStep(2)],['media','🖼','Media Library',()=>mediaDlg()],['q','📝','Questions & Tests',()=>questionsDlg()],['el','🧩','Interactive Elements',()=>elementsDlg()],['set','⚙','Settings',()=>settingsDlg()],['rep','📊','Reports',()=>reportsDlg()]];
const STEPS=['Book Info','Units','Edit Page','Preview','Publish'];
const cvUrl=b=>b&&b.cover?surl(b.cover):'';
const siteBase=()=>location.origin+location.pathname.replace(/[^/]*$/,'');
const bookLink=(b,unit)=>siteBase()+'?book='+encodeURIComponent(b.id||slug(b.title).slice(0,40).replace(/-$/,''))+(unit!=null?'&unit='+encodeURIComponent(unit):'');
function copyFallback(t){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0;left:-999px';root.appendChild(x);x.select();try{document.execCommand('copy')}catch(e){}x.remove()}
function copyText(t,btn){try{navigator.clipboard?navigator.clipboard.writeText(t).catch(()=>copyFallback(t)):copyFallback(t)}catch(e){copyFallback(t)}if(btn){const o=btn.textContent;btn.textContent='Copied ✓';setTimeout(()=>btn.textContent=o,1500)}else setSt('saved','✓ Link copied')}
function modal(title,html){const d=document.createElement('div');d.className='mdl';d.innerHTML=`<div class="mbox wide"><h3>${title}</h3>${html}<div class="row"><button class="gh" data-x>Close</button></div></div>`;root.appendChild(d);d.onclick=e=>{if(e.target==d||e.target.closest('[data-x]'))d.remove()};return d}
function fitLayout(){if(!root||!root.classList.contains('ed'))return;const w=root.clientWidth;root.dataset.w=w>=1760?'xl':w>=1280?'lg':w>=1000?'md':'sm'}
function editor(){root.className='ed';root.classList.remove('showL','showR');
 root.innerHTML=`<nav id="nav"><div class="brand2"><div class="crest">🎓</div><b>Cambridge</b><span>Interactive Books</span></div>${NAV.map(([id,i,t])=>`<button class="nvi" data-n="${id}" title="${esc(t)}"><i>${i}</i><span class="nvl">${t}</span></button>`).join('')}<div class="navart"><div class="trophy">🏆</div><p>Create · Teach · Inspire</p></div></nav>
 <div id="shell"><header id="top"><button class="gh" id="tgL" title="Book structure">☰</button><div class="logo2">✏️</div><div class="ttl"><b>Interactive Book Editor</b><small>Create amazing interactive books with ease!</small></div><span style="flex:1"></span>
  <div class="bsw"><span id="bcov"></span><select id="bsel"></select></div><button class="btn-b" id="prevb">▶ Preview Book</button><span id="mst" class="pill saved">✓ Saved</span><button class="btn-g" id="savb">💾 Save Changes</button><button class="gh" id="tgR" title="Properties">⚙</button><button class="avatar" id="usr" title="Account">👤</button>
  <div id="umenu" hidden><button id="rep">📊 Student reports</button><button id="cls">👥 Classes &amp; codes</button><button id="chk">🩺 System check</button><button id="hist">🕘 Version history</button><button id="setb">⚙ Settings</button><button id="back">← Back to the book</button><button id="lo">⎋ Log out</button></div></header>
 <div id="steps"></div>
 <div id="work"><aside id="mL"></aside><main id="mC"><div id="mT"></div><div id="hint"></div><div id="cvw"></div><div id="view"></div></main><aside id="mR"></aside></div><div id="tbx"></div></div>`;
 $('#back').onclick=close;$('#lo').onclick=async()=>{await sb.auth.signOut();close()};$('#hist').onclick=histDlg;$('#setb').onclick=settingsDlg;$('#rep').onclick=reportsDlg;$('#chk').onclick=checkDlg;$('#cls').onclick=classesDlg;
 $('#prevb').onclick=()=>setStep(S.step==4?3:4);$('#savb').onclick=async()=>{clearTimeout(tm);await flush()};
 $('#usr').onclick=e=>{e.stopPropagation();const m=$('#umenu');m.hidden=!m.hidden};root.onclick=e=>{if(!e.target.closest('#umenu')&&e.target.id!='usr'){const m=$('#umenu');m&&(m.hidden=true)}};
 $('#tgL').onclick=()=>{root.classList.toggle('showL');root.classList.remove('showR')};$('#tgR').onclick=()=>{root.classList.toggle('showR');root.classList.remove('showL')};
 $$('.nvi',root).forEach(b=>b.onclick=()=>NAV.find(x=>x[0]==b.dataset.n)[3]());
 $('#bsel').onchange=async e=>{if(e.target.value=='__new')return addBook();S.b=+e.target.value;S.u=S.p=0;S.sel=-1;full()};
 $('#mL').onclick=treeClick;$('#mL').onchange=e=>{if(e.target.id=='pf'){uploadPages(e.target.files);e.target.value=''}};
 const mL=$('#mL');mL.ondragover=e=>{e.preventDefault();const d=$('#drop');d&&d.classList.add('over')};mL.ondragleave=()=>{const d=$('#drop');d&&d.classList.remove('over')};mL.ondrop=e=>{e.preventDefault();uploadPages(e.dataTransfer.files)};
 $('#mR').onclick=e=>{const li=e.target.closest('[data-s]');if(li){S.sel=+li.dataset.s;canvas();panel()}};
 removeEventListener('keydown',keys);addEventListener('keydown',keys);removeEventListener('resize',rsz);addEventListener('resize',rsz);S.step=3;S.prev=false;fitLayout();full()}
function rsz(){if(!root||!root.isConnected)return;fitLayout();if($('#cvw')&&(S.step==3||S.step==4))canvas()}
const full=()=>{hdr();tree();stepsBar();toolbox();center()};
function hdr(){const s=$('#bsel');if(s){s.innerHTML=L.books.map((b,i)=>`<option value="${i}">${esc(b.title)}</option>`).join('')+'<option value="__new">＋ New book…</option>';s.value=L.books.length?S.b:'__new'}
 const c=$('#bcov'),b=BK();if(c)c.innerHTML=b&&cvUrl(b)?`<img src="${esc(cvUrl(b))}" alt="">`:'<span class="bph">📘</span>'}
function stepsBar(){$('#steps').innerHTML=STEPS.map((t,i)=>`<button class="stp${S.step==i+1?' on':''}${S.step>i+1?' done':''}" data-s="${i+1}"><i>${S.step>i+1?'✓':i+1}</i>${t}</button>${i<4?`<span class="ln${S.step>i+1?' on':''}"></span>`:''}`).join('');
 $$('.stp',$('#steps')).forEach(b=>b.onclick=()=>setStep(+b.dataset.s));$$('.nvi',root).forEach(b=>b.classList.toggle('on',b.dataset.n==(S.step==2?'units':'books')))}
function setStep(n){S.step=n;S.prev=n==4;if(n!=4)stopAu();stepsBar();center();const p=$('#prevb');p&&(p.textContent=S.prev?'✎ Back to editing':'▶ Preview Book')}
function center(){const edit=S.step==3||S.step==4;$('#mT').style.display=edit?'':'none';$('#hint').style.display=edit?'':'none';$('#cvw').style.display=edit?'flex':'none';$('#view').style.display=edit?'none':'block';
 if(S.step==1)bookInfoView();else if(S.step==2)unitsView();else if(S.step==5)publishView();else{tbar();canvas()}panel()}

/* ----- center views for steps 1, 2 and 5 ----- */
function bookInfoView(){const b=BK(),v=$('#view');if(!b){v.innerHTML='<div class="empty" style="padding:40px"><div style="font-size:48px">📘</div>No book yet. Use <b>Add New Book</b> in the menu.</div>';return}
 v.innerHTML=`<div class="vcard"><h2>📘 Book information</h2><div class="vgrid"><div><div class="vcov">${cvUrl(b)?`<img src="${esc(cvUrl(b))}" alt="">`:'📘'}</div><label class="up" style="margin-top:12px">⬆ Choose a cover image<input type="file" id="bi_c" accept="image/*" hidden></label></div>
 <div><label class="f">Book title<input id="bi_t" value="${esc(b.title)}"></label><div class="g2"><label class="f">Level<input id="bi_l" value="${esc(b.level||'')}" placeholder="e.g. Beginner"></label><label class="f">Language<input id="bi_g" value="${esc(b.lang||'')}" placeholder="e.g. English"></label></div>
 <label class="f">Student link for this book (opens only this book)<input readonly id="bi_lk" value="${esc(bookLink(b))}"></label><div class="row" style="margin-top:0"><button class="gh" id="bi_cp">⧉ Copy link</button></div>
 <p class="mu">${b.units.length} units · ${b.units.reduce((a,x)=>a+x.pages.length,0)} pages. Changes are saved automatically.</p><div class="row"><button class="btn-b" id="bi_n">Next: Units →</button></div></div></div></div>`;
 const up=(k,el)=>{el.onchange=()=>{b[k]=el.value.trim()||(k=='title'?b.title:'');if(!b[k]&&k!='title')delete b[k];hdr();tree();mark()}};up('title',$('#bi_t'));up('level',$('#bi_l'));up('lang',$('#bi_g'));
 $('#bi_c').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{setSt('saving','Uploading cover…');b.cover=await store(await toWebp(f),'covers')}catch(er){return setSt('error','⚠ '+er.message)}full();mark()};
 $('#bi_cp').onclick=function(){copyText(bookLink(b),this)};$('#bi_n').onclick=()=>setStep(2)}
function unitsView(){const b=BK(),v=$('#view');if(!b){v.innerHTML='<div class="empty" style="padding:40px">No book yet.</div>';return}
 v.innerHTML=`<div class="vcard"><h2>🗂 Units of “${esc(b.title)}”</h2><div class="ugrid">${b.units.map((u,i)=>`<div class="ucard${u.hidden?' hid':''}"><div class="um">${u.pages[0]?`<img src="${esc(surl(u.pages[0].url))}" alt="">`:'📄'}</div><div class="ub"><b>Unit ${u.num}: ${esc(u.title)}</b><small>${u.pages.length} pages${u.hidden?' · hidden from students':''}</small><div class="row"><button class="btn-b" data-open="${i}">✎ Edit pages</button><button class="gh" data-eye="${i}">${u.hidden?'🚫 Show':'👁 Hide'}</button><button class="gh" data-ren="${i}">Rename</button><button class="gh" data-lk="${i}">🔗 Link</button><button class="gh dg" data-del="${i}">🗑</button></div></div></div>`).join('')}<div class="ucard add" id="uadd">＋ Add unit</div></div></div>`;
 $$('[data-open]',v).forEach(x=>x.onclick=()=>{S.u=+x.dataset.open;S.p=0;S.sel=-1;tree();setStep(3)});$$('[data-eye]',v).forEach(x=>x.onclick=()=>toggleUnit(+x.dataset.eye));
 $$('[data-lk]',v).forEach(x=>x.onclick=()=>copyText(bookLink(b,b.units[+x.dataset.lk].num),x));$$('[data-ren]',v).forEach(x=>x.onclick=()=>renUnitDlg(+x.dataset.ren));$$('[data-del]',v).forEach(x=>x.onclick=()=>delUnitDlg(+x.dataset.del));$('#uadd').onclick=addUnitDlg}
function publishView(){const b=BK(),v=$('#view');if(!b){v.innerHTML='<div class="empty" style="padding:40px">No book yet.</div>';return}
 const st=stats(),vis=b.units.filter(u=>!u.hidden).length;
 v.innerHTML=`<div class="vcard"><h2>🚀 Publish “${esc(b.title)}”</h2><p class="mu">Every change is saved to GitHub automatically, and the live book updates about a minute later. Check these points, then send each class the link of its book.</p>
 <div class="chk2">${dirty?'⏳':'✅'} Your changes are ${dirty?'being saved…':'saved'}</div><div class="chk2">${vis?'✅':'⚠️'} ${vis} of ${b.units.length} units are visible to students</div><div class="chk2">${st.media?'✅':'ℹ️'} ${st.media} media files (audio, video, images) used</div><div class="chk2">${G.m=='b2'?'✅ Files are stored on Backblaze (private, opened with class codes)':'ℹ️ Files are stored on GitHub (choose Backblaze in Settings for private storage)'}</div>
 <p style="margin-top:16px"><b>Links for students</b> <span class="mu">— each link opens only that book, not the other books.</span></p>
 ${L.books.map((x,i)=>`<div class="lkrow"><b title="${esc(x.title)}">${esc(x.title)}</b><input readonly value="${esc(bookLink(x))}"><button class="gh" data-cp="${i}">⧉ Copy</button><button class="gh" data-op="${i}">↗ Open</button></div>`).join('')}
 <div class="lkrow"><b>My link (all books)</b><input readonly value="${esc(siteBase())}"><button class="gh" data-cpall>⧉ Copy</button><button class="gh" data-opall>↗ Open</button></div>
 <div class="row" style="justify-content:flex-start"><button class="gh" id="pb_k">🩺 Run system check</button><button class="gh" id="pb_cl">👥 Class codes</button><button class="gh" id="pb_s">📊 Student reports</button></div></div>`;
 $$('[data-cp]',v).forEach(x=>x.onclick=()=>copyText(bookLink(L.books[+x.dataset.cp]),x));$$('[data-op]',v).forEach(x=>x.onclick=()=>window.open(bookLink(L.books[+x.dataset.op]),'_blank','noopener'));
 $('[data-cpall]',v).onclick=function(){copyText(siteBase(),this)};$('[data-opall]',v).onclick=()=>window.open(siteBase(),'_blank','noopener');
 $('#pb_k').onclick=checkDlg;$('#pb_cl').onclick=classesDlg;$('#pb_s').onclick=reportsDlg}

/* ----- book structure panel ----- */
function tree(){const b=BK(),u=UN(),np=b?b.units.reduce((a,x)=>a+x.pages.length,0):0;let h='<div class="bs-h"><span>Book Structure</span></div>';
 if(b)h+=`<div class="bcard"><div class="cov">${cvUrl(b)?`<img src="${esc(cvUrl(b))}" alt="">`:'📘'}</div><div><b>${esc(b.title)}</b>${b.level?`<span class="lvl">${esc(b.level)}</span>`:''}<small>${b.units.length} Units · ${np} Pages</small></div></div><button class="gh wide" id="bset">⚙ Book Settings</button>${G.m=='b2'?'<button class="gh wide" id="mig">☁ Move this book’s files to Backblaze</button>':''}`;else h+='<p class="mu">No books yet. Use “Add New Book” in the menu.</p>';
 if(b)h+=`<div class="sec2"><div class="sh"><span>⌄ Units</span><button id="addU">＋ Add Unit</button></div>${b.units.map((y,ui)=>`<div class="ut${ui==S.u?' on':''}${y.hidden?' hid':''}" data-u="${ui}"><div class="ut-t">${y.pages[0]?`<img src="${esc(surl(y.pages[0].url))}" alt="" loading="lazy">`:'📄'}</div><span><b>Unit ${y.num}: ${esc(y.title)}</b><small>${y.pages.length} Pages${y.hidden?' · hidden':''}</small></span><i class="ic2" data-eye="${ui}" title="Show / hide for students">${y.hidden?'🚫':'👁'}</i><i class="ic2" data-menu="${ui}" title="More">⋮</i></div>`).join('')||'<p class="mu">No units yet.</p>'}</div>`;
 if(u)h+=`<div class="sec2"><div class="sh"><span>Page Thumbnails</span></div><label class="drop" id="drop"><input type="file" id="pf" multiple accept="image/*" hidden>⬆ Drop page images here<br>or click to choose<small>Name files like p94.jpg · auto-optimized to WebP</small></label><div class="th">${u.pages.map((p,i)=>`<div class="t ${i==S.p?'on':''}${p.part=='wb'?' wb':''}" data-p="${i}"><img loading="lazy" src="${esc(surl(p.url))}" alt="">${p.lesson?`<i class="lt">${esc(p.lesson)}</i>`:''}<span>${p.part=='wb'?'WB ':''}${esc(p.label)}</span>${p.hs.length?`<b>${p.hs.length}</b>`:''}</div>`).join('')}</div></div>`;
 $('#mL').innerHTML=h}
async function bookSettingsDlg(){const b=BK();if(!b)return;const v=await dlg('Book settings',[{label:'Title',name:'t',value:b.title},{label:'Level',name:'l',value:b.level||''},{label:'Language',name:'g',value:b.lang||''},{label:'Cover image (optional)',name:'c',file:1}],'Save');
 if(v){b.title=v.t.trim()||b.title;b.level=v.l.trim();b.lang=v.g.trim();if(v.c&&v.c.size){try{setSt('saving','Uploading cover…');b.cover=await store(await toWebp(v.c),'covers')}catch(er){return setSt('error','⚠ '+er.message)}}full();mark()}}
async function addUnitDlg(){const b=BK();if(!b)return alert('Add a book first.');const v=await dlg('New unit',[{label:'Unit number',name:'n',value:b.units.length?Math.max(...b.units.map(x=>x.num))+1:1,num:1},{label:'Unit title',name:'t',value:''}],'Add');
 if(v&&+v.n&&v.t.trim()){b.units.push({num:+v.n,title:v.t.trim(),pages:[]});b.units.sort((x,y)=>x.num-y.num);S.u=b.units.findIndex(x=>x.num==+v.n);S.p=0;S.sel=-1;full();mark()}}
async function renUnitDlg(i){S.u=i;const u=UN(),v=await dlg('Edit unit',[{label:'Number',name:'n',value:u.num,num:1},{label:'Title',name:'t',value:u.title}],'Save');
 if(v&&+v.n&&v.t.trim()){u.num=+v.n;u.title=v.t.trim();BK().units.sort((x,y)=>x.num-y.num);S.u=BK().units.indexOf(u);full();mark()}}
async function delUnitDlg(i){S.u=i;const v=await dlg('Delete unit?',[{html:`Delete <b>Unit ${UN().num}</b> with all its pages and buttons? (You can bring it back from History.)`}],'Delete',1);if(v){BK().units.splice(S.u,1);S.u=0;S.p=0;S.sel=-1;full();mark()}}
function toggleUnit(i){const u=BK().units[i];if(u.hidden)delete u.hidden;else u.hidden=true;full();mark()}
function popMenu(anchor,items){$$('.menu',root).forEach(m=>m.remove());const r=anchor.getBoundingClientRect(),m=document.createElement('div');m.className='menu';m.innerHTML=items.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join('');m.style.left=Math.max(6,Math.min(r.left,innerWidth-190))+'px';m.style.top=(r.bottom+4)+'px';root.appendChild(m);
 const off=ev=>{if(!m.contains(ev.target)){m.remove();document.removeEventListener('pointerdown',off,true)}};setTimeout(()=>document.addEventListener('pointerdown',off,true),0);
 $$('button',m).forEach(b=>b.onclick=()=>{m.remove();document.removeEventListener('pointerdown',off,true);items[+b.dataset.i][1]()})}
async function treeClick(e){const t=e.target;
 if(t.closest('#bset'))return bookSettingsDlg();if(t.closest('#mig'))return migrate();if(t.closest('#addU'))return addUnitDlg();
 const ey=t.closest('[data-eye]');if(ey){toggleUnit(+ey.dataset.eye);return}
 const mn=t.closest('[data-menu]');if(mn){const i=+mn.dataset.menu;popMenu(mn,[['✎ Rename / edit',()=>renUnitDlg(i)],['👁 Show / hide for students',()=>toggleUnit(i)],['🔗 Copy student link to this unit',()=>copyText(bookLink(BK(),BK().units[i].num))],['🗑 Delete unit',()=>delUnitDlg(i)]]);return}
 const th=t.closest('[data-p]');if(th){S.p=+th.dataset.p;S.sel=-1;if(S.step!=3&&S.step!=4)setStep(3);full();root.classList.remove('showL');return}
 const ut=t.closest('[data-u]');if(ut){S.u=+ut.dataset.u;S.p=0;S.sel=-1;full()}}

/* ----- toolbar ----- */
const TOOLS=[['select','↖','Select'],['btn','🔘','Add Button'],['circle','◯','Add Hotspot'],['blank','👁','Add Blank'],['note','💬','Add Answer'],['audio','🎧','Add Audio'],['video','▶','Add Video'],['question','❓','Add Question'],['popup','🖼','Add Image'],['flash','🗂','Add Cards'],['shape','⬜','Add Shape'],['text','🅣','Add Text'],['link','🔗','Add Match'],['target','🎯','Add Target']];
function pickTool(t,pre){if(t!='select'&&!PG()){alert('Choose or upload a page first.');return}S.tool=t;S.preset=pre||null;if(t!='select')S.sel=-1;if(S.step!=3)setStep(3);else{tbar();canvas();panel()}toolbox();root.classList.remove('showL','showR')}
function tbar(){$('#mT').innerHTML=`<div class="tt">${TOOLS.map(([k,i,n])=>`<button class="tool t-${k}${S.tool==k&&!S.prev?' on':''}" data-t="${k}" title="${n}"><i>${i}</i><span class="tl">${n}</span></button>`).join('')}</div><div class="tc"><div class="grp"><button class="ib" id="un" title="Undo (Ctrl+Z)">↶</button><button class="ib" id="re" title="Redo (Ctrl+Y)">↷</button><button class="ib" id="zo" title="Zoom out">−</button><small style="min-width:44px;text-align:center;font-weight:700;color:#14284d">${Math.round(S.zoom*100)}%</small><button class="ib" id="zi" title="Zoom in">＋</button></div><div class="grp">${[['desk','🖥','Desktop'],['tab','▭','Tablet'],['phone','📱','Phone']].map(([d,i,n])=>`<button class="dv${S.dev==d?' on':''}" data-dev="${d}">${i} ${n}</button>`).join('')}</div></div>`;
 $$('[data-t]',$('#mT')).forEach(b=>b.onclick=()=>pickTool(b.dataset.t));
 $('#un').onclick=undo;$('#re').onclick=redo;$('#zo').onclick=()=>{S.zoom=Math.max(.6,S.zoom-.2);tbar();canvas()};$('#zi').onclick=()=>{S.zoom=Math.min(2.6,S.zoom+.2);tbar();canvas()};
 $$('[data-dev]',$('#mT')).forEach(b=>b.onclick=()=>{S.dev=b.dataset.dev;if(S.dev!='desk'&&S.step!=4)setStep(4);else{tbar();canvas()}});
 $('#hint').textContent=S.prev?'Preview: click the buttons exactly like the students will see them.':S.tool=='select'?'Click a button to edit it · drag to move · drag corners to resize. Pick a tool to add a new one.':(KINDS[S.tool].h)}

/* ----- bottom toolbox ----- */
const TB_EL=[['btn','Button','🔘','#dce8ff'],['audio','Audio','🎵','#d9f5e6'],['video','Video','▶','#e6dcff'],['question','Question','❓','#ffe6cc'],['popup','Image','🖼','#d9f5e6'],['text','Text','🅣','#dce8ff'],['shape','Shape','⬛','#dce8ff',{sh:'rect'}],['shape','Arrow','➜','#dce8ff',{sh:'arrow',dir:'se'}],['shape','Circle','⬤','#dce8ff',{sh:'ellipse'}],['text','Label','Aa','#ffe0f0',{a:'Label',bg:'#fff6c8',fs:18}]];
function toolbox(){const T=$('#tbx');if(!T)return;const tab=S.tbx||'el';let items=[];
 if(tab=='el')items=TB_EL.map(([t,n,i,bg,pre])=>[i,n,bg,()=>pickTool(t,pre)]);
 else if(tab=='media')items=[['🎧','Add Audio','#d9f5e6',()=>pickTool('audio')],['🎬','Add Video','#e6dcff',()=>pickTool('video')],['🖼','Add Image','#d9f5e6',()=>pickTool('popup')],['📚','Media Library','#dce8ff',mediaDlg],['⬆','Upload Pages','#ffe6cc',()=>{const f=$('#pf');f?f.click():alert('Open a unit first.')}]].concat(G.m=='b2'?[['☁','Move to Backblaze','#dce8ff',migrate]]:[]);
 else if(tab=='tpl')items=BUILTIN.map(t=>['📑',t.name.replace(/ \(.*\)/,''),'#e6dcff',()=>applyTplById(t)]).concat([['💾','Save page as template','#d9f5e6',saveTpl],['📂','My templates','#dce8ff',tplDlg]]);
 else items=[['🔲','Select all','#dce8ff',()=>{if(!PG())return;S.set=new Set(HS().map((_,i)=>i));canvas();panel()}],['🔒','Lock all','#ffe6cc',()=>{if(PG()){snap();HS().forEach(x=>x.locked=true);canvas();panel();mark()}}],['🔓','Unlock all','#d9f5e6',()=>{if(PG()){snap();HS().forEach(x=>delete x.locked);canvas();panel();mark()}}],['⎘','Duplicate page','#dce8ff',dupPage],['📋','Paste buttons','#e6dcff',paste],['↶','Undo','#ffe0f0',undo],['↷','Redo','#ffe0f0',redo],['⇅','Sort by lesson','#dce8ff',()=>{const u=UN();if(!u)return;const c=PG();sortPages(u);S.p=u.pages.indexOf(c);full();mark()}],['📚','Set lessons','#d9f5e6',lessonMapDlg]];
 if(S.tbxMin==null)S.tbxMin=innerHeight<820;T.className=S.tbxMin?'min':'';
 T.innerHTML=`<div class="tb-main"><div class="tb-tabs">${[['el','Page Elements'],['media','Media'],['tpl','Templates'],['quick','Quick Tools']].map(([k,n])=>`<button data-tab2="${k}" class="${tab==k?'on':''}">${n}</button>`).join('')}<span class="sp"></span><button class="col" id="tbxm">${S.tbxMin?'▴ Show toolbox':'▾ Hide'}</button></div><div class="tb-body">${items.map((c,i)=>`<button class="tcard" data-ix="${i}"><i style="background:${c[2]}">${c[0]}</i>${esc(c[1])}</button>`).join('')}</div></div>
 <div class="tpro"><span class="owl">🦉</span><div><b>💡 Pro Tip!</b>Drag and drop elements onto your page, and set their actions easily.</div></div>`;
 $$('[data-tab2]',T).forEach(b=>b.onclick=()=>{S.tbx=b.dataset.tab2;toolbox()});$('#tbxm').onclick=()=>{S.tbxMin=!S.tbxMin;toolbox();rsz()};$$('.tcard',T).forEach(b=>b.onclick=()=>items[+b.dataset.ix][3]())}
function dupPage(){const p=PG();if(!p)return;const c=JSON.parse(JSON.stringify(p));c.label=p.label+'b';UN().pages.splice(S.p+1,0,c);S.p++;full();mark()}
function applyTplById(t){if(!PG())return alert('Choose a page first.');snap();const start=HS().length;t.hs.forEach(h=>PG().hs.push(JSON.parse(JSON.stringify(h))));S.set=new Set(t.hs.map((_,i)=>start+i));if(S.step!=3)setStep(3);else{canvas();panel();tree()}mark()}

/* ----- menu dialogs ----- */
function stats(){let units=0,pages=0,btns=0,qs=0;const media=new Set();L.books.forEach(b=>b.units.forEach(u=>{units++;u.pages.forEach(p=>{pages++;p.hs.forEach(h=>{btns++;if(h.k=='question')qs++;if(h.m)media.add(h.m)})})}));return{books:L.books.length,units,pages,btns,qs,media:media.size}}
function dashboardDlg(){const s=stats(),d=modal('🏠 Dashboard',`<div class="sgrid">${[['📚','Books',s.books],['🗂','Units',s.units],['📄','Pages',s.pages],['🔘','Buttons',s.btns],['❓','Questions',s.qs],['🎞','Media files',s.media]].map(([i,n,v])=>`<div class="stat"><b>${v}</b><span>${i} ${n}</span></div>`).join('')}</div><div class="row" style="justify-content:flex-start;margin-top:0"><button class="btn-b" data-go="edit">✎ Continue editing</button><button class="gh" data-go="rep">📊 Reports</button><button class="gh" data-go="cls">👥 Classes</button><button class="gh" data-go="chk">🩺 System check</button><button class="gh" data-go="hist">🕘 History</button></div>`);
 $$('[data-go]',d).forEach(b=>b.onclick=()=>{d.remove();({edit:()=>setStep(3),rep:reportsDlg,cls:classesDlg,chk:checkDlg,hist:histDlg})[b.dataset.go]()})}
function myBooksDlg(){const d=modal('📚 My books',`<div class="mgrid">${L.books.map((b,i)=>`<button class="mi" data-b="${i}" style="text-align:left;cursor:pointer"><div class="pv">${cvUrl(b)?`<img src="${esc(cvUrl(b))}" alt="">`:'📘'}</div><b>${esc(b.title)}</b><small>${esc(b.level||'')} ${b.units.length} units</small></button>`).join('')}<button class="mi" id="mbn" style="cursor:pointer;justify-content:center;align-items:center;color:#1769ff;font-weight:800;font-size:15px;min-height:150px">＋ New book</button></div>`);
 $$('[data-b]',d).forEach(b=>b.onclick=()=>{S.b=+b.dataset.b;S.u=S.p=0;S.sel=-1;d.remove();full()});$('#mbn',d).onclick=()=>{d.remove();addBook()}}
function mediaItems(){const m=new Map(),add=(u,type,where)=>{if(!u)return;const e=m.get(u)||{u,type,where:[]};e.where.push(where);m.set(u,e)};
 L.books.forEach(b=>{b.cover&&add(b.cover,'image',b.title+' · cover');b.units.forEach(un=>un.pages.forEach(p=>{add(p.url,'image','Unit '+un.num+' · '+(p.part=='wb'?'WB ':'p. ')+p.label);p.hs.forEach(h=>{if(h.m&&!/youtu/.test(h.m))add(h.m,h.k=='popup'?'image':h.k=='btn'?(h.act=='video'?'video':'audio'):h.k,'Unit '+un.num+' · p. '+p.label)})}))});return[...m.values()]}
function mediaDlg(){const items=mediaItems();let f='all';const d=modal('🖼 Media library','<div id="ml"></div>'),sel=HS()[S.sel],want=sel?(sel.k=='popup'?'image':sel.k=='btn'?(sel.act=='video'?'video':'audio'):sel.k):'';
 const draw=()=>{const list=items.filter(x=>f=='all'||x.type==f);$('#ml',d).innerHTML=`<div class="row" style="margin-top:0;justify-content:flex-start">${[['all','All'],['image','Images'],['audio','Audio'],['video','Video']].map(([k,n])=>`<button class="gh${f==k?' on':''}" data-f="${k}">${n} (${k=='all'?items.length:items.filter(x=>x.type==k).length})</button>`).join('')}</div><div class="mgrid">${list.map((x,i)=>`<div class="mi"><div class="pv">${x.type=='image'?`<img loading="lazy" src="${esc(surl(x.u))}" alt="">`:x.type=='audio'?'🎧':'🎬'}</div><b style="word-break:break-all">${esc(x.u.split('/').pop().replace(/^[0-9a-f]{10}-/,''))}</b><small>${x.where.length} use${x.where.length>1?'s':''} · ${esc(x.where[0])}</small>${x.type=='audio'?`<button class="gh" data-p="${i}">▶ Play</button>`:''}${x.type==want&&want?`<button class="btn-b" data-u="${i}">Use on selected button</button>`:''}</div>`).join('')||'<p class="mu">No files yet.</p>'}</div>`;
  $$('[data-f]',d).forEach(b=>b.onclick=()=>{f=b.dataset.f;draw()});$$('[data-p]',d).forEach(b=>b.onclick=()=>{const a=new Audio(surl(list[+b.dataset.p].u));Promise.resolve(a.play()).catch(()=>{})});
  $$('[data-u]',d).forEach(b=>b.onclick=()=>{snap();sel.m=list[+b.dataset.u].u;mark();d.remove();canvas();panel()})};draw()}
function questionsDlg(){const b=BK();if(!b)return;const rows=[];b.units.forEach((u,ui)=>u.pages.forEach((p,pi2)=>p.hs.forEach((h,i)=>{if(h.k=='question')rows.push({ui,pi:pi2,i,u,p,h})})));
 const d=modal('📝 Questions &amp; tests',`<div class="row" style="margin-top:0;justify-content:flex-start"><button class="btn-b" id="qa">＋ Add a question to this page</button></div>${rows.map((r,k)=>`<div class="hv"><span>Unit ${r.u.num} · ${r.p.part=='wb'?'WB ':'page '}${esc(r.p.label)}<small>${esc(({mcq:'Multiple choice',tf:'True / False',fill:'Fill in'})[(r.h.q||{}).type]||'Question')} — ${esc(((r.h.q||{}).t||'(no text yet)').slice(0,90))}</small></span><button class="gh" data-q="${k}">Open</button></div>`).join('')||'<p class="mu">No questions in this book yet. Use “Add Question” to create one.</p>'}`);
 $('#qa',d).onclick=()=>{d.remove();pickTool('question')};$$('[data-q]',d).forEach(x=>x.onclick=()=>{const r=rows[+x.dataset.q];S.u=r.ui;S.p=r.pi;d.remove();setStep(3);S.sel=r.i;full()})}
function elementsDlg(){const b=BK(),cnt=k=>b?b.units.reduce((a,u)=>a+u.pages.reduce((c,p)=>c+p.hs.filter(h=>h.k==k).length,0),0):0;
 const d=modal('🧩 Interactive elements',`<p class="mu">Pick an element, then click on the page to place it.</p><div class="mgrid">${TOOLS.filter(t=>t[0]!='select').map(([k,i,n])=>`<button class="mi" data-k="${k}" style="text-align:left;cursor:pointer"><div class="pv" style="height:54px">${i}</div><b>${n.replace('Add ','')}</b><small>${esc(KINDS[k].h)}</small><small><b>${cnt(k)}</b> in this book</small></button>`).join('')}</div>`);
 $$('[data-k]',d).forEach(x=>x.onclick=()=>{d.remove();pickTool(x.dataset.k)})}

const sumry=x=>/audio|video|popup/.test(x.k)?(x.m||'no file').split('/').pop():x.k=='question'?((x.q&&x.q.t)||'(no text yet)').slice(0,26):x.k=='flash'?(x.cards||[]).length+' cards':x.k=='shape'?(x.sh||'rect'):x.k=='link'?'match line':x.k=='target'?'tap target':(x.a||'').replace(/<[^>]+>/g,' ').slice(0,26);
const bookBox=(t)=>dlg(t,[{label:'Book title',name:'t',value:''},{label:'Level (e.g. Beginner)',name:'l',value:''},{label:'Language',name:'g',value:'English'}],'Create');
async function addBook(){const v=await bookBox('New book');hdr();if(v&&v.t.trim()){L.books.push({id:slug(v.t)+'-'+Date.now().toString(36),title:v.t.trim(),level:v.l.trim(),lang:v.g.trim(),cover:'',units:[]});S.b=L.books.length-1;S.u=S.p=0;S.sel=-1;full();mark()}}

const lk=l=>/^\d/.test(l||'')?String(l).split('.').map(n=>+n||0):[-1];
const cmpA=(a,b)=>{for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]??-2)-(b[i]??-2);if(d)return d}return 0};
function sortPages(u){u.pages=u.pages.map((p,i)=>[p,i]).sort(([a,i],[b,j])=>cmpA(lk(a.lesson),lk(b.lesson))||((a.part=='wb')-(b.part=='wb'))||((parseInt(a.label)||0)-(parseInt(b.label)||0))||i-j).map(x=>x[0])}
function insertPage(u,pg){const idx=u.pages.map((p,i)=>[p,i]).filter(([p])=>pg.lesson&&p.lesson==pg.lesson);if(!idx.length){u.pages.push(pg);return}
 const same=idx.filter(([p])=>(p.part||'sb')==pg.part);if(same.length){u.pages.splice(same[same.length-1][1]+1,0,pg);return}
 pg.part=='wb'?u.pages.splice(idx[idx.length-1][1]+1,0,pg):u.pages.splice(idx[0][1],0,pg)}
const lessonsOf=u=>[...new Set((u?u.pages:[]).map(p=>p.lesson).filter(Boolean))];
async function lessonMapDlg(){const u=UN();if(!u)return;
 const v=await dlg('Set lessons for all pages',[{html:'One lesson per line, like <b>6.1: 94-95</b>. Start a line with <b>WB</b> for Workbook pages, for example <b>WB 6.1: 12-14</b>. Pages are matched by their page number.'},{label:'Lessons',name:'m',ta:1,value:''}],'Apply');if(!v)return;let n=0;
 v.m.split('\n').forEach(line=>{const m=line.match(/^\s*(WB\s+)?([^:]+):\s*(.+)$/i);if(!m)return;const wb=!!m[1],les=m[2].trim(),set=new Set();
  m[3].split(',').forEach(t=>{t=t.trim();const r=t.match(/^(\d+)\s*-\s*(\d+)$/);if(r)for(let i=+r[1];i<=+r[2];i++)set.add(i);else if(/^\d+$/.test(t))set.add(+t)});
  u.pages.forEach(p=>{if(set.has(parseInt(p.label))&&((p.part=='wb')==wb)){p.lesson=les;n++}})});
 full();mark();alert(n+' page'+(n==1?'':'s')+' updated')}
async function uploadPages(files){const u=UN();if(!u)return alert('Add a unit first');const num=f=>+f.name.replace(/\D/g,'')||0,fl=[...files].filter(f=>/^image\//.test(f.type)).sort((a,b)=>num(a)-num(b));if(!fl.length)return;
 const cur=PG()||{},v=await dlg('Add '+fl.length+' page'+(fl.length>1?'s':''),[{label:'Lesson (e.g. 6.1) — optional',name:'l',value:cur.lesson||''},{label:'Part',name:'p',sel:[['sb','Student Book'],['wb','Workbook']],value:cur.part||'sb'}],'Upload');if(!v)return;
 const lesson=v.l.trim(),part=v.p;let n=0;
 for(const f of fl){setSt('saving',`Uploading ${++n}/${fl.length}…`);const lab=f.name.replace(/\D/g,'')||f.name.replace(/\.\w+$/,'');
  try{const url=await store(await toWebp(f),'pages'),ex=u.pages.find(p=>p.label==lab&&(p.part||'sb')==part);if(ex)ex.url=url;else{const pg={label:lab,part,url,hs:[]};if(lesson)pg.lesson=lesson;insertPage(u,pg)}}catch(e){return setSt('error','⚠ '+e.message)}}
 full();mark()}
async function migrate(){const b=BK();let n=0,tot=0;const jobs=[];
 const add=(o,k,kind)=>{if(o[k]&&!isAbs(o[k]))jobs.push([o,k,kind])};add(b,'cover','covers');
 b.units.forEach(u=>u.pages.forEach(p=>{add(p,'url','pages');p.hs.forEach(h=>add(h,'m',h.k))}));tot=jobs.length;
 if(!tot)return alert('Everything in this book is already on Backblaze ✓');
 for(const[o,k,kind]of jobs){setSt('saving',`Moving ${++n}/${tot}…`);try{const r=await fetch(new URL(o[k],location.href).href);if(!r.ok)throw new Error('Could not read '+o[k]);const blob=await r.blob();o[k]=await store(new File([blob],o[k].split('/').pop(),{type:blob.type}),kind)}catch(e){setSt('error','⚠ '+e.message);full();mark();return}}
 full();mark();alert('Done ✓ '+tot+' files moved. You can now delete the old pages/audio folders from GitHub.')}

/* ---------- toolbar / canvas ---------- */
function canvas(){const w=$('#cvw'),p=PG();if(!p){w.innerHTML='<div class="empty"><div style="font-size:42px">📄</div>Choose or upload a page on the left.</div>';return}
 let H=Math.min(w.clientHeight-26,(w.clientWidth-26)/.8)*S.zoom;const dv=S.prev&&S.dev!='desk';if(dv)H=S.dev=='phone'?460:720;
 w.innerHTML=`${dv?`<div class="devf ${S.dev}">`:''}<div id="stg" style="height:${H}px;width:${H*.8}px;--u:${H/100}px"><img src="${esc(surl(p.url))}" alt="">${decoSVG(p.hs)}${linkSVGed(p.hs)}<div id="lay" class="t-${S.tool}${S.prev?' prev':''}"></div></div>${dv?'</div>':''}`;
 if(S.prev){renderPage($('#stg'),p);return}const lay=$('#lay');p.hs.forEach(h=>{if(h.k=='text')lay.appendChild(mk(h))});p.hs.forEach((h,i)=>{if(h.k=='link')linkNodes(h,i).forEach(n=>lay.appendChild(n));else lay.appendChild(node(h,i))});lay.onpointerdown=lpd}
const lineSvg=h=>`<line x1="${h.x*.8}" y1="${h.y}" x2="${h.x2*.8}" y2="${h.y2}" stroke="${h.c||'#17a05a'}" stroke-width=".8" stroke-dasharray="2 1.2" stroke-linecap="round"/>`;
const linkSVGed=hs=>`<svg class="deco" id="elk" viewBox="0 0 80 100">${hs.filter(h=>h.k=='link').map(lineSvg).join('')}</svg>`;
function linkNodes(h,i){return [['a',h.x,h.y,`<span class="n">${i+1}</span>A`],['b',h.x2,h.y2,'B']].map(([e,x,y,t])=>{const d=document.createElement('div');d.className=`e ed-link${e=='b'?' b':''}${S.set.has(i)?' sel':''}${h.locked?' lk':''}`;d.dataset.i=i;d.dataset.end=e;d.style.left=x+'%';d.style.top=y+'%';if(h.c)d.style.setProperty('--c',h.c);d.innerHTML=t+(h.locked&&e=='a'?'<b class="lkb">🔒</b>':'');return d})}
function node(h,i){const d=document.createElement('div'),bx=KINDS[h.k].box;d.className=`e ed-${h.k}${S.set.has(i)?' sel':''}${h.locked?' lk':''}`;d.dataset.i=i;d.style.left=h.x+'%';d.style.top=h.y+'%';if(bx){d.style.width=h.w+'%';d.style.height=h.h+'%'}if(h.c)d.style.setProperty('--c',h.c);if(h.k=='btn'){d.style.background=h.bg||'#1769ff';d.style.color=h.tc||'#fff';d.style.borderRadius=(h.br==null?12:h.br)+'px'}
 d.innerHTML=`<span class="n">${i+1}</span>`+(h.locked?'<b class="lkb">🔒</b>':'')+(h.k=='btn'?`<em>${esc((h.ic?h.ic+' ':'')+(h.a||'Button'))}</em>`:h.k=='blank'?`<em>${esc(h.a||'?')}</em>`:GL[h.k]||'')+(bx&&i==S.sel&&!h.locked?['nw','ne','sw','se'].map(c=>`<i class="hd ${c}" data-h="${c}"></i>`).join(''):'');return d}

/* ---------- history (undo/redo) ---------- */
const snap=()=>{const p=PG();if(p){hist.push({p,j:JSON.stringify(p.hs)});redoS=[];if(hist.length>60)hist.shift()}};
function restore(h,from,to){const e=from.pop();if(!e)return;to.push({p:e.p,j:JSON.stringify(e.p.hs)});e.p.hs=JSON.parse(e.j);S.sel=-1;canvas();panel();tree();mark()}
const undo=()=>restore(0,hist,redoS),redo=()=>restore(0,redoS,hist);

/* ---------- canvas interaction ---------- */
function lpd(e){const R=$('#stg').getBoundingClientRect(),pt=ev=>[(ev.clientX-R.left)/R.width*100,(ev.clientY-R.top)/R.height*100],[x0,y0]=pt(e);
 const nd=e.target.closest('.e'),hd=e.target.closest('.hd');
 if(S.tool=='select'){
  if(!nd){const dr=document.createElement('div');dr.className='dr';$('#lay').appendChild(dr);const cx0=e.clientX,cy0=e.clientY;
   const mv=ev=>{const[x,y]=pt(ev);dr.style.cssText=`left:${Math.min(x0,x)}%;top:${Math.min(y0,y)}%;width:${Math.abs(x-x0)}%;height:${Math.abs(y-y0)}%`};
   const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);dr.remove();const a=[Math.min(cx0,ev.clientX),Math.min(cy0,ev.clientY),Math.max(cx0,ev.clientX),Math.max(cy0,ev.clientY)];
    if(a[2]-a[0]<6&&a[3]-a[1]<6){if(!e.shiftKey){S.sel=-1;canvas();panel()}return}
    const set=e.shiftKey?new Set(S.set):new Set();$$('.e',$('#lay')).forEach(n=>{const r=n.getBoundingClientRect();if(r.right>=a[0]&&r.left<=a[2]&&r.bottom>=a[1]&&r.top<=a[3])set.add(+n.dataset.i)});S.set=set;canvas();panel()};
   addEventListener('pointermove',mv);addEventListener('pointerup',up);return}
  const i=+nd.dataset.i;
  if(e.shiftKey||e.ctrlKey||e.metaKey){S.set.has(i)?S.set.delete(i):S.set.add(i);canvas();panel();return}
  if(!S.set.has(i)){S.sel=i;canvas();panel()}
  const ids=[...S.set].filter(j=>!HS()[j].locked);if(HS()[i].locked||!ids.length)return;
  const mode=hd?hd.dataset.h:(nd.dataset.end&&S.set.size==1?'end'+nd.dataset.end:'move'),orig=new Map(ids.map(j=>[j,{...HS()[j]}])),before=JSON.stringify(HS());let moved=false;
  const place=j=>{const g=HS()[j];if(g.k=='link'){$$(`.e[data-i="${j}"]`).forEach(n=>{const b=n.dataset.end=='b';n.style.left=(b?g.x2:g.x)+'%';n.style.top=(b?g.y2:g.y)+'%'});const el=$('#elk');if(el)el.innerHTML=HS().filter(h=>h.k=='link').map(lineSvg).join('');return}const n=$(`.e[data-i="${j}"]`);if(n){n.style.left=g.x+'%';n.style.top=g.y+'%';if(KINDS[g.k].box){n.style.width=g.w+'%';n.style.height=g.h+'%'}}};
  const mv=ev=>{const[x,y]=pt(ev),dx=x-x0,dy=y-y0;if(!moved){if(Math.abs(dx)+Math.abs(dy)<.3)return;moved=true;hist.push({p:PG(),j:before});redoS=[]}
   if(mode=='move')ids.forEach(j=>{const g=HS()[j],o=orig.get(j),bx=KINDS[g.k].box;if(g.k=='link'){g.x=r2(clamp(o.x+dx,0,100));g.y=r2(clamp(o.y+dy,0,100));g.x2=r2(clamp(o.x2+dx,0,100));g.y2=r2(clamp(o.y2+dy,0,100));place(j);return}g.x=r2(clamp(o.x+dx,0,bx?100-g.w:100));g.y=r2(clamp(o.y+dy,0,bx?100-g.h:100));place(j)});
   else if(mode=='enda'||mode=='endb'){const g=HS()[i],o=orig.get(i);if(mode=='enda'){g.x=r2(clamp(o.x+dx,0,100));g.y=r2(clamp(o.y+dy,0,100))}else{g.x2=r2(clamp(o.x2+dx,0,100));g.y2=r2(clamp(o.y2+dy,0,100))}place(i)}
   else{const h=HS()[i],o=orig.get(i);let X=o.x,Y=o.y,W=o.w,Hh=o.h;if(mode.includes('w')){X=o.x+dx;W=o.w-dx}if(mode.includes('e'))W=o.w+dx;if(mode.includes('n')){Y=o.y+dy;Hh=o.h-dy}if(mode.includes('s'))Hh=o.h+dy;
    if(W<2){W=2;X=mode.includes('w')?o.x+o.w-2:X}if(Hh<1.5){Hh=1.5;Y=mode.includes('n')?o.y+o.h-1.5:Y}h.x=r2(X);h.y=r2(Y);h.w=r2(W);h.h=r2(Hh);place(i)}};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved){mark();panel()}};addEventListener('pointermove',mv);addEventListener('pointerup',up);return}
 const k=S.tool;
 if(k=='link'){const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg'),ln=document.createElementNS(ns,'line');sv.setAttribute('class','deco');sv.setAttribute('viewBox','0 0 80 100');
  [['x1',x0*.8],['y1',y0],['x2',x0*.8],['y2',y0],['stroke','#e5173f'],['stroke-width','.8']].forEach(([a,v])=>ln.setAttribute(a,v));sv.appendChild(ln);$('#lay').appendChild(sv);
  const mv=ev=>{const[x,y]=pt(ev);ln.setAttribute('x2',x*.8);ln.setAttribute('y2',y)};
  const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);sv.remove();let[x,y]=pt(ev);if(!(Math.hypot((x-x0)*.8,y-y0)>=3)){x=Math.min(100,x0+18);y=y0}
   const h={k:'link',x:r2(x0),y:r2(y0),x2:r2(clamp(x,0,100)),y2:r2(clamp(y,0,100)),w:0,h:0,a:null,m:null};snap();PG().hs.push(h);S.sel=HS().length-1;S.tool='select';S.tab='gen';tbar();canvas();panel();tree();mark()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);return}
 const bx=KINDS[k].box,dr=document.createElement('div');dr.className='dr';$('#lay').appendChild(dr);
 const mv=ev=>{if(!bx)return;const[x,y]=pt(ev);dr.style.cssText=`left:${Math.min(x0,x)}%;top:${Math.min(y0,y)}%;width:${Math.abs(x-x0)}%;height:${Math.abs(y-y0)}%`};
 const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);dr.remove();const[x,y]=pt(ev);let h;
  if(bx){let w=Math.abs(x-x0),hh=Math.abs(y-y0),lx=Math.min(x0,x),ly=Math.min(y0,y);if(w<2||hh<1.5){[w,hh]=DEFBOX[k]||[16,4];lx=x0-w/2;ly=y0-hh/2}h={k,x:r2(clamp(lx,0,100-w)),y:r2(clamp(ly,0,100-hh)),w:r2(w),h:r2(hh),a:null,m:null}}
  else h={k,x:r2(x0),y:r2(y0),w:0,h:0,a:null,m:null};
  initKind(h);if(S.preset){Object.assign(h,S.preset);S.preset=null}snap();PG().hs.push(h);S.sel=HS().length-1;S.tool='select';S.tab='gen';tbar();canvas();panel();tree();mark();const f=$('#ia');f&&f.focus()};
 addEventListener('pointermove',mv);addEventListener('pointerup',up)}
function keys(e){if(!root.isConnected||!$('#cvw')||S.step==1||S.step==2||S.step==5)return;if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const mod=e.ctrlKey||e.metaKey;
 if(mod&&e.key=='z'&&!e.shiftKey){e.preventDefault();return undo()}if(mod&&(e.key=='y'||(e.key=='z'&&e.shiftKey))){e.preventDefault();return redo()}
 if(e.key=='Escape'){S.tool='select';S.sel=-1;tbar();canvas();panel();return}
 if(mod&&e.key=='v'){e.preventDefault();return paste()}
 if(mod&&e.key=='a'&&!S.prev){e.preventDefault();S.set=new Set(HS().map((_,i)=>i));canvas();panel();return}
 const ids=[...S.set];if(!ids.length||S.prev)return;
 if(mod&&e.key=='c'){e.preventDefault();return copy()}
 if(e.key=='l'||e.key=='L'){setLock(ids,!ids.every(i=>HS()[i].locked));return}
 if(e.key=='Delete'||e.key=='Backspace'){e.preventDefault();return delSel()}
 const st=e.shiftKey?1:.2,d={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];if(d){e.preventDefault();nudge(d[0],d[1])}}
function setLock(ids,on){snap();ids.forEach(i=>on?HS()[i].locked=true:delete HS()[i].locked);canvas();panel();mark()}
function nudge(dx,dy){const ids=[...S.set].filter(i=>!HS()[i].locked);if(!ids.length)return;snap();ids.forEach(i=>{const g=HS()[i],bx=KINDS[g.k].box;if(g.k=='link'){g.x=r2(clamp(g.x+dx,0,100));g.y=r2(clamp(g.y+dy,0,100));g.x2=r2(clamp(g.x2+dx,0,100));g.y2=r2(clamp(g.y2+dy,0,100));return}g.x=r2(clamp(g.x+dx,0,bx?100-g.w:100));g.y=r2(clamp(g.y+dy,0,bx?100-g.h:100))});canvas();mark();panel()}
function delSel(){const ids=[...S.set].sort((a,b)=>b-a);if(!ids.length)return;snap();ids.forEach(i=>HS().splice(i,1));S.sel=-1;canvas();panel();tree();mark()}
function copy(){const c=[...S.set].sort((a,b)=>a-b).map(i=>JSON.parse(JSON.stringify(HS()[i])));if(c.length){clip=c;setSt('dirty','Copied '+c.length+' · open another page and paste')}}
function paste(){if(!clip||!clip.length||!PG())return alert('Copy a button first (select it, then Copy).');const cs=(Array.isArray(clip)?clip:[clip]).map(x=>JSON.parse(JSON.stringify(x)));snap();const off=cs.some(c=>HS().some(x=>x.x==c.x&&x.y==c.y))?2:0,start=HS().length;
 cs.forEach(c=>{delete c.locked;c.x=r2(Math.min(100,c.x+off));c.y=r2(Math.min(100,c.y+off));if(c.k=='link'){c.x2=r2(Math.min(100,c.x2+off));c.y2=r2(Math.min(100,c.y2+off))}PG().hs.push(c)});S.set=new Set(cs.map((_,i)=>start+i));canvas();panel();tree();mark()}
function dupSel(){const ids=[...S.set].sort((a,b)=>a-b);if(!ids.length)return;snap();const start=HS().length;ids.forEach(i=>{const c=JSON.parse(JSON.stringify(HS()[i]));delete c.locked;c.x=r2(Math.min(100,c.x+2));c.y=r2(Math.min(100,c.y+2));if(c.k=='link'){c.x2=r2(Math.min(100,c.x2+2));c.y2=r2(Math.min(100,c.y2+2))}PG().hs.push(c)});S.set=new Set(ids.map((_,i)=>start+i));canvas();panel();tree();mark()}
function align(how){const ids=[...S.set].filter(i=>!HS()[i].locked&&HS()[i].k!='link');if(ids.length<2)return;snap();const gs=ids.map(i=>HS()[i]),bx=g=>KINDS[g.k].box,L0=Math.min(...gs.map(g=>g.x)),R0=Math.max(...gs.map(g=>g.x+(bx(g)?g.w:0))),T0=Math.min(...gs.map(g=>g.y)),B0=Math.max(...gs.map(g=>g.y+(bx(g)?g.h:0))),cx=(L0+R0)/2,cy=(T0+B0)/2;
 gs.forEach(g=>{if(how=='l')g.x=L0;if(how=='r')g.x=bx(g)?R0-g.w:R0;if(how=='t')g.y=T0;if(how=='b')g.y=bx(g)?B0-g.h:B0;if(how=='h')g.x=bx(g)?cx-g.w/2:cx;if(how=='v')g.y=bx(g)?cy-g.h/2:cy;g.x=r2(clamp(g.x,0,100));g.y=r2(clamp(g.y,0,100))});canvas();mark();panel()}
function multiPanel(){const a=$('#mR'),n=S.set.size;
 a.innerHTML=`<div class="rh2"><b>${n} buttons selected</b></div><div class="pbody"><p class="mu">Drag any selected button to move them all together. Shift+click adds or removes one. Drag on an empty area to select several.</p>
 <div class="row"><button class="gh" id="mlk">🔒 Lock</button><button class="gh" id="mul">🔓 Unlock</button><button class="gh" id="mcp">⧉ Copy</button><button class="gh" id="mdp">⎘ Duplicate</button><button class="gh dg" id="mdl">🗑 Delete</button></div>
 <div class="f" style="margin-top:14px">Align</div><div class="row" style="margin-top:4px">${[['l','⇤ Left'],['r','⇥ Right'],['t','⤒ Top'],['b','⤓ Bottom'],['h','↔ Center'],['v','↕ Middle']].map(([k,t])=>`<button class="gh" data-al="${k}">${t}</button>`).join('')}</div>
 <div class="f" style="margin-top:14px">Move all</div><div class="pad">${[['◀','-1,0'],['▲','0,-1'],['▼','0,1'],['▶','1,0']].map(([t,v])=>`<button class="gh" data-n="${v}">${t}</button>`).join('')}</div>
 <div class="tip">Ctrl+A selects everything on the page. Ctrl+C / Ctrl+V copies the whole group to another page.</div></div>`;
 const ids=()=>[...S.set];$('#mlk').onclick=()=>setLock(ids(),true);$('#mul').onclick=()=>setLock(ids(),false);$('#mcp').onclick=copy;$('#mdp').onclick=dupSel;$('#mdl').onclick=delSel;
 $$('[data-al]',a).forEach(b=>b.onclick=()=>align(b.dataset.al));$$('.pad button',a).forEach(b=>b.onclick=()=>{const[dx,dy]=b.dataset.n.split(',').map(Number);nudge(dx*.3,dy*.3)})}
/* ---------- inspector ---------- */
const mediaList=k=>[...new Set(L.books.flatMap(b=>b.units.flatMap(u=>u.pages.flatMap(p=>p.hs.filter(h=>(h.k==k||(h.k=='btn'&&h.act==k))&&h.m&&!/youtu/.test(h.m)).map(h=>h.m)))))];
function panel(){const a=$('#mR'),p=PG();if(S.prev){a.innerHTML=`<div class="rh2"><b>Preview</b><small>${S.dev=='desk'?'Desktop':S.dev=='tab'?'Tablet':'Phone'}</small></div><div class="pbody"><p class="mu">You are seeing the page exactly as students will. Click the buttons to try them.</p><div class="row"><button class="btn-b" id="pvback">✎ Back to editing</button></div></div>`;$('#pvback').onclick=()=>setStep(3);return}
 if(S.step==1||S.step==2||S.step==5){const t={1:['Book Info','Set the book title, level, language and cover. Everything saves automatically.'],2:['Units','Create units, hide the ones students should not see yet, and open a unit to edit its pages.'],5:['Publish','Check that everything is saved, then share the student link and class codes.']}[S.step];a.innerHTML=`<div class="rh2"><b>${t[0]}</b></div><div class="pbody"><p class="mu">${t[1]}</p><div class="tip">Use the steps bar at the top to move between Book Info → Units → Edit Page → Preview → Publish.</div></div>`;return}
 if(!p){a.innerHTML='<div class="rh2"><b>Properties</b></div><div class="pbody"><p class="mu">Choose or upload a page on the left.</p></div>';return}
 if(S.set.size>1)return multiPanel();const h=HS()[S.sel];
 if(!h){a.innerHTML=`<div class="rh2"><b>Page Properties</b><small>Page ${esc(p.label)}</small></div><div class="pbody"><label class="f">Page label<input id="plab" value="${esc(p.label)}"></label>
  <div class="g2"><label class="f">Lesson<input id="plsn" list="lsl" value="${esc(p.lesson||'')}" placeholder="e.g. 6.1"><datalist id="lsl">${lessonsOf(UN()).map(l=>`<option value="${esc(l)}">`).join('')}</datalist></label><label class="f">Part<select id="ppt"><option value="sb" ${p.part!='wb'?'selected':''}>Student Book</option><option value="wb" ${p.part=='wb'?'selected':''}>Workbook</option></select></label></div><div class="row" style="margin-top:0"><button class="gh" id="plsm">📚 Set lessons…</button><button class="gh" id="psort" title="Order pages by lesson, Student Book first, then Workbook">⇅ Sort by lesson</button></div>
  <div class="row"><button class="gh" id="pmL">◀ Earlier</button><button class="gh" id="pmR">Later ▶</button><button class="gh" id="pdup">⎘ Duplicate page</button><button class="gh dg" id="pdel">Delete page</button></div>
  <div class="row"><button class="gh" id="lkall">🔒 Lock all</button><button class="gh" id="ulall">🔓 Unlock all</button><button class="gh" id="pst">📋 Paste button</button></div>
  <div class="row"><button class="gh" id="tsv">💾 Save as template</button><button class="gh" id="tap">📑 Templates…</button></div>
  <div class="sh" style="margin-top:16px">Buttons on this page (${p.hs.length})</div>${p.hs.map((x,i)=>`<div class="li" data-s="${i}"><b>${i+1}</b><span>${KINDS[x.k].i} ${KINDS[x.k].n}</span><small>${esc(sumry(x))}</small></div>`).join('')||'<p class="mu">Nothing yet. Pick an “Add …” tool above, then click or drag on the page.</p>'}
  <div class="tip"><b>Pro tip:</b> choose a tool, click on the page, then type the answer here. Use <b>Select</b> to move or fix any button, and <b>Lock</b> it when it is perfect.</div></div>`;
  $('#lkall').onclick=()=>{snap();p.hs.forEach(x=>x.locked=true);canvas();panel();mark()};$('#ulall').onclick=()=>{snap();p.hs.forEach(x=>delete x.locked);canvas();panel();mark()};$('#pst').onclick=paste;
  $('#tsv').onclick=saveTpl;$('#tap').onclick=tplDlg;$('#plsm').onclick=lessonMapDlg;$('#plsn').onchange=e=>{const v=e.target.value.trim();v?p.lesson=v:delete p.lesson;full();mark()};$('#ppt').onchange=e=>{p.part=e.target.value;full();mark()};$('#psort').onclick=()=>{const c=PG();sortPages(UN());S.p=UN().pages.indexOf(c);full();mark()};$('#plab').onchange=e=>{p.label=e.target.value.trim()||p.label;full();mark()};
  const mvp=d=>{const u=UN(),j=S.p+d;if(j<0||j>=u.pages.length)return;[u.pages[S.p],u.pages[j]]=[u.pages[j],u.pages[S.p]];S.p=j;full();mark()};$('#pmL').onclick=()=>mvp(-1);$('#pmR').onclick=()=>mvp(1);
  $('#pdup').onclick=()=>{const c=JSON.parse(JSON.stringify(p));c.label=p.label+'b';UN().pages.splice(S.p+1,0,c);S.p++;full();mark()};
  $('#pdel').onclick=async()=>{const v=await dlg('Delete page?',[{html:`Delete page <b>${esc(p.label)}</b> and its ${p.hs.length} buttons?`}],'Delete',1);if(v){UN().pages.splice(S.p,1);S.p=0;S.sel=-1;full();mark()}};return}
 const k=h.k,K=KINDS[k],T=S.tab;let body='';
 const ICONS=['🔊','▶','❓','⭐','➡','✔','🎧','📖','💡','🏠','🔁','✏️','🎯','🗂','🖼','🔔'],hasIc=/^(btn|question|popup|flash)$/.test(k);
 const pv=`<div class="pvc">${k=='btn'?`<span class="pvb" style="background:${h.bg||'#1769ff'};color:${h.tc||'#fff'};border-radius:${h.br==null?12:h.br}px">${esc((h.ic?h.ic+' ':'')+(h.a||'Button'))}</span>`:`<span class="pvi" style="background:${h.c||K.col}">${esc(h.ic||GL[k]||K.i)}</span>`}${hasIc?'<button class="gh" id="ichg">🖼 Change icon</button>':''}</div>${hasIc?`<div class="icg" id="icg" hidden>${ICONS.map(i=>`<button data-ic="${i}">${i}</button>`).join('')}<button data-ic="" title="Default icon">↺</button></div>`:''}`;
 if(T=='gen'){body=pv+`<label class="f">Button type<select id="ik">${Object.entries(KINDS).map(([v,x])=>`<option value="${v}" ${v==k?'selected':''}>${x.i} ${x.n}</option>`).join('')}</select></label>
  ${k=='btn'?`<label class="f">Button text<input id="ia" value="${esc(h.a||'')}"></label>`:''}${k=='circle'?'<p class="mu">A circle appears around this spot when you click it in class. No text needed.</p>':''}
  ${k=='blank'?`<label class="f">Word shown on the blank<input id="ia" value="${esc(h.a||'')}" placeholder="e.g. wears"></label>`:''}
  ${k=='note'?`<label class="f">Answer (shown in a bubble)<textarea id="ia" rows="5" placeholder="Type the full answer…">${esc(h.a||'')}</textarea></label><p class="mu">Tip: use &lt;br&gt; for a new line.</p>`:''}
  ${/audio|video|popup/.test(k)?media(h):''}${k=='popup'?`<label class="f">Caption (optional)<input id="ia" value="${esc(h.a||'')}"></label>`:''}${k=='link'?`<label class="f">Label (optional, shown in your reports)<input id="ia" value="${esc(h.a||'')}"></label><p class="mu">Dot A is the start of the line, dot B is the end. Drag either dot on the page.</p>`:''}${qui(h)}${fui(h)}${sui(h)}${k=='text'?`<label class="f">Text<textarea id="ia" rows="3">${esc(h.a||'')}</textarea></label>`:''}
  <div class="f">Position${K.box?' & size':''} (% of page)</div><div class="g2"><label class="f">X<input type="number" step="0.1" id="px" value="${h.x}"></label><label class="f">Y<input type="number" step="0.1" id="py" value="${h.y}"></label>${k=='link'?`<label class="f">End X<input type="number" step="0.1" id="px2" value="${h.x2}"></label><label class="f">End Y<input type="number" step="0.1" id="py2" value="${h.y2}"></label>`:''}${K.box?`<label class="f">Width<input type="number" step="0.1" id="pw" value="${h.w}"></label><label class="f">Height<input type="number" step="0.1" id="ph" value="${h.h}"></label>`:''}</div>
  <label class="chk"><input type="checkbox" id="ilk" ${h.locked?'checked':''}> 🔒 Lock position <small>(press L)</small></label>
  <div class="pad">${[['◀','-1,0'],['▲','0,-1'],['▼','0,1'],['▶','1,0']].map(([s,n])=>`<button class="gh" data-n="${n}" ${h.locked?'disabled':''}>${s}</button>`).join('')}</div>
  <label class="f">Animation<select id="ian">${['','pulse','bounce','shake'].map(v=>`<option value="${v}" ${(h.an||'')==v?'selected':''}>${v||'None'}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="imob" ${h.mob===false?'':'checked'}> 📱 Show on mobile</label>`}
 else if(T=='act'){body=k=='btn'?btnUI(h):k=='audio'?`<label class="chk"><input type="checkbox" id="iau" ${h.auto?'checked':''}> Play automatically when the page opens</label><label class="chk"><input type="checkbox" id="ihd" ${h.hide?'checked':''}> Hide the button (use with auto-play)</label><p class="mu">Students and you can always click the 🎧 to play again, pause or resume.</p>`
   :k=='video'?'<p class="mu">Clicking this area opens the video in a pop-up window.</p>':k=='link'?'<p class="mu">Students tap one dot, then the other. A correct pair draws a green line; a wrong pair flashes red. <b>Reveal All</b> shows every correct line.</p>':k=='target'?'<p class="mu">Students tap the correct items. A green ring appears when they find one, and a wrong tap on the page flashes a red ✗. A counter shows on the page.</p>':/question|popup/.test(k)?'<p class="mu">Clicking this button opens it in a large pop-up window, easy to read from the back of the class.</p>':k=='flash'?`<label class="chk"><input type="checkbox" id="itts" ${h.tts?'checked':''}> Read each word aloud automatically</label><label class="f">Voice<select id="ilg"><option value="en-GB" ${(h.lang||'en-GB')=='en-GB'?'selected':''}>English (UK)</option><option value="en-US" ${h.lang=='en-US'?'selected':''}>English (US)</option></select></label><p class="mu">Students can also press 🔊 on any card. The voice comes from the device, so no audio files are needed.</p>`:/shape|text/.test(k)?'<p class="mu">This is a decoration. It is always visible on the page.</p>':`<label class="chk"><input type="checkbox" id="ish" ${h.show?'checked':''}> Show it from the start (no click needed)</label><p class="mu">${k=='circle'?'Clicking the area draws the circle around the correct option.':k=='blank'?'Clicking the eye reveals the word on the blank.':'Clicking the eye opens the answer bubble.'} <b>Reveal All</b> shows every circle and blank at once.</p>`}
 else{const isT=k=='text',isB=k=='btn',isS=k=='shape';
  body=`<label class="f">${isT?'Text color':isB?'Border color':'Color'}<input type="color" id="ic" value="${h.c||K.col}"></label>
  ${isB?`<label class="f">Background color<input type="color" id="ibgb" value="${h.bg||'#1769ff'}"></label><label class="f">Text color<input type="color" id="itc" value="${h.tc||'#ffffff'}"></label>`:''}
  ${isT?`<label class="chk"><input type="checkbox" id="ibgc" ${h.bg?'checked':''}> Background</label><label class="f">Background color<input type="color" id="ibg" value="${h.bg||'#fff6c8'}"></label>`:''}
  ${isB||isT?`<label class="f">Font size<input type="range" id="ifs" min="8" max="60" value="${h.fs||(isB?18:20)}"></label>`:''}
  ${isB?`<label class="f">Border radius<input type="range" id="ibr" min="0" max="30" value="${h.br==null?12:h.br}"></label>`:''}
  ${isT?'':(isB||K.box)?`<label class="f">Border width<input type="range" id="ith" min="${isB?0:1}" max="10" value="${h.th==null?(isB?0:5):h.th}"></label>`:''}
  ${isS?`<label class="f">Fill opacity<input type="range" id="iop" min="0" max="100" value="${h.op||0}"></label>`:''}
  <label class="chk"><input type="checkbox" id="isd" ${h.sd?'checked':''}> Shadow</label>
  <label class="f">Opacity<input type="range" id="ial" min="10" max="100" value="${h.al==null?100:h.al}"></label>
  <div class="row"><button class="gh" id="irs">Reset style</button></div>`}
 a.innerHTML=`<div class="rh2"><b>${K.n} Properties</b><button class="x" id="rcl" title="Close">✕</button></div><div class="tabs">${[['gen','⚙️','General'],['act','⚡','Action'],['sty','🎨','Style']].map(([v,i,n])=>`<button data-tab="${v}" class="${T==v?'on':''}"><i>${i}</i>${n}</button>`).join('')}</div><div class="pbody">${body}
  <div class="row"><button class="gh" id="icp">⧉ Copy</button><button class="gh" id="idup">⎘ Duplicate</button><button class="gh" id="ifr">⬆ Front</button><button class="gh" id="ibk">⬇ Back</button><button class="gh dg" id="idel">🗑 Delete Element</button></div>
  <div class="tip">Drag on the page to move · arrows nudge · Delete removes · Ctrl+Z / Ctrl+Y undo & redo · Ctrl+C / Ctrl+V copy to another page</div></div>`;
 $$('[data-tab]',a).forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;panel()});
 const set=(fn)=>{snap();fn();canvas();mark()};
 $('#idel').onclick=delSel;$('#icp').onclick=copy;
 $('#idup').onclick=()=>{snap();const c={...h,x:r2(Math.min(100,h.x+2)),y:r2(Math.min(100,h.y+2))};if(c.k=='link'){c.x2=r2(Math.min(100,c.x2+2));c.y2=r2(Math.min(100,c.y2+2))}delete c.locked;PG().hs.push(c);S.sel=HS().length-1;canvas();panel();mark()};
 $('#ifr').onclick=()=>{snap();const hs=HS();hs.push(hs.splice(S.sel,1)[0]);S.sel=hs.length-1;canvas();panel();mark()};
 $('#ibk').onclick=()=>{snap();const hs=HS();hs.unshift(hs.splice(S.sel,1)[0]);S.sel=0;canvas();panel();mark()};
 const on=(id,ev,fn)=>{const e=$(id);e&&(e['on'+ev]=fn)};
 on('#ik','change',e=>{snap();const nk=e.target.value,ob=KINDS[h.k].box,nb=KINDS[nk].box;if(!ob&&nb){h.w=14;h.h=4;h.x=r2(clamp(h.x-7,0,86));h.y=r2(clamp(h.y-2,0,96))}else if(ob&&!nb){h.x=r2(h.x+h.w/2);h.y=r2(h.y+h.h/2);h.w=h.h=0}h.k=nk;initKind(h);if(!/audio|video|popup/.test(nk))h.m=null;canvas();panel();mark()});
 const ia=$('#ia');if(ia){ia.onfocus=snap;ia.oninput=()=>{h.a=ia.value;const em=$('.e.sel em');em&&(em.textContent=h.a||'?');if(h.k=='text')canvas();mark()}}
 [['#px','x',0,100],['#py','y',0,100],['#px2','x2',0,100],['#py2','y2',0,100],['#pw','w',2,100],['#ph','h',1.5,100]].forEach(([id,key,lo,hi])=>on(id,'change',e=>set(()=>{h[key]=r2(clamp(+e.target.value||0,lo,hi))})));
 on('#ilk','change',e=>{snap();e.target.checked?h.locked=true:delete h.locked;canvas();panel();mark()});
 $$('.pad button',a).forEach(b=>b.onclick=()=>{const[dx,dy]=b.dataset.n.split(',').map(Number);nudge(dx*.3,dy*.3)});
 on('#iau','change',e=>{snap();e.target.checked?h.auto=true:delete h.auto;mark()});on('#ihd','change',e=>{snap();e.target.checked?h.hide=true:delete h.hide;mark()});on('#ish','change',e=>{snap();e.target.checked?h.show=true:delete h.show;mark()});
 on('#ic','change',e=>set(()=>{h.c=e.target.value}));on('#ith','change',e=>set(()=>{h.th=+e.target.value}));on('#ian','change',e=>{snap();e.target.value?h.an=e.target.value:delete h.an;mark()});
 on('#irs','click',()=>set(()=>{delete h.c;delete h.th;delete h.an;panel()}));
 on('#imex','change',e=>{if(e.target.value){snap();h.m=e.target.value;panel();canvas();mark()}});
 on('#iyt','change',e=>{snap();h.m=e.target.value.trim()||null;panel();mark()});
 on('#itest','click',()=>{if(!h.m)return alert('No audio file yet');const x=new Audio(surl(h.m));x.play().catch(()=>alert('Audio not found yet (it can take 1–2 minutes after upload).'))});
 on('#qt','change',e=>{snap();const q=h.q;q.type=e.target.value;q.ok=q.type=='mcq'?0:q.type=='tf'?1:'';panel();mark()});
 on('#qq','focus',()=>snap());on('#qq','input',e=>{h.q.t=e.target.value;mark()});
 on('#qo','input',e=>{h.q.opts=e.target.value.split('\n');const s=$('#qk');if(s)s.innerHTML=h.q.opts.map((o,i)=>`<option value="${i}" ${h.q.ok==i?'selected':''}>${String.fromCharCode(65+i)}. ${esc(o.slice(0,30))}</option>`).join('');mark()});
 on('#qk','change',e=>{snap();h.q.ok=+e.target.value;mark()});on('#qf','input',e=>{h.q.ok=e.target.value;mark()});on('#qe','input',e=>{h.q.ex=e.target.value;mark()});
 on('#fcs','input',e=>{h.cards=e.target.value.split('\n').filter(l=>l.trim()).map(l=>{const i=l.indexOf('|');return i<0?{f:l.trim(),b:''}:{f:l.slice(0,i).trim(),b:l.slice(i+1).trim()}});mark()});
 on('#itts','change',e=>{snap();e.target.checked?h.tts=true:delete h.tts;mark()});on('#ilg','change',e=>{snap();h.lang=e.target.value;mark()});
 on('#ish2','change',e=>{snap();h.sh=e.target.value;canvas();panel();mark()});on('#idir','change',e=>{snap();h.dir=e.target.value;canvas();mark()});
 on('#iop','change',e=>set(()=>{h.op=+e.target.value}));on('#ifs','change',e=>set(()=>{h.fs=+e.target.value}));
 on('#ibgc','change',e=>set(()=>{e.target.checked?h.bg=$('#ibg').value:delete h.bg}));on('#ibg','change',e=>set(()=>{if($('#ibgc').checked)h.bg=e.target.value}));
 on('#imf','change',async e=>{const f=e.target.files[0];if(!f)return;setSt('saving','Uploading '+f.name+'…');try{const mk2=k=='btn'?(h.act=='video'?'video':'audio'):k,url=await store(mk2=='popup'?await toWebp(f):f,mk2);snap();h.m=url;panel();mark()}catch(er){setSt('error','⚠ '+er.message)}})
 on('#ichg','click',()=>{const g=$('#icg');g.hidden=!g.hidden});$$('[data-ic]',a).forEach(b=>b.onclick=()=>{snap();b.dataset.ic?h.ic=b.dataset.ic:delete h.ic;canvas();panel();mark()});
 on('#imob','change',e=>{snap();e.target.checked?delete h.mob:h.mob=false;mark()});
 on('#bact','change',e=>{snap();h.act=e.target.value;if(h.act=='page'&&!h.go){const u=UN();u&&u.pages[0]&&(h.go=(u.pages[0].part=='wb'?'wb':'sb')+':'+u.pages[0].label)}panel();mark()});
 on('#btx','input',e=>{h.tx=e.target.value;mark()});on('#bgo','change',e=>{snap();h.go=e.target.value;mark()});on('#burl','input',e=>{h.url=e.target.value;mark()});
 on('#ibgb','change',e=>set(()=>{h.bg=e.target.value}));on('#itc','change',e=>set(()=>{h.tc=e.target.value}));on('#ibr','change',e=>set(()=>{h.br=+e.target.value}));
 on('#isd','change',e=>set(()=>{e.target.checked?h.sd=true:delete h.sd}));on('#ial','change',e=>set(()=>{+e.target.value>=100?delete h.al:h.al=+e.target.value}));
 on('#irs','click',()=>set(()=>{['c','th','an','bg','tc','fs','br','sd','al','op'].forEach(x=>delete h[x]);panel()}));
 const cl=$('#rcl');cl&&(cl.onclick=()=>{S.sel=-1;canvas();panel()});
}
function btnUI(h){const act=h.act||'text',u=UN(),pgs=u?u.pages:[];
 return `<label class="f">When the student clicks<select id="bact">${[['text','💬 Show a text box'],['page','📄 Go to another page'],['audio','🎧 Play audio'],['video','🎬 Open a video'],['url','🔗 Open a web link']].map(([v,n])=>`<option value="${v}" ${act==v?'selected':''}>${n}</option>`).join('')}</select></label>
 ${act=='text'?`<label class="f">Text to show<textarea id="btx" rows="4" placeholder="Type the text students will see…">${esc(h.tx||'')}</textarea></label>`:''}
 ${act=='page'?`<label class="f">Go to page<select id="bgo">${pgs.map(p=>{const v=(p.part=='wb'?'wb':'sb')+':'+p.label;return `<option value="${v}" ${h.go==v?'selected':''}>${p.lesson?esc(p.lesson)+' · ':''}${p.part=='wb'?'WB ':'Page '}${esc(p.label)}</option>`}).join('')}</select></label>`:''}
 ${act=='audio'||act=='video'?media(h,act):''}
 ${act=='url'?`<label class="f">Web link<input id="burl" value="${esc(h.url||'')}" placeholder="https://…"></label>`:''}`}
function qui(h){if(h.k!='question')return '';const q=h.q,t=q.type;
 return `<label class="f">Question type<select id="qt"><option value="mcq" ${t=='mcq'?'selected':''}>Multiple choice</option><option value="tf" ${t=='tf'?'selected':''}>True / False</option><option value="fill" ${t=='fill'?'selected':''}>Fill in the answer</option></select></label>
 <label class="f">Question<textarea id="qq" rows="3">${esc(q.t)}</textarea></label>
 ${t=='mcq'?`<label class="f">Options (one per line)<textarea id="qo" rows="4">${esc((q.opts||[]).join('\n'))}</textarea></label><label class="f">Correct option<select id="qk">${(q.opts||[]).map((o,i)=>`<option value="${i}" ${q.ok==i?'selected':''}>${String.fromCharCode(65+i)}. ${esc(o.slice(0,30))}</option>`).join('')}</select></label>`:''}
 ${t=='tf'?`<label class="f">Correct answer<select id="qk"><option value="1" ${q.ok==1?'selected':''}>True</option><option value="0" ${q.ok==0?'selected':''}>False</option></select></label>`:''}
 ${t=='fill'?`<label class="f">Accepted answer(s), separated by |<input id="qf" value="${esc(q.ok||'')}" placeholder="e.g. wears|is wearing"></label>`:''}
 <label class="f">Explanation (shown after a correct answer)<textarea id="qe" rows="2">${esc(q.ex||'')}</textarea></label>`}
function fui(h){if(h.k!='flash')return '';return `<label class="f">Cards, one per line: <b>word | meaning</b><textarea id="fcs" rows="8" placeholder="ferry | a boat that carries people and cars">${esc((h.cards||[]).map(c=>c.f+' | '+c.b).join('\n'))}</textarea></label>`}
function sui(h){if(h.k!='shape')return '';return `<label class="f">Shape<select id="ish2">${[['rect','Rectangle'],['ellipse','Ellipse'],['arrow','Arrow']].map(([v,n])=>`<option value="${v}" ${(h.sh||'rect')==v?'selected':''}>${n}</option>`).join('')}</select></label>${h.sh=='arrow'?`<label class="f">Arrow points to<select id="idir">${[['se','↘ bottom-right'],['sw','↙ bottom-left'],['ne','↗ top-right'],['nw','↖ top-left']].map(([v,n])=>`<option value="${v}" ${(h.dir||'se')==v?'selected':''}>${n}</option>`).join('')}</select></label>`:''}`}
function media(h,kk){const k=kk||h.k,l=mediaList(k);return `<div class="f">File</div>${h.m?`<div class="file">${k=='audio'?'🎧':k=='popup'?'🖼':'🎬'} ${esc(h.m.split('/').pop())}</div>`:'<div class="file none">No file yet — upload one below</div>'}
 ${l.length?`<select id="imex"><option value="">Use a file already in the library…</option>${l.map(m=>`<option value="${esc(m)}">${esc(m.split('/').pop())}</option>`).join('')}</select>`:''}
 <label class="up">⬆ Upload ${k=='popup'?'image':k} file<input type="file" id="imf" hidden accept="${k=='popup'?'image':k}/*"></label>
 ${k=='video'?`<label class="f">…or paste a YouTube link<input id="iyt" value="${/youtu/.test(h.m||'')?esc(h.m):''}" placeholder="https://youtu.be/…"></label>`:k=='audio'?'<div class="row"><button class="gh" id="itest">▶ Test sound</button></div>':''}`}

/* ---------- version history & settings ---------- */
async function histDlg(){const d=document.createElement('div');d.className='mdl';d.innerHTML='<div class="mbox"><h3>🕘 Version history</h3><p class="mu">Loading…</p></div>';root.appendChild(d);
 d.onclick=e=>{if(e.target==d)d.remove()};const box=$('.mbox',d);
 try{if(dirty)await flush();const r=await fetch(`https://api.github.com/repos/${G.o}/${G.r}/commits?path=data/library.json&per_page=30&sha=${G.b}`,{headers:GH()});if(!r.ok)throw new Error(errMsg(r.status));const cs=await r.json();
  box.innerHTML=`<h3>🕘 Version history</h3><p class="mu">Every save is kept. Restoring creates a new version, nothing is lost.</p>${cs.map((c,i)=>`<div class="hv"><span>${esc(new Date(c.commit.author.date).toLocaleString())}<small>${esc(c.commit.message)}</small></span>${i?`<button class="gh" data-sha="${c.sha}">Restore</button>`:'<small>current</small>'}</div>`).join('')}<div class="row"><button class="gh" id="hx">Close</button></div>`;
  $('#hx',box).onclick=()=>d.remove();
  $$('[data-sha]',box).forEach(b=>b.onclick=async()=>{b.textContent='…';try{const t=await ghRead('data/library.json',b.dataset.sha);{const j=JSON.parse(t);L.books=j.books;L.templates=j.templates||[]};L.books.forEach(x=>x.units=x.units||[]);S.b=S.u=S.p=0;S.sel=-1;hist=[];redoS=[];d.remove();full();mark()}catch(e){alert(e.message)}})}
 catch(e){box.innerHTML=`<h3>🕘 Version history</h3><p class="er">${esc(e.message)}</p><div class="row"><button class="gh" id="hx">Close</button></div>`;$('#hx',box).onclick=()=>d.remove()}}
async function reportsDlg(){const d=document.createElement('div');d.className='mdl';d.innerHTML='<div class="mbox wide"><h3>📊 Student progress</h3><p class="mu">Loading…</p></div>';root.appendChild(d);d.onclick=e=>{if(e.target==d)d.remove()};const box=$('.mbox',d);
 const r=await sb.from('results').select('*').order('created_at',{ascending:false}).limit(5000);
 if(r.error){const miss=/permission denied|does not exist|schema cache/i.test(r.error.message);box.innerHTML=`<h3>📊 Student progress</h3><p class="er">${esc(r.error.message)}</p>${miss?'<p class="mu">Run the “results” part of <b>supabase-setup.sql</b> in Supabase → SQL Editor, then open Reports again.</p>':''}<div class="row"><button class="gh" id="rx">Close</button></div>`;$('#rx',box).onclick=()=>d.remove();return}
 const rows=r.data||[];let tab='stu',cls='',unit='';
 const csvEsc=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const render=()=>{const f=rows.filter(x=>(!cls||x.class==cls)&&(!unit||String(x.unit)==unit)),classes=[...new Set(rows.map(x=>x.class).filter(Boolean))],units=[...new Set(rows.map(x=>x.unit).filter(v=>v!=null))].sort((a,b)=>a-b);let table='';
  if(tab=='stu'){const m=new Map();f.forEach(x=>{const k=x.student+'|'+(x.class||''),o=m.get(k)||{s:x.student,c:x.class||'',n:0,ok:0,qs:new Set(),sv:new Set(),last:x.created_at};o.n++;if(x.correct){o.ok++;o.sv.add(x.qkey)}o.qs.add(x.qkey);if(x.created_at>o.last)o.last=x.created_at;m.set(k,o)});
   const list=[...m.values()].sort((a,b)=>b.last.localeCompare(a.last));
   table=`<table class="rt"><tr><th>Student</th><th>Class</th><th>Questions tried</th><th>Solved</th><th>Accuracy</th><th>Last active</th></tr>${list.map(o=>`<tr><td>${esc(o.s)}</td><td>${esc(o.c)}</td><td>${o.qs.size}</td><td>${o.sv.size}</td><td>${Math.round(o.ok/o.n*100)}% <small>(${o.ok}/${o.n})</small></td><td>${esc(new Date(o.last).toLocaleDateString())}</td></tr>`).join('')||'<tr><td colspan="6">No results yet. Students appear here after they type their name (👤) and answer questions.</td></tr>'}</table>`}
  else{const m=new Map();f.forEach(x=>{const k=x.book+'|'+x.unit+'|'+x.qkey,o=m.get(k)||{u:x.unit,p:x.page,t:x.qtext,n:0,ok:0,st:new Set()};o.n++;if(x.correct)o.ok++;o.st.add(x.student);m.set(k,o)});
   const list=[...m.values()].sort((a,b)=>a.ok/a.n-b.ok/b.n);
   table=`<table class="rt"><tr><th>Question</th><th>Unit · Page</th><th>Students</th><th>Attempts</th><th>Correct</th></tr>${list.map(o=>`<tr><td>${esc((o.t||'').slice(0,90))}</td><td>${esc(o.u)} · ${esc(o.p)}</td><td>${o.st.size}</td><td>${o.n}</td><td>${Math.round(o.ok/o.n*100)}%</td></tr>`).join('')||'<tr><td colspan="5">No results yet</td></tr>'}</table><p class="mu">Hardest questions first.</p>`}
  box.innerHTML=`<h3>📊 Student progress</h3><div class="row" style="justify-content:flex-start;margin-top:0"><button class="gh ${tab=='stu'?'on':''}" data-t="stu">Students</button><button class="gh ${tab=='q'?'on':''}" data-t="q">Questions</button><select id="rc" style="width:auto"><option value="">All classes</option>${classes.map(c=>`<option ${c==cls?'selected':''}>${esc(c)}</option>`).join('')}</select><select id="ru" style="width:auto"><option value="">All units</option>${units.map(u=>`<option value="${u}" ${String(u)==unit?'selected':''}>Unit ${u}</option>`).join('')}</select><button class="gh" id="rcsv">⬇ Export CSV</button></div><div style="overflow:auto;max-height:55vh;margin-top:8px">${table}</div><div class="row"><button class="gh" id="rx">Close</button></div>`;
  $$('[data-t]',box).forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});$('#rc',box).onchange=e=>{cls=e.target.value;render()};$('#ru',box).onchange=e=>{unit=e.target.value;render()};$('#rx',box).onclick=()=>d.remove();
  $('#rcsv',box).onclick=()=>{const csv=['date,student,class,book,unit,page,question,correct,answer'].concat(f.map(x=>[x.created_at,x.student,x.class,x.book,x.unit,x.page,x.qtext,x.correct,x.answer].map(csvEsc).join(','))).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='student-results.csv';a.click()}};
 render()}
const probe=(u,kd)=>new Promise(res=>{let el;const done=ok=>{clearTimeout(t);res(ok)},t=setTimeout(()=>done(false),9000);
 if(kd=='image'){el=new Image();el.onload=()=>done(true);el.onerror=()=>done(false);el.src=u}
 else{el=document.createElement(kd=='video'?'video':'audio');el.preload='metadata';el.onloadedmetadata=()=>done(true);el.onerror=()=>done(false);el.src=u}});
async function checkDlg(){const d=document.createElement('div');d.className='mdl';d.innerHTML='<div class="mbox wide"><h3>🩺 System check</h3><div id="ck"></div></div>';root.appendChild(d);d.onclick=e=>{if(e.target==d)d.remove()};
 const ck=$('#ck',d),rows=[];let busy=true;
 const paint=()=>{ck.innerHTML=rows.map(([st,t,h])=>`<div class="hv"><span>${{ok:'✅',warn:'⚠️',bad:'❌'}[st]} ${t}${h&&st!='ok'?`<small>${h}</small>`:''}</span></div>`).join('')+(busy?'<p class="mu">⏳ Checking…</p>':'')+`<div class="row"><button class="gh" id="cbk">⬇ Download backup</button><button class="gh" id="cx">Close</button></div>`;
  $('#cx',d).onclick=()=>d.remove();$('#cbk',d).onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(L,null,1)],{type:'application/json'}));a.download='library-backup.json';a.click()}};
 const add=(st,t,h)=>{rows.push([st,t,h||'']);paint()};paint();
 try{const{data:{session}}=await sb.auth.getSession();session?add('ok','Logged in as '+esc(session.user&&session.user.email||'teacher')):add('bad','Not logged in','Log out and log in again.')}catch(e){add('bad','Login check failed',esc(e.message))}
 try{const r=await fetch(`https://api.github.com/repos/${G.o}/${G.r}`,{headers:GH()});
  if(!r.ok)add('bad','GitHub repository '+esc(G.o+'/'+G.r)+' not reachable',esc(errMsg(r.status)));
  else{const j=await r.json();add('ok','GitHub repository '+esc(G.o+'/'+G.r)+' found');add(j.permissions&&j.permissions.push===false?'bad':'ok',j.permissions&&j.permissions.push===false?'The token cannot save changes':'The token can save changes',j.permissions&&j.permissions.push===false?'Create a token with Contents: Read and write, then paste it in ⚙ Settings.':'');
   const m=await ghMeta('data/library.json').catch(()=>null);add(m?'ok':'bad',m?'data/library.json found':'data/library.json is missing','Upload the data folder to the repository.');
   const pg=await fetch(`https://api.github.com/repos/${G.o}/${G.r}/pages`,{headers:GH()});add(pg.ok?'ok':'warn',pg.ok?'GitHub Pages is on':'Could not confirm GitHub Pages',pg.ok?'':'If the site does not open: repository → Settings → Pages → Branch main → Save.')}}
 catch(e){add('bad','GitHub check failed',esc(e.message))}
 const FN=C.supabaseUrl+'/functions/v1/media';
 if(G.m=='b2'){try{const p=await fetch(FN),j=await p.json().catch(()=>({}));
   if(!p.ok||!j.ok)add('bad','The “media” function is not reachable ('+p.status+')','Deploy the Edge Function named media in Supabase (Edge Functions → Deploy a new function → Via Editor) and turn OFF “Verify JWT”.');
   else{add('ok','Supabase function “media” is deployed');
    const{data:{session}}=await sb.auth.getSession(),h=await fetch(FN+'/health',{headers:{Authorization:'Bearer '+session.access_token,apikey:C.supabaseKey}}),t=await h.json().catch(()=>({}));
    if(h.status==401)add('bad','The function rejected your login','Log out and in again. If it keeps happening, turn OFF “Verify JWT” for the function.');
    else if(h.status==403)add('bad','TEACHER_EMAIL does not match your login email','Edit the TEACHER_EMAIL secret in Supabase (Edge Functions → Secrets).');
    else if(t.missing)add('bad','Missing secrets: '+esc(t.missing.join(', ')),'Add them in Supabase → Edge Functions → Secrets.');
    else if(!t.upload)add('bad','Backblaze refused the test upload ('+esc(t.uploadStatus)+')',esc(String(t.detail||'').replace(/<[^>]+>/g,' ').slice(0,160))+' — check B2_KEY_ID, B2_APP_KEY, B2_BUCKET and that the key can write to that bucket.');
    else{add('ok','Backblaze upload works');add(t.signedOk?'ok':'bad',t.signedOk?'Private download links work':'Private download links failed','Check that the application key can read the bucket (Read and Write) and that B2_BUCKET / B2_ENDPOINT are right.');
     add(t.public?'warn':'ok',t.public?'The bucket is Public: anyone with a file link can open it':'The bucket is Private: files open only with a class code or your login',t.public?'To keep files private, set the bucket to Private in Backblaze (Bucket Settings → Files in Bucket are: Private).':'')}}}
  catch(e){add('bad','Could not reach the media function',esc(e.message))}}
 else add('warn','Backblaze storage is not turned on','Files are stored on GitHub for now. Deploy the media function, then choose Backblaze in ⚙ Settings.');
 try{const r=await sb.from('results').select('id').limit(1);
  if(r.error)add('bad','Student results table not ready',esc(r.error.message)+' — run the “results” SQL in Supabase.');
  else{const cl=await sb.from('classes').select('code,active');
   if(cl.error)add('bad','Class codes table not ready',esc(cl.error.message)+' — run the “classes” SQL in Supabase.');
   else{const act=(cl.data||[]).filter(c=>c.active);
    if(!act.length)add('warn','No active class code yet','Open 👥 Classes and create one. Students need it to save their progress.');
    else{const p=await fetch(C.supabaseUrl+'/rest/v1/results',{method:'POST',headers:{apikey:C.supabaseKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({student:'__healthcheck__',correct:true,qtext:'check',class_code:act[0].code})});
     add(p.ok?'ok':'bad',p.ok?'Students can save their results ('+act.length+' active class'+(act.length>1?'es':'')+')':'Students cannot save results ('+p.status+')',p.ok?'':'Run the “classes” SQL in Supabase (it updates the permission for students).');await sb.from('results').delete().eq('student','__healthcheck__');
     if(G.m=='b2'){const first=L.books.flatMap(b=>b.units).flatMap(u=>unitUrls(u))[0];
      if(first){const sr=await fetch(FN+'/sign',{method:'POST',headers:{'Content-Type':'application/json',apikey:C.supabaseKey},body:JSON.stringify({code:act[0].code,urls:[first]})}),sj=sr.ok?await sr.json():{},ok=sr.ok&&sj.urls&&Object.keys(sj.urls).length>0;
       add(ok?'ok':'bad',ok?'Students with a class code can open the files':'Students cannot open the files ('+sr.status+')','Check the “classes” SQL in Supabase and the function secrets.')}}}}}}
 catch(e){add('bad','Results check failed',esc(e.message))}
 try{const items=[];L.books.forEach(b=>{b.cover&&items.push([b.cover,b.title+' · cover','image']);b.units.forEach(u=>u.pages.forEach(p=>{items.push([p.url,'Unit '+u.num+' · page '+p.label,'image']);p.hs.forEach(h=>{if(h.m&&!/youtu/.test(h.m)&&/audio|video|popup/.test(h.k))items.push([h.m,'Unit '+u.num+' · page '+p.label+' · '+h.k,h.k=='popup'?'image':h.k])})}))});
  const miss=[],seen=new Set(),list=items.filter(([u])=>u&&!seen.has(u)&&seen.add(u));
  for(let i=0;i<list.length;i+=6)await Promise.all(list.slice(i,i+6).map(async([u,w,kd])=>{if(!(await probe(new URL(surl(u),location.href).href,kd)))miss.push([u,w])}));
  add(miss.length?'warn':'ok',`${list.length} files checked · ${miss.length?miss.length+' missing':'all found'}`,miss.length?'Missing: '+miss.slice(0,14).map(([u,w])=>esc(w+' → '+u.split('/').pop())).join(' · ')+(miss.length>14?' …':'')+'. Files you just uploaded to GitHub can take 1–2 minutes to appear.':'')}
 catch(e){add('warn','File check skipped',esc(e.message))}
 busy=false;paint()}
const BUILTIN=[
 {name:'Multiple-choice question',hs:[{k:'question',x:50,y:12,w:0,h:0,a:null,m:null,q:{type:'mcq',t:'Question?',opts:['Option A','Option B','Option C',''],ok:0,ex:''}}]},
 {name:'Flashcards button',hs:[{k:'flash',x:50,y:12,w:0,h:0,a:null,m:null,cards:[{f:'word',b:'meaning'}]}]},
 {name:'Matching activity (3 pairs)',hs:[30,48,66].map(y=>({k:'link',x:18,y,x2:80,y2:y,w:0,h:0,a:null,m:null}))},
 {name:'Tap-the-target activity (3)',hs:[15,40,65].map(x=>({k:'target',x,y:40,w:18,h:10,a:null,m:null}))}];
async function saveTpl(){const p=PG();if(!p||!p.hs.length)return alert('This page has no buttons to save yet.');const v=await dlg('Save this page as a template',[{label:'Template name',name:'n',value:''}],'Save');
 if(v&&v.n.trim()){(L.templates=L.templates||[]).push({name:v.n.trim(),hs:JSON.parse(JSON.stringify(p.hs))});mark();setSt('dirty','Template saved')}}
function tplDlg(){const d=document.createElement('div');d.className='mdl';root.appendChild(d);d.onclick=e=>{if(e.target==d)d.remove()};
 const row=(t,id,del)=>`<div class="hv"><span>${esc(t.name)}<small>${t.hs.length} button${t.hs.length==1?'':'s'}</small></span><button class="gh" data-a="${id}">Add</button><button class="gh" data-r="${id}">Replace</button>${del?`<button class="gh dg" data-d="${id}">🗑</button>`:''}</div>`;
 const get=id=>id[0]=='b'?BUILTIN[+id.slice(1)]:(L.templates||[])[+id.slice(1)];
 const apply=(id,rp)=>{const t=get(id);if(!t||!PG())return;snap();if(rp)PG().hs=[];const start=HS().length;t.hs.forEach(h=>PG().hs.push(JSON.parse(JSON.stringify(h))));S.set=new Set(t.hs.map((_,i)=>start+i));d.remove();canvas();panel();tree();mark()};
 const draw=()=>{const mine=L.templates||[];d.innerHTML=`<div class="mbox wide"><h3>📑 Page templates</h3><p class="mu">A template is a saved set of buttons. <b>Add</b> puts them on the current page. <b>Replace</b> clears the page's buttons first.</p>${BUILTIN.map((t,i)=>row(t,'b'+i,false)).join('')}${mine.length?'<div class="sh" style="margin-top:12px">Your templates</div>'+mine.map((t,i)=>row(t,'m'+i,true)).join(''):'<p class="mu">Your saved templates will appear here. Use “Save as template” on a finished page.</p>'}<div class="row"><button class="gh" id="tx">Close</button></div></div>`;
  $('#tx',d).onclick=()=>d.remove();$$('[data-a]',d).forEach(b=>b.onclick=()=>apply(b.dataset.a,false));$$('[data-r]',d).forEach(b=>b.onclick=()=>apply(b.dataset.r,true));
  $$('[data-d]',d).forEach(b=>b.onclick=()=>{L.templates.splice(+b.dataset.d.slice(1),1);mark();draw()})};draw()}
async function classesDlg(){const d=document.createElement('div');d.className='mdl';d.innerHTML='<div class="mbox wide"><h3>👥 Classes and codes</h3><p class="mu">Loading…</p></div>';root.appendChild(d);d.onclick=e=>{if(e.target==d)d.remove()};const box=$('.mbox',d);
 const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',gen=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(x=>AB[x%AB.length]).join('');
 const render=async()=>{const r=await sb.from('classes').select('*').order('created_at');
  if(r.error){box.innerHTML=`<h3>👥 Classes and codes</h3><p class="er">${esc(r.error.message)}</p><p class="mu">Run the “classes” SQL in Supabase → SQL Editor, then open this window again.</p><div class="row"><button class="gh" id="cx">Close</button></div>`;$('#cx',box).onclick=()=>d.remove();return}
  const rows=r.data||[];
  box.innerHTML=`<h3>👥 Classes and codes</h3><p class="mu">Each class gets a code. Students open the book, press <b>👤 Student</b>, and type their name and the class code. Their results then appear in <b>Reports</b> under the class name. Pause a class to stop saving its results.</p>${rows.map(c=>`<div class="hv"><span><b style="font-size:21px;letter-spacing:3px">${esc(c.code)}</b> · ${esc(c.name)}<small>${c.active?'Active':'Paused'}</small></span><button class="gh" data-cp="${esc(c.code)}">Copy</button><button class="gh" data-tg="${esc(c.code)}">${c.active?'Pause':'Resume'}</button><button class="gh dg" data-dl="${esc(c.code)}">🗑</button></div>`).join('')||'<p class="mu">No classes yet. Add your first class below.</p>'}<div class="row"><input id="cn" placeholder="New class name (e.g. 4A)" style="flex:1;padding:8px 10px;border:1px solid #c5d3df;border-radius:9px"><button class="pr" id="cadd">＋ Add class</button></div><div class="row"><button class="gh" id="cx">Close</button></div>`;
  $('#cx',box).onclick=()=>d.remove();
  $('#cadd',box).onclick=async()=>{const n=$('#cn',box).value.trim();if(!n)return;let e;for(let i=0;i<5;i++){e=(await sb.from('classes').insert({code:gen(),name:n})).error;if(!e||e.code!='23505')break}if(e)alert(e.message);render()};
  $$('[data-cp]',box).forEach(b=>b.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(b.dataset.cp);b.textContent='Copied ✓'});
  $$('[data-tg]',box).forEach(b=>b.onclick=async()=>{const c=rows.find(x=>x.code==b.dataset.tg);await sb.from('classes').update({active:!c.active}).eq('code',c.code);render()});
  $$('[data-dl]',box).forEach(b=>b.onclick=async()=>{const v=await dlg('Delete class?',[{html:`Delete the class code <b>${esc(b.dataset.dl)}</b>? Students using it will stop saving results. Old results stay in Reports.`}],'Delete',1);if(v){await sb.from('classes').delete().eq('code',b.dataset.dl);render()}})};
 render()}
async function settingsDlg(){const v=await dlg('Settings',[{label:'Where to store big files (pages, audio, video)',name:'m',sel:[['','GitHub — simple, fine for a few books'],['b2','Backblaze B2 — recommended (needs the media function)']],value:G.m},{label:'New GitHub token (leave empty to keep the current one)',name:'t',value:''}],'Save');if(!v)return;
 const a=await sb.from('settings').upsert({key:'media_mode',value:v.m});if(a.error)return alert(a.error.message);G.m=v.m;
 if(v.t.trim()){const b=await sb.from('settings').upsert({key:'gh_token',value:v.t.trim()});if(b.error)return alert(b.error.message);G.t=v.t.trim()}
 tree();setSt('saved','✓ Settings saved')}
window.Manager={open};
})();
