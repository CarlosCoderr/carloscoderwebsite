/* Calificador de prospectos en 5 preguntas.
   Eventos que se envían a /api/lead (hoja de cálculo + webhook):
   - resultado : la persona pulsó «Ver mi resultado» (solo conteos, sin nombres ni mensajes)
   - lead      : dejó su WhatsApp
   - escalo    : pulsó «Escríbeme tú ahora» (escribe a Carlos)
   Todos comparten session_id, así se ve quién avanzó del resultado al contacto. */
(()=>{
  const ENDPOINT="/api/lead";
  const QS=[
    {t:"Problema",q:"¿Dijo qué problema quiere resolver?",s:["Solo pide «info» o «precio» sin contexto.","Problema vago: «quiero vender más».","Problema con situación concreta: «perdí 3 clientas esta semana por tardar en responder»."]},
    {t:"Ya lo intentó",q:"¿Ya intentó resolverlo antes?",s:["No ha hecho nada.","Probó algo gratis: videos, apps, plantillas.","Ya pagó por una solución: curso, mentoría o herramienta."]},
    {t:"Dinero",q:"¿Habló de dinero con respeto?",s:["Pide descuento, regalo o «gratis» antes de saber qué haces.","No mencionó dinero.","Preguntó el precio o dio un rango."]},
    {t:"Urgencia",q:"¿Tiene una fecha o urgencia?",s:["«Algún día», «más adelante».","Este año o «pronto», sin fecha.","Fecha o evento este mes: «antes de diciembre», «lanzo el lunes»."]},
    {t:"Decide sola",q:"¿Decide ella sola?",s:["Depende de alguien más: socio, pareja, jefa.","No lo sabes todavía.","Es su negocio y decide ella."]}
  ];
  const EJ=[
    ["Vale M.","Quiero ordenar mis ventas, ya probé Notion y una agenda. ¿Cuánto sale la mentoría? La necesito antes de diciembre.",[2,2,2,2,2]],
    ["Dani R.","Hola, info porfa",[0,0,1,0,1]],
    ["Caro P.","Me interesa, pero tengo que hablarlo con mi socio.",[1,1,1,1,0]],
    ["Fer L.","Me cuesta que me compren por DM, ¿tienes algo? Estoy viendo opciones.",[2,1,1,1,2]],
    ["Meli S.","¿Me haces descuento si te sigo? jaja",[0,0,0,0,2]],
    ["Andrea T.","Perdí 3 clientas esta semana por tardar en responder. ¿Cómo trabajas y cuánto es?",[2,1,2,2,2]],
    ["Pau V.","Qué buen contenido. Algún día quiero emprender.",[0,0,1,0,2]],
    ["Sol G.","Tengo tienda de ropa, vendo poco. ¿Me ayudas?",[1,1,1,1,2]],
    ["Ruth N.","Ya pagué un curso y no me funcionó. Quiero algo con acompañamiento, ¿precio?",[2,2,2,1,2]],
    ["Gaby M.","¿Cuánto cobras por una llamada rápida? Es solo una duda.",[1,0,2,1,2]]
  ];
  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
  const total=p=>p.s.reduce((a,b)=>a+(b||0),0);
  const done=p=>p.s.every(x=>x!==null);
  const lvl=t=>t>=8?"lv":t>=5?"la":"lr";
  const name=l=>l==="lv"?"Verde":l==="la"?"Amarillo":"Rojo";
  const mk=e=>({n:e[0],m:e[1],s:e[2].slice(),ex:true});
  const blank=()=>({n:"",m:"",s:[null,null,null,null,null],ex:false});
  let data=EJ.map(mk);

  /* sesión + origen */
  const sid=(()=>{try{const k="cc_cal_sid";let v=sessionStorage.getItem(k);if(!v){v=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2));sessionStorage.setItem(k,v)}return v}catch(e){return String(Date.now())+Math.random().toString(36).slice(2)}})();
  const q=new URLSearchParams(location.search);
  const origen={utm_source:q.get("utm_source")||"",utm_medium:q.get("utm_medium")||"",utm_campaign:q.get("utm_campaign")||"",referrer:document.referrer||""};

  /* envío: nunca bloquea ni rompe la experiencia si falla */
  function send(evento,extra){
    const body=Object.assign({evento,session_id:sid,pagina:location.pathname,dispositivo:innerWidth<700?"movil":"escritorio"},origen,stats(),extra||{});
    try{return fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),keepalive:true}).then(r=>r.ok).catch(()=>false)}
    catch(e){return Promise.resolve(false)}
  }

  function stats(){
    const ok=data.filter(done);
    let v=0,a=0,r=0;ok.forEach(p=>{const l=lvl(total(p));l==="lv"?v++:l==="la"?a++:r++});
    return {verdes:v,amarillos:a,rojos:r,calificados:ok.length,propios:ok.filter(p=>!p.ex).length,usa_ejemplos:data.some(p=>p.ex),
      detalle:ok.map(p=>p.s.join("")).join("|")};
  }

  /* guía */
  $("guide").innerHTML=QS.map((x,i)=>`<article class="card qcard"><h3><span class="num">${i+1}</span>${x.q}</h3><dl class="scale"><dt>0</dt><dd>${x.s[0]}</dd><dt>1</dt><dd>${x.s[1]}</dd><dt>2</dt><dd>${x.s[2]}</dd></dl></article>`).join("");

  /* lista */
  function render(){
    $("list").innerHTML=data.map((p,i)=>{
      const ok=done(p),t=total(p),l=ok?lvl(t):"";
      let h=`<article class="card pros ${l}" data-i="${i}"><div class="ptop"><div class="pnames">
        <input type="text" id="n${i}" data-f="n" value="${esc(p.n)}" placeholder="Nombre o @usuario" aria-label="Nombre del prospecto ${i+1}" maxlength="60">
        <textarea id="m${i}" data-f="m" placeholder="Pega aquí lo que te escribió" aria-label="Mensaje del prospecto ${i+1}">${esc(p.m)}</textarea>
        </div><div class="pill ${l}" id="pill${i}">${pillHtml(p)}</div></div>`;
      QS.forEach((x,k)=>{
        h+=`<div class="prow"><span class="lab">${x.t}</span><div class="seg" role="group" aria-label="${x.t}, prospecto ${i+1}">`+
          [0,1,2].map(v=>`<button type="button" data-i="${i}" data-k="${k}" data-v="${v}" aria-pressed="${p.s[k]===v}">${v}</button>`).join("")+`</div></div>`;
      });
      return h+`<button type="button" class="del" data-del="${i}">Quitar prospecto</button></article>`;
    }).join("");
    summary();
  }
  function pillHtml(p){const ok=done(p),t=total(p);return ok?`<b>${t}</b> ${name(lvl(t))}`:`<b>${t}</b> Sin calificar`}

  function summary(){
    const s=stats();
    $("nv").textContent=s.verdes;$("na").textContent=s.amarillos;$("nr").textContent=s.rojos;
    $("verdict").innerHTML=s.calificados?`<b>${s.verdes} de ${s.calificados}</b> valían tu tiempo. Respondiste ${s.rojos} ${s.rojos===1?"chat rojo":"chats rojos"} que no iban a comprar${s.amarillos?` y ${s.amarillos} que aún no puedes confirmar`:""}.`:"Califica un prospecto para ver tu resultado.";
    $("seeHint").textContent=s.usa_ejemplos?"Estás viendo los ejemplos. Puedes ver el resultado igual, pero será más útil con tus propios chats.":"";
  }
  function refresh(i){
    const p=data[i],ok=done(p),l=ok?lvl(total(p)):"";
    const c=document.querySelector(`article[data-i="${i}"]`);
    c.className="card pros "+l;
    const pill=$("pill"+i);pill.className="pill "+l;pill.innerHTML=pillHtml(p);
    c.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-pressed",String(p.s[+b.dataset.k]===+b.dataset.v)));
    summary();
  }

  $("list").addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.del!==undefined){data.splice(+b.dataset.del,1);render();return}
    if(b.dataset.v===undefined)return;
    const p=data[+b.dataset.i];p.s[+b.dataset.k]=+b.dataset.v;p.ex=false;refresh(+b.dataset.i);
  });
  $("list").addEventListener("input",e=>{
    const f=e.target.dataset.f;if(!f)return;
    const p=data[+e.target.closest("article").dataset.i];p[f]=e.target.value;p.ex=false;
  });
  $("add").onclick=()=>{data.push(blank());render();$("n"+(data.length-1)).focus()};
  $("clear").onclick=()=>{data=Array.from({length:10},blank);render();$("n0").focus()};
  $("restore").onclick=()=>{data=EJ.map(mk);render()};

  /* resultado */
  let lastSent="";
  $("see").onclick=()=>{
    const s=stats();
    if(!s.calificados){$("seeHint").textContent="Califica al menos un prospecto con sus 5 preguntas.";return}
    const pct=Math.round(s.verdes/s.calificados*100);
    $("rTitle").textContent=`${s.verdes} de ${s.calificados} prospectos valían tu tiempo.`;
    $("rText").textContent=s.rojos?`Respondiste ${s.rojos} ${s.rojos===1?"chat rojo":"chats rojos"} (${Math.round(s.rojos/s.calificados*100)} %). Si cada uno te tomó 15 minutos, perdiste ${s.rojos*15} minutos.`:`Ningún chat rojo. Tus prospectos llegan bien filtrados (${pct} % verdes).`;
    /* pregunta más débil */
    const ok=data.filter(done);
    const avg=QS.map((x,k)=>ok.reduce((a,p)=>a+p.s[k],0)/ok.length);
    const w=avg.indexOf(Math.min(...avg));
    const wb=$("rWeak");
    wb.hidden=false;
    wb.innerHTML=`<h3>Tu respuesta más baja: ${QS[w].t}</h3><p>Promedio ${avg[w].toFixed(1)} de 2 en «${QS[w].q}» Es lo que más te falta saber de tus prospectos antes de invertir tiempo en ellos.</p>`;
    $("resultado").hidden=false;
    $("resultado").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});
    const sig=s.verdes+"-"+s.amarillos+"-"+s.rojos+"-"+s.usa_ejemplos;
    if(sig!==lastSent){lastSent=sig;send("resultado")}
  };

  /* WhatsApp directo (escalo) */
  function waLink(){
    const s=stats();
    const msg=`Hola Carlos, hice el calificador: ${s.verdes} verdes, ${s.amarillos} amarillos y ${s.rojos} rojos. Quiero el mensaje y el siguiente paso para cada color.`;
    return "https://wa.me/"+((window.CC&&CC.whatsapp)||"51921926452")+"?text="+encodeURIComponent(msg);
  }
  $("direct").addEventListener("click",()=>{$("direct").href=waLink();send("escalo")});
  $("direct").addEventListener("focus",()=>{$("direct").href=waLink()});
  $("direct").addEventListener("mouseover",()=>{$("direct").href=waLink()});
  $("direct").addEventListener("touchstart",()=>{$("direct").href=waLink()},{passive:true});

  /* lead */
  function normalizar(v){
    let d=v.replace(/[^\d+]/g,"");
    if(d[0]!=="+"){d=d.replace(/\+/g,"");if(/^9\d{8}$/.test(d))d="51"+d}
    const n=d.replace(/\D/g,"");
    return n.length>=8&&n.length<=15?"+"+n:"";
  }
  $("leadForm").addEventListener("submit",async e=>{
    e.preventDefault();
    if($("web").value)return;
    const num=normalizar($("wa").value);
    if(!num){$("waErr").textContent="Escribe tu WhatsApp con código de país, por ejemplo +51 999 999 999.";$("wa").focus();return}
    $("waErr").textContent="";$("leadBtn").disabled=true;$("leadBtn").textContent="Enviando...";
    await send("lead",{whatsapp:num});
    /* si la red falla, igual confirmamos: el evento ya quedó en la sesión y el WhatsApp directo sigue disponible */
    $("leadForm").hidden=true;$("leadDone").hidden=false;
  });

  /* copiar tabla */
  $("copyTable").onclick=()=>{
    const rows=[["Prospecto","Mensaje",...QS.map(x=>x.t),"Puntaje","Semáforo"].join("\t")];
    data.forEach(p=>{const ok=done(p),t=total(p);rows.push([p.n,p.m.replace(/[\t\r\n]+/g," "),...p.s.map(x=>x===null?"":x),ok?t:"",ok?name(lvl(t)):""].join("\t"))});
    const m=$("copyMsg");m.style.color="";
    const good=()=>{m.textContent="Copiado. Pégalo en tu hoja."};
    const bad=()=>{m.textContent="No se pudo copiar. Inténtalo de nuevo.";m.style.color="var(--no)"};
    try{navigator.clipboard.writeText(rows.join("\n")).then(good,bad)}catch(x){bad()}
  };

  render();
})();
