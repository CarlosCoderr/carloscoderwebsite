/* Test de Fugas: 10 puntos en 3 áreas (oferta, landing, WhatsApp).
   Puntaje = puntos marcados. Las 3 fugas principales son los puntos sin marcar con más impacto
   (alto antes que medio), y a igual impacto, el que está primero en el camino de compra.
   Eventos (vía assets/js/lead.js): resultado, lead, escalo. recurso = "test-fugas". */
(()=>{
  const RECURSO="test-fugas";
  const AREAS=[
    {id:"o",t:"Tu oferta",s:"Lo que prometes y a quién"},
    {id:"l",t:"Tu landing",s:"La página donde cae la gente"},
    {id:"w",t:"Tu WhatsApp",s:"Cómo atiendes a quien escribe"}
  ];
  /* w: 3 = impacto alto, 2 = medio (criterio de camino de compra, no una estadística) */
  const P=[
    {a:"o",w:3,q:"Se entiende en una frase qué consigue tu cliente y en cuánto tiempo.",ex:"«Ordeno tu WhatsApp para que respondas ventas en menos de 1 hora» sí. «Te ayudo a mejorar tu negocio» no.",
     f:"Tu promesa no se entiende en una frase",why:"Quien te ve no sabe qué gana, así que no pregunta y se va."},
    {a:"o",w:2,q:"Tu cliente sabe cuánto cuesta, o al menos un rango, antes de escribirte.",ex:"«Desde S/ 350» en tu landing.",
     f:"Nadie sabe cuánto cuesta antes de escribirte",why:"Quien no puede pagar te escribe igual y te quita tiempo. Quien sí puede duda por miedo a que sea caro."},
    {a:"o",w:2,q:"Dices para quién es tu oferta y para quién no.",ex:"«Para clínicas con más de 2 sedes» filtra mejor que «para negocios».",
     f:"No dices para quién es tu oferta",why:"Un mensaje para todos no le habla a nadie."},
    {a:"o",w:3,q:"Tienes una prueba real a la vista: un resultado o testimonio con número, o un antes y después.",ex:"Una captura con «pasamos de 12 a 31 reservas al mes» pesa más que «excelente servicio».",
     f:"No tienes una prueba real a la vista",why:"Sin una prueba, tu promesa es solo tu palabra."},

    {a:"l",w:3,q:"Tu botón principal se ve sin bajar la pantalla y dice qué pasa al tocarlo.",ex:"«Escríbeme por WhatsApp para tu diagnóstico», arriba. No un «Enviar» al final.",
     f:"Tu botón no se ve o no dice qué pasa",why:"Si la persona no encuentra el siguiente paso en 5 segundos, se va."},
    {a:"l",w:2,q:"Tu página carga en menos de 3 segundos desde el celular.",ex:"Fotos de 5 MB en el inicio son la causa más común de una página lenta.",
     f:"Tu página tarda en cargar en el celular",why:"Casi todas tus visitas llegan por celular y se van antes de ver tu oferta."},
    {a:"l",w:2,q:"Tu página tiene una sola acción principal, sin menús ni botones que distraigan.",ex:"Redes, blog, tienda y contacto en el mismo inicio.",
     f:"Tu página ofrece demasiadas salidas",why:"Con 5 botones y un menú, la persona no sabe cuál tocar y no toca ninguno."},

    {a:"w",w:3,q:"Respondes en menos de 1 hora dentro de tu horario de atención.",ex:"Alguien escribe a las 3 pm y le respondes a las 9 pm.",
     f:"Respondes tarde",why:"Quien escribe para comprar está comparando. El que responde primero suele quedarse con la conversación."},
    {a:"w",w:2,q:"Tienes un mensaje de bienvenida que hace una pregunta para entender qué necesita.",ex:"«Hola, soy Ana. ¿Qué quieres lograr con tu negocio?»",
     f:"Tu WhatsApp no pregunta nada al inicio",why:"Sin una primera pregunta esperas a ver qué escribe cada persona y respondes a ciegas."},
    {a:"w",w:3,q:"Haces seguimiento a quien no respondió en las siguientes 24 horas.",ex:"Nadie le escribió al interesado que dijo «lo pienso» hace tres días.",
     f:"No haces seguimiento",why:"La mayoría no compra en el primer mensaje. Sin seguimiento, el interés se enfría."}
  ].map((p,i)=>Object.assign(p,{i:i+1}));

  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const marked=new Set();
  let ultimo={};

  /* formulario */
  $("test-form").innerHTML=AREAS.map(a=>{
    const ps=P.filter(p=>p.a===a.id);
    return `<fieldset class="area" style="border:0;padding:0;margin:0"><legend class="area-legend" style="padding:0;width:100%"><h2>${a.t} <small>${a.s}</small></h2></legend>`+
      ps.map(p=>`<label class="pt" for="p${p.i}"><input type="checkbox" id="p${p.i}" data-i="${p.i}"><span><b>${esc(p.q)}</b><small>Ejemplo: ${esc(p.ex)}</small></span></label>`).join("")+`</fieldset>`;
  }).join("");

  function progreso(){
    $("count").textContent=marked.size+" de 10 marcados";
    $("barFill").style.width=marked.size*10+"%";
  }
  $("test-form").addEventListener("change",e=>{
    const i=+e.target.dataset.i;if(!i)return;
    e.target.checked?marked.add(i):marked.delete(i);
    progreso();
  });
  $("test-form").addEventListener("submit",e=>e.preventDefault());

  /* resultado */
  function calcula(){
    const score=marked.size;
    const faltan=P.filter(p=>!marked.has(p.i)).sort((a,b)=>b.w-a.w||a.i-b.i);
    const fugas=faltan.slice(0,3);
    const areas=AREAS.map(a=>{const ps=P.filter(p=>p.a===a.id);const ok=ps.filter(p=>marked.has(p.i)).length;return {a,ok,n:ps.length,pct:ok/ps.length}});
    const peor=areas.filter(x=>x.ok<x.n).sort((x,y)=>x.pct-y.pct||0)[0]||null;
    return {score,fugas,areas,peor};
  }
  function nivel(s){
    if(s>=8)return {c:"lv",t:"Tu camino de compra casi no pierde gente.",d:"Te quedan pocos puntos por cerrar."};
    if(s>=5)return {c:"la",t:"Hay fugas que te cuestan ventas.",d:"Lo que sí tienes funciona. Lo que no, se nota."};
    return {c:"lr",t:"Tu venta se cae en varios puntos.",d:"Tranquila: son fugas concretas y se pueden nombrar."};
  }

  $("see").onclick=()=>{
    const r=calcula();
    if(!marked.size&&!confirm_ok()){return}
    const n=nivel(r.score);
    $("score").className="score "+n.c;
    $("score").innerHTML=`<div class="big">${r.score}<small> de 10</small></div><div><h2>${n.t}</h2><p>${n.d}</p></div>`;
    $("areaBars").innerHTML=r.areas.map(x=>`<div class="ab ${r.peor&&x.a.id===r.peor.a.id?"worst":""}"><span>${x.a.t}</span><span class="track"><i style="width:${Math.round(x.pct*100)}%"></i></span><span>${x.ok} de ${x.n}</span></div>`).join("");
    $("fugasTitle").textContent=r.fugas.length?(r.fugas.length===1?"Tu fuga principal":`Tus ${r.fugas.length} fugas principales`):"No encontramos fugas en este test";
    $("fugas").innerHTML=r.fugas.length?r.fugas.map((p,k)=>
      `<article class="card fuga"><span class="tag">Fuga ${k+1} · ${AREAS.find(a=>a.id===p.a).t}</span><h3>${esc(p.f)}</h3><p class="why">${esc(p.why)}</p><p class="ex">Se ve así: ${esc(p.ex)}</p><p class="fix"><span aria-hidden="true">🔒</span><span>Cómo cerrarla: se define en el Diagnóstico Cero Caos.</span></p></article>`).join("")
      :'<p class="card nofugas">Marcaste los 10 puntos. Este test no ve fugas, pero no revisa tu pauta ni tu landing real. El Diagnóstico sí.</p>';
    $("resultado").hidden=false;$("brecha").hidden=false;
    $("resultado").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});
    ultimo={puntaje:r.score,fugas:r.fugas.map(p=>p.i).join(","),peor:r.peor?r.peor.a.t:"",areas:r.areas.map(x=>x.a.id+x.ok).join("")};
    const sig=[...marked].sort((a,b)=>a-b).join(",");
    if(sig!==$("see").dataset.sent){$("see").dataset.sent=sig;
      CC.lead.send("resultado",RECURSO,{puntaje:r.score,calificados:10,detalle:`marcados=${sig};fugas=${ultimo.fugas};areas=${ultimo.areas}`})}
  };
  /* si no marcó nada, igual dejamos ver el resultado, pero lo avisamos */
  function confirm_ok(){
    $("seeHint").textContent="No marcaste ningún punto. Si hoy no cumples ninguno, toca «Ver mis fugas» otra vez.";
    if($("see").dataset.warned==="1")return true;
    $("see").dataset.warned="1";return false;
  }
  $("again").onclick=()=>{
    marked.clear();document.querySelectorAll("#test-form input").forEach(i=>{i.checked=false});progreso();
    $("resultado").hidden=true;$("brecha").hidden=true;$("see").dataset.warned="";$("seeHint").textContent="";
    $("test").scrollIntoView({behavior:"auto",block:"start"});
  };

  /* WhatsApp directo (escalo) */
  function waLink(){
    const f=(ultimo.fugas||"").split(",").filter(Boolean).map(i=>P[i-1].f).join("; ");
    const msg=`Hola Carlos, hice el Test de Fugas y saqué ${ultimo.puntaje??0} de 10.${f?` Mis fugas: ${f}.`:""} Quiero saber cómo cerrarlas.`;
    return "https://wa.me/"+((window.CC&&CC.whatsapp)||"51921926452")+"?text="+encodeURIComponent(msg);
  }
  const d=$("direct");
  ["focus","mouseover","touchstart"].forEach(ev=>d.addEventListener(ev,()=>{d.href=waLink()},{passive:true}));
  d.addEventListener("click",()=>{d.href=waLink();CC.lead.send("escalo",RECURSO,{puntaje:ultimo.puntaje||0,detalle:"fugas="+(ultimo.fugas||"")})});

  /* lead */
  $("leadForm").addEventListener("submit",async e=>{
    e.preventDefault();
    if($("web").value)return;
    const num=CC.lead.normalizar($("wa").value);
    if(!num){$("waErr").textContent="Escribe tu WhatsApp con código de país, por ejemplo +51 999 999 999.";$("wa").focus();return}
    $("waErr").textContent="";$("leadBtn").disabled=true;$("leadBtn").textContent="Enviando...";
    await CC.lead.send("lead",RECURSO,{whatsapp:num,puntaje:ultimo.puntaje||0,detalle:"fugas="+(ultimo.fugas||"")});
    $("leadForm").hidden=true;$("leadDone").hidden=false;
  });

  progreso();
})();
