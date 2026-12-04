// صفحة: plan — حاسبة خطة السداد
(()=>{
const W={
 title:['إنشاء خطة سداد','Create payment plan'],pick:['تعبئة سريعة من وحدة (اختياري)','Quick fill from a unit (optional)'],pick0:['— اختار وحدة لتعبئة المطور والوحدة والسعر —','— Pick a unit to fill developer, unit and price —'],
 client:['اسم العميل','Client name'],clientPh:['اكتب اسم العميل','Client name'],dev:['اسم المطور','Developer'],utype:['نوع الوحدة','Unit type'],price:['سعر الوحدة (ج.م)','Unit price (EGP)'],
 years:['عدد السنوات','Years'],freq:['طريقة السداد','Payment frequency'],m12:['شهري','Monthly'],m4:['ربع سنوي','Quarterly'],m2:['نصف سنوي','Semi-annual'],m1:['سنوي','Annual'],
 first:['تاريخ أول قسط','First installment date'],down:['دفعة المقدم','Down payment'],ho:['دفعة الاستلام','Handover payment'],hoD:['تاريخ الاستلام','Handover date'],
 lc:['عدد الدفعات المجمعة','Number of lump payments'],lumps:['الدفعات المجمعة (كل دفعة باسمها وتاريخها وقيمتها)','Lump payments (each with its own name, date and value)'],
 lump:['الدفعة المجمعة','Lump payment'],lName:['اسم الدفعة','Name'],lDate:['تاريخ الدفعة','Date'],lVal:['قيمة الدفعة','Value'],lDef:['دفعة مجمعة','Lump payment'],
 mt:['دفعة الصيانة (إضافية)','Maintenance (extra)'],mtD:['تاريخ دفعة الصيانة','Maintenance date'],amt:['مبلغ','Amount'],
 print:['طباعة الخطة','Print plan'],pdf:['تحميل PDF','Download PDF'],pdfWait:['جاري تجهيز الملف...','Preparing PDF...'],pdfErr:['تعذّر تحميل مكتبة الـPDF (محتاجة إنترنت). استخدم الطباعة واختار «حفظ كـPDF».','Could not load the PDF library (needs internet). Use Print → Save as PDF.'],reset:['خطة جديدة','New plan'],
 sPrice:['سعر الوحدة','Unit price'],sRem:['المتبقي للتقسيط','Left to installments'],sCnt:['عدد الأقساط','Installments'],sInst:['قيمة القسط','Installment'],sMt:['دفعة الصيانة','Maintenance'],
 thN:['#','#'],thD:['تاريخ الاستحقاق','Due date'],thV:['القيمة (ج.م)','Amount (EGP)'],thP:['النسبة','Share'],thNo:['ملاحظات','Notes'],
 nDown:['دفعة مقدم (تاريخ اليوم)','Down payment (today)'],nInst:['قسط','Installment'],nHo:['دفعة استلام','Handover payment'],nMt:['دفعة صيانة (إضافية فوق سعر الوحدة)','Maintenance (on top of unit price)'],
 total:['الإجمالي','Total'],totN:['سعر الوحدة (بدون الصيانة)','Unit price (excl. maintenance)'],
 wOver:['تنبيه: المقدم + الاستلام + الدفعات المجمعة أكبر من سعر الوحدة بـ ',"Warning: down + handover + lump payments exceed the unit price by "],
 wNo:['تنبيه: فيه مبلغ متبقي ومفيش أقساط (عدد السنوات = 0): ','Warning: an amount is left but there are no installments (years = 0): '],
 pT:['خطة سداد','Payment plan'],pIss:['تاريخ الإصدار','Issued'],pDur:['المدة','Duration'],pYrs:['سنوات','years'],egp:['ج.م','EGP']
};
const w=k=>(W[k]||[k,k])[L=='ar'?0:1];
const fm=n=>Math.round(n||0).toLocaleString('en-US');
const pd=x=>(x<10?'0':'')+x;
const fd=d=>(!d||isNaN(d))?'—':pd(d.getDate())+'/'+pd(d.getMonth()+1)+'/'+d.getFullYear();
const pDate=s=>{if(!s)return null;const p=s.split('-');return p.length==3?new Date(+p[0],+p[1]-1,+p[2]):null};
const toIn=d=>d.getFullYear()+'-'+pd(d.getMonth()+1)+'-'+pd(d.getDate());
const addM=(b,m)=>{const d=new Date(b.getTime()),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+m);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return d};
const res=(v,mode,price)=>{v=parseFloat(v)||0;return mode=='pct'?price*v/100:v};
const q=id=>document.getElementById(id);

// القيم بتتحفظ هنا عشان لو الصفحة اترسمت تاني (تغيير اللغة مثلاً) ماتضيعش
const td=new Date();
const P={client:'',dev:'',utype:'',price:'5000000',years:'5',freq:'12',first:toIn(addM(td,1)),downV:'10',downM:'pct',hoV:'5',hoM:'pct',hoD:toIn(addM(td,36)),lc:'0',mtV:'8',mtM:'pct',mtD:toIn(addM(td,36)),lumps:[]};
const P0=JSON.parse(JSON.stringify(P));
let UNITS=[];

const dual=(id,v,m)=>`<div class=pp-du><input id=pp-${id}V type=number inputmode=decimal value="${esc(v)}"><select id=pp-${id}M><option value=pct ${m=='pct'?'selected':''}>%</option><option value=amt ${m=='amt'?'selected':''}>${w('amt')}</option></select></div>`;

async function pPlan(){
 A.innerHTML=`<div class=pg>
 <div class="pp-ph" id=pp-ph></div>
 <div class="ph2 rv np"><h2>${w('title')}</h2></div>
 <div class="gl pp-g rv np" style="--i:1">
  <div class=full id=pp-pw hidden><label>${w('pick')}</label><select id=pp-pick><option value="">${w('pick0')}</option></select></div>
  <div><label>${w('client')}</label><input id=pp-client placeholder="${w('clientPh')}" value="${esc(P.client)}"></div>
  <div><label>${w('dev')}</label><input id=pp-dev value="${esc(P.dev)}"></div>
  <div><label>${w('utype')}</label><input id=pp-utype value="${esc(P.utype)}"></div>
  <div><label>${w('price')}</label><input id=pp-price type=number inputmode=decimal value="${esc(P.price)}"></div>
  <div><label>${w('years')}</label><input id=pp-years type=number min=0 inputmode=numeric value="${esc(P.years)}"></div>
  <div><label>${w('freq')}</label><select id=pp-freq>${['12','4','2','1'].map(f=>`<option value=${f} ${P.freq==f?'selected':''}>${w('m'+f)}</option>`).join('')}</select></div>
  <div><label>${w('first')}</label><input id=pp-first type=date value="${esc(P.first)}"></div>
  <div><label>${w('down')}</label>${dual('down',P.downV,P.downM)}</div>
  <div><label>${w('ho')}</label>${dual('ho',P.hoV,P.hoM)}</div>
  <div><label>${w('hoD')}</label><input id=pp-hoD type=date value="${esc(P.hoD)}"></div>
  <div><label>${w('mt')}</label>${dual('mt',P.mtV,P.mtM)}</div>
  <div><label>${w('mtD')}</label><input id=pp-mtD type=date value="${esc(P.mtD)}"></div>
  <div><label>${w('lc')}</label><input id=pp-lc type=number min=0 max=20 inputmode=numeric value="${esc(P.lc)}"></div>
  <div class=full><label>${w('lumps')}</label><div class=pp-lm id=pp-lm></div></div>
 </div>
 <div class="pp-ac np"><button class=f id=pp-print>🖨 ${w('print')}</button><button class=f id=pp-pdf>⬇ ${w('pdf')}</button><button id=pp-reset>${w('reset')}</button></div>
 <div class="pp-w np" id=pp-w></div>
 <div class=pp-s id=pp-s></div>
 <div class="gl pp-tw"><table class=pp-t><thead><tr><th style="width:46px">${w('thN')}</th><th>${w('thD')}</th><th>${w('thV')}</th><th>${w('thP')}</th><th>${w('thNo')}</th></tr></thead><tbody id=pp-tb></tbody><tfoot id=pp-tf></tfoot></table></div>
 </div>`;
 lumpsUI();calc();
 const g=A.querySelector('.pp-g');
 g.addEventListener('input',e=>{if(e.target.id=='pp-lc'){save();lumpsUI()}if(e.target.id!='pp-pick')calc()});
 g.addEventListener('change',e=>{if(e.target.id=='pp-pick')return fill(e.target.value);calc()});
 q('pp-print').onclick=()=>{calc();window.print()};
 q('pp-pdf').onclick=pdfDl;
 q('pp-reset').onclick=()=>{Object.assign(P,JSON.parse(JSON.stringify(P0)));pPlan()};
 // التعبئة السريعة من وحدات المطورين المسجلين على الموقع
 try{await ens()}catch(e){}
 UNITS=[];[S.proj,...(S.devs||[])].filter(Boolean).forEach(d=>(d.units||[]).forEach(u=>{const pr=num(u.price);UNITS.push({d,u,pr})}));
 if(UNITS.length&&q('pp-pick')){q('pp-pick').insertAdjacentHTML('beforeend',UNITS.map((x,i)=>`<option value=${i}>${esc(trs(x.d.name))} — ${esc(trs(x.u.title||(UT[uty(x.u)]||{})[L]||''))}${x.pr?' — '+fm(x.pr)+' '+w('egp'):''}</option>`).join(''));q('pp-pw').hidden=false}
}

function fill(i){const x=UNITS[i];if(!x)return;q('pp-dev').value=trs(x.d.name);q('pp-utype').value=trs(x.u.title||(UT[uty(x.u)]||{})[L]||'');if(x.pr)q('pp-price').value=x.pr;calc()}

function save(){
 const v=id=>{const e=q('pp-'+id);return e?e.value:P[id]};
 ['client','dev','utype','price','years','freq','first','downV','downM','hoV','hoM','hoD','lc','mtV','mtM','mtD'].forEach(k=>P[k]=v(k));
 const n=Math.min(20,Math.max(0,parseInt(P.lc)||0));
 for(let i=0;i<n;i++){if(!q('pp-ln'+i))continue;P.lumps[i]={n:q('pp-ln'+i).value,d:q('pp-ld'+i).value,v:q('pp-lv'+i).value,m:q('pp-lmd'+i).value}}
}

// التاريخ الافتراضي للدفعة المجمعة: بعد آخر قسط في السنة بـ3 شهور، أو آخر يوم في السنة
function defLump(i){
 const first=pDate(P.first)||new Date(),per=parseInt(P.freq)||12,st=Math.round(12/per),cnt=(parseInt(P.years)||0)*per,Y=first.getFullYear()+i;
 let last=null;for(let k=0;k<cnt;k++){const d=addM(first,k*st);if(d.getFullYear()==Y&&(!last||d>last))last=d}
 let c=last?addM(last,3):new Date(Y,11,31);if(c.getFullYear()>Y)c=new Date(Y,11,31);return toIn(c)
}

function lumpsUI(){
 const n=Math.min(20,Math.max(0,parseInt(P.lc)||0)),box=q('pp-lm');if(!box)return;
 box.innerHTML=Array.from({length:n},(_,i)=>{const l=P.lumps[i]||(P.lumps[i]={n:w('lDef'),d:defLump(i),v:'',m:'pct'});
  return `<div class="gl pp-lc"><b>${w('lump')} ${i+1}</b><label>${w('lName')}</label><input id=pp-ln${i} value="${esc(l.n)}"><label>${w('lDate')}</label><input id=pp-ld${i} type=date value="${esc(l.d)}"><label>${w('lVal')}</label><div class=pp-du><input id=pp-lv${i} type=number inputmode=decimal placeholder="${w('lVal')}" value="${esc(l.v)}"><select id=pp-lmd${i}><option value=pct ${l.m=='pct'?'selected':''}>%</option><option value=amt ${l.m=='amt'?'selected':''}>${w('amt')}</option></select></div></div>`}).join('');
}

function calc(){
 if(!q('pp-tb'))return;save();
 const price=parseFloat(P.price)||0,years=Math.max(0,parseInt(P.years)||0),per=parseInt(P.freq)||12;
 const down=res(P.downV,P.downM,price),ho=res(P.hoV,P.hoM,price),mt=res(P.mtV,P.mtM,price),n=Math.min(20,Math.max(0,parseInt(P.lc)||0));
 const lumps=[];for(let i=0;i<n;i++){const l=P.lumps[i];if(!l)continue;const v=res(l.v,l.m,price);if(v>0)lumps.push({v,d:pDate(l.d),n:(l.n||'').trim()||w('lDef')})}
 const rem=price-(down+ho+lumps.reduce((s,l)=>s+l.v,0)),cnt=years*per,inst=cnt>0?rem/cnt:0,st=Math.round(12/per);

 const wb=q('pp-w');
 if(price>0&&rem<-0.5){wb.textContent=w('wOver')+fm(-rem)+' '+w('egp');wb.classList.add('on')}
 else if(price>0&&rem>0.5&&!cnt){wb.textContent=w('wNo')+fm(rem)+' '+w('egp');wb.classList.add('on')}
 else wb.classList.remove('on');

 const today=new Date();today.setHours(0,0,0,0);const rows=[];
 if(down>0)rows.push({d:today,v:down,n:w('nDown'),sp:1});
 const first=pDate(P.first)||today;for(let i=0;i<cnt;i++)rows.push({d:addM(first,i*st),v:inst,n:w('nInst')});
 lumps.forEach(l=>rows.push({d:l.d,v:l.v,n:l.n,sp:1}));
 if(ho>0)rows.push({d:pDate(P.hoD),v:ho,n:w('nHo'),sp:1});
 if(mt>0)rows.push({d:pDate(P.mtD),v:mt,n:w('nMt'),sp:1,mt:1});
 rows.sort((a,b)=>(a.d?a.d.getTime():8.64e15)-(b.d?b.d.getTime():8.64e15));

 let tot=0;
 q('pp-tb').innerHTML=rows.map((r,i)=>{if(!r.mt)tot+=r.v;return `<tr${r.sp?' class=sp':''}><td>${i+1}</td><td>${fd(r.d)}</td><td class=v>${fm(r.v)}</td><td>${price>0?(r.v/price*100).toFixed(1):'0.0'}%</td><td class=n>${esc(r.n)}</td></tr>`}).join('');
 q('pp-tf').innerHTML=`<tr><td colspan=2>${w('total')}</td><td>${fm(tot)}</td><td>${price>0?(tot/price*100).toFixed(1):'0'}%</td><td>${w('totN')}</td></tr>`;
 const c=(k,v)=>`<div class=gl><small>${w(k)}</small><b>${v}</b></div>`;
 q('pp-s').innerHTML=c('sPrice',fm(price))+c('sRem',fm(rem))+c('sCnt',cnt)+c('sInst',fm(inst))+c('sMt',fm(mt));

 // رأس الورقة المطبوعة
 q('pp-ph').innerHTML=`<div class=tp><div class=lg><img src="${esc(logo())}" alt=""></div><div class=ti><b>${w('pT')} — ${esc(cname())}</b><div>${w('pIss')}: ${fd(today)}</div></div></div>
 <div class=inf><div><b>${w('client')}:</b> ${esc(P.client||'—')}</div><div><b>${w('dev')}:</b> ${esc(P.dev||'—')}</div><div><b>${w('utype')}:</b> ${esc(P.utype||'—')}</div>
 <div><b>${w('sPrice')}:</b> ${fm(price)} ${w('egp')}</div><div><b>${w('pDur')}:</b> ${years} ${w('pYrs')}</div><div><b>${w('freq')}:</b> ${w('m'+per)}</div></div>`;
}

// ===== تحميل خطة السداد PDF =====
// بنبني ورقة بيضا (زي الطباعة) برا الشاشة، وبنحوّلها PDF بمكتبة html2pdf (بتتحمّل أول مرة بس)
function pdfCss(){return`.ppd{background:#fff;color:#111;font-family:Cairo,Tahoma,Arial,sans-serif;padding:26px 30px;width:794px;box-sizing:border-box}
.ppd *{box-sizing:border-box}
.ppd .tp{display:flex;align-items:center;justify-content:space-between;gap:16px}
.ppd .lg{height:60px;background:#0a0a0c;border-radius:8px;padding:6px 14px;display:inline-flex;align-items:center}.ppd .lg img{height:48px}
.ppd .ti{text-align:end}.ppd .ti b{font-size:22px;color:#0a0a0c;display:block}.ppd .ti div{font-size:13px;color:#555}
.ppd .inf{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 18px;margin:12px 0;padding-bottom:12px;border-bottom:2px solid #0a0a0c;font-size:13.5px;color:#333}.ppd .inf b{color:#0a0a0c}
.ppd .ps{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
.ppd .ps div{background:#f4efe2;border:1px solid #d8c79a;border-radius:10px;padding:8px 10px}.ppd .ps small{display:block;color:#6b5a2a;font-size:11px}.ppd .ps b{display:block;font-size:16px;color:#000}
.ppd table{width:100%;border-collapse:collapse;font-size:12.5px}
.ppd th{background:#0a0a0c;color:#E6C877;padding:8px;text-align:start}
.ppd td{padding:7px 8px;border-top:1px solid #ddd;color:#111;white-space:normal;background:#fff}
.ppd td.v{font-weight:800;color:#000}.ppd td.n{color:#555}.ppd tr.sp td{background:#f6eccd}
.ppd tfoot td{background:#0a0a0c;color:#E6C877;font-weight:800;border-top:0}`}
async function pdfDl(){
 calc();const btn=q('pp-pdf'),old=btn.textContent;btn.disabled=true;btn.textContent=w('pdfWait');
 let el;
 try{
  await new Promise((ok,no)=>{if(window.html2pdf)return ok();vl('https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js',ok,()=>no(new Error('lib')))});
  const sm=[...q('pp-s').children].map(c=>`<div>${c.innerHTML}</div>`).join('');
  el=document.createElement('div');el.className='ppd';el.dir=document.documentElement.dir;el.style.cssText='position:fixed;left:-10000px;top:0;z-index:-1';
  el.innerHTML=`<style>${pdfCss()}</style>${q('pp-ph').innerHTML}<div class=ps>${sm}</div><table><thead>${document.querySelector('.pp-t thead').innerHTML}</thead><tbody>${q('pp-tb').innerHTML}</tbody><tfoot>${q('pp-tf').innerHTML}</tfoot></table>`;
  document.body.append(el);
  const nm=('خطة-سداد-'+((P.client||'').trim()||'plan')+'-'+toIn(new Date())+'.pdf').replace(/[\\/:*?"<>|]/g,'_');
  const blob=await html2pdf().set({margin:[8,6,10,6],filename:nm,image:{type:'jpeg',quality:.96},html2canvas:{scale:2,useCORS:true,backgroundColor:'#ffffff',windowWidth:794},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy'],avoid:['tr','.ps']}}).from(el).outputPdf('blob');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nm;document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},5000);
 }catch(e){toast(/lib/.test(e&&e.message||'')?w('pdfErr'):t('err')+' '+(e&&e.message||''))}
 finally{if(el)el.remove();btn.disabled=false;btn.textContent=old}
}

bootPage(pPlan,'plan');
})();
