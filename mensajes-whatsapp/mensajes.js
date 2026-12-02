/* Base de 30 mensajes de WhatsApp. Variables: {n} prospecto · {yo} tú · {serv} servicio · {precio} · {link}.
   Lo que va [entre corchetes] lo completa la persona al pegar.
   Eventos (vía assets/js/lead.js): uso (al copiar el 1.º, 3.º y 8.º mensaje), lead, escalo. */
(()=>{
  const RECURSO="mensajes-whatsapp";
  const ETAPAS=[
    {id:1,t:"Primer contacto",s:"Acaba de escribirte"},
    {id:2,t:"Se enfrió",s:"Dejó de responder"},
    {id:3,t:"Objeción de precio",s:"Dice que está caro"},
    {id:4,t:"Enlace de pago",s:"Dijo que sí"},
    {id:5,t:"Cierre",s:"Ya pagó"}
  ];
  /* [etapa, cuándo enviarlo, mensaje, respuesta esperada] */
  const M=[
    [1,"En los primeros 5 minutos, cuando solo escribe «info» o «precio».","Hola {n}, soy {yo} 😊 Con gusto te cuento sobre {serv}. Para recomendarte lo que sí te sirve: ¿qué quieres lograr o resolver ahora mismo?","Te cuenta su problema o su meta. Si solo repite «precio», pasa al mensaje 5."],
    [1,"Cuando llega desde tu video comentando la palabra clave.","Hola {n}, soy {yo}. Vi que comentaste en mi video, gracias. Ya te dejo lo que prometí. Una pregunta para ayudarte mejor: ¿ya intentaste resolver esto antes o recién empiezas?","Te dice si ya probó algo. Eso te indica cuánto sabe y qué tan urgente es."],
    [1,"Cuando llega desde un anuncio.","Hola {n}, gracias por escribir desde el anuncio. Soy {yo}. Para no enviarte información que no te sirve, ¿me cuentas a qué te dedicas y qué quieres mejorar?","Te dice su rubro y su objetivo."],
    [1,"Cuando escribe de noche o en fin de semana. Envíalo al instante.","Hola {n}, gracias por escribir. Ahora estoy fuera de horario, pero mañana a primera hora te respondo con calma. Mientras tanto, cuéntame qué necesitas y lo reviso.","Deja su consulta completa para que respondas con contexto al día siguiente."],
    [1,"Cuando pregunta el precio sin dar contexto.","Hola {n}, claro. El precio de {serv} es {precio}. Antes de que decidas, cuéntame tu caso en una frase para confirmar que es lo que necesitas.","Cuenta su caso o desaparece. Si desaparece, no insistas: no era el momento."],
    [1,"Cuando te escribe alguien recomendado por un cliente.","Hola {n}, soy {yo}. Una clienta me comentó que te interesaba {serv}. Gracias por escribirme. ¿Qué es lo que más te gustaría resolver?","Te cuenta su necesidad con más confianza que un contacto frío."],

    [2,"24 horas después de tu último mensaje, si no respondió.","Hola {n}, ¿pudiste ver lo que te envié? Si prefieres, te resumo {serv} en 2 líneas.","Un «sí, cuéntame» o un «ahora no». Ambos te sirven."],
    [2,"3 días sin respuesta.","Hola {n}, te comparto algo que le sirvió a otra clienta con un caso como el tuyo: [pega aquí un resultado real de un cliente]. ¿Te gustaría que veamos cómo aplicarlo al tuyo?","Retoma la conversación o te cuenta una objeción real."],
    [2,"5 días sin respuesta.","{n}, no quiero llenarte de mensajes 🙂 Solo una pregunta: ¿sigues queriendo resolver esto o prefieres dejarlo para más adelante?","Responde «sigo interesada» o «más adelante». Con cualquiera sabes qué hacer."],
    [2,"7 días, cuando vio tu mensaje (doble check azul) y no respondió.","Hola {n}, vi que leíste mi mensaje y entiendo que a veces no es el momento. ¿Qué te frenó más: el precio, el tiempo o necesitas pensarlo?","Te dice su verdadera objeción."],
    [2,"24 horas después de una llamada o explicación larga sin decisión.","Hola {n}, ayer hablamos de {serv}. Te dejo un resumen corto para que lo tengas a la mano: [resumen de lo que acordaron y el siguiente paso]. ¿Avanzamos?","Confirma el paso siguiente o dice qué le falta decidir."],
    [2,"14 días sin respuesta. Es tu último mensaje.","Hola {n}, voy a dejar tu consulta en pausa para no insistirte. Si más adelante quieres retomar {serv}, escríbeme y seguimos desde aquí. ¡Te deseo mucho éxito!","Muchas personas responden aquí. Si no, cierra el chat y sigue con otro."],

    [3,"Cuando dice «está caro» o «me parece mucho».","Te entiendo, {n}. El precio de {serv} es {precio} porque incluye [lo que incluye]. Para saber si tiene sentido para ti: ¿cuánto te cuesta hoy no resolver esto?","Compara con lo que pierde hoy. Si no ve el costo, no es el momento."],
    [3,"Cuando dice «lo voy a pensar».","Claro, {n}. Para ayudarte a decidir: ¿qué parte te genera más duda, el resultado, el tiempo o el precio?","Nombra la duda real. Responde solo a esa."],
    [3,"Cuando dice «voy a comparar con otros».","Buena idea comparar, {n}. Te sugiero fijarte en 3 cosas: qué incluye, quién lo hace y qué pasa si algo no funciona. Si quieres, te cuento cómo lo hacemos nosotros en esas 3.","Te pide que le cuentes, o se va a comparar. Si vuelve, ya confía más."],
    [3,"Cuando dice «ahora no tengo el dinero».","Gracias por decírmelo con claridad, {n}. ¿Para qué fecha crees que podrías hacerlo? Así te escribo ese día y retomamos.","Te da una fecha. Anótala en tu calendario y escribe ese día."],
    [3,"Cuando dice «otra persona me lo hace más barato».","Puede ser, {n}. Lo que cambia con nosotros es [tu diferencia: lo que incluye, garantía o soporte]. Si el precio es lo único que te frena, dime tu presupuesto y veo si hay una opción más ligera.","Da un presupuesto o desaparece. Ambas respuestas te ahorran tiempo."],
    [3,"Cuando pregunta «¿me haces descuento?».","Gracias por preguntar, {n}. El precio de {serv} es {precio} y no lo bajo, pero puedo ofrecerte [pago en 2 cuotas o una versión más básica]. ¿Cuál te acomoda?","Elige una opción. Pasa al enlace de pago."],

    [4,"Apenas dice «sí, quiero» o «¿cómo pago?».","Perfecto, {n}. Aquí está el enlace para reservar {serv} ({precio}): {link}\nCuando pagues, avísame por aquí y te confirmo el siguiente paso.","«Listo, pagué» o una duda sobre el pago."],
    [4,"2 horas después de enviar el enlace, si no hay pago.","Hola {n}, ¿pudiste abrir el enlace? Si algo no cargó o tienes dudas con el pago, dime y lo resolvemos ahora.","Paga, o te dice qué lo frenó."],
    [4,"Al día siguiente, si sigue sin pagar.","Hola {n}, te dejo de nuevo el enlace por si se te pasó: {link} [Agrega «tu lugar sigue reservado hasta hoy» solo si es verdad]","Paga o pide más tiempo."],
    [4,"Cuando dice que no puede pagar con tarjeta o su banco la rechaza.","No hay problema, {n}. También puedes pagar por [Yape, transferencia u otro medio]. Te paso los datos y me envías la captura cuando lo hagas.","Elige otro medio y envía su captura."],
    [4,"Cuando reporta un error al pagar.","Gracias por avisarme, {n}. Envíame una captura de lo que ves y lo reviso de inmediato. Si prefieres, lo hacemos por otro medio.","Envía la captura. Resuelve en el momento."],
    [4,"El día que vence tu cupo o promoción. Solo si el vencimiento es real.","Hola {n}, hoy cierro [cupos o promoción]. Si todavía quieres entrar, este es el enlace: {link}. Si ya no, no hay problema, dímelo y libero tu lugar.","Paga o te libera el lugar. En ambos casos cierras el pendiente."],

    [5,"Apenas recibes el pago.","¡Recibido, {n}! 🎉 Gracias por confiar en mí. En unos minutos te envío los pasos para empezar.","Te agradece o confirma que está lista."],
    [5,"Dentro de la primera hora después del pago.","{n}, este es tu primer paso: [paso]. Solo toma [X minutos]. Cuando lo termines, respóndeme «listo» y avanzamos.","Responde «listo». Ya empezó."],
    [5,"Cuando necesitas datos para empezar.","Para empezar necesito 3 datos: tu nombre completo, tu correo y [dato]. Respóndeme en un solo mensaje y quedo listo.","Envía todo en un solo mensaje."],
    [5,"48 horas después de que empezó.","Hola {n}, ¿cómo vas con {serv}? Si te trabaste en algo, cuéntame y lo resolvemos hoy.","Te cuenta cómo va o dónde se trabó."],
    [5,"7 días después, cuando ya vio un avance.","{n}, me alegra que vayas avanzando. ¿Me regalas 2 líneas contando cómo te fue hasta ahora? Con tu permiso las comparto como testimonio.","Envía su testimonio o dice que prefiere no hacerlo."],
    [5,"Cuando termina o te dice que está contenta con el resultado.","Gracias por confiar en mí, {n}. Si conoces a alguien que esté en el punto en el que estabas tú, ¿me lo presentas? Con gusto lo atiendo igual que a ti.","Te presenta a alguien o te agradece."]
  ].map((m,i)=>({i:i+1,e:m[0],c:m[1],t:m[2],r:m[3]}));

  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const vals={n:"",yo:"",serv:"",precio:"",link:""};
  const lbl={n:"nombre",yo:"tu nombre",serv:"tu servicio",precio:"tu precio",link:"tu enlace"};
  let etapa=0,query="",copiados=0;

  function leer(){document.querySelectorAll("[data-v]").forEach(i=>{vals[i.dataset.v]=i.value.trim()})}
  /* texto plano, para copiar */
  const plano=t=>t.replace(/\{(n|yo|serv|precio|link)\}/g,(_,k)=>vals[k]||"["+lbl[k]+"]");
  /* HTML, con lo pendiente resaltado */
  const html=t=>esc(plano(t)).replace(/\[([^\]]+)\]/g,"<mark>[$1]</mark>");

  function chips(){
    const c=n=>n===0?M.length:M.filter(m=>m.e===n).length;
    $("chips").innerHTML=[{id:0,t:"Todos",s:"Los 30 mensajes"}].concat(ETAPAS).map(e=>
      `<button type="button" class="chip" data-e="${e.id}" aria-pressed="${etapa===e.id}">${e.t} · ${c(e.id)}<small>${e.s}</small></button>`).join("");
  }
  function lista(){
    const q=query.toLowerCase();
    const f=M.filter(m=>(!etapa||m.e===etapa)&&(!q||(m.t+" "+m.c+" "+m.r).toLowerCase().includes(q)));
    $("count").textContent=f.length+(f.length===1?" mensaje":" mensajes");
    $("list").innerHTML=f.length?f.map(m=>{
      const et=ETAPAS[m.e-1];
      return `<article class="card msg" id="m${m.i}"><div class="mtop"><span class="tag">${m.i}. ${et.t}</span></div>
        <p class="when"><b>Cuándo:</b> ${esc(m.c)}</p>
        <div class="bubble">${html(m.t)}</div>
        <p class="expect"><b>Respuesta esperada:</b> ${esc(m.r)}</p>
        <button type="button" class="btn" data-copy="${m.i}">Copiar mensaje</button></article>`}).join("")
      :'<p class="empty">No hay mensajes con esa búsqueda. Prueba otra palabra o toca «Todos».</p>';
  }

  $("chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;etapa=+b.dataset.e;chips();lista()});
  $("q").addEventListener("input",e=>{query=e.target.value;lista()});
  $("fields").addEventListener("input",()=>{leer();lista()});
  $("fields").addEventListener("submit",e=>e.preventDefault());

  function copiar(txt){
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(txt);
    return Promise.reject();
  }
  $("list").addEventListener("click",e=>{
    const b=e.target.closest("[data-copy]");if(!b)return;
    const m=M[+b.dataset.copy-1];
    const t=$("toast");t.style.color="";
    copiar(plano(m.t)).then(()=>{
      b.textContent="Copiado ✓";b.classList.add("copied");
      setTimeout(()=>{b.textContent="Copiar mensaje";b.classList.remove("copied")},2000);
      t.textContent="Copiado. Pégalo en WhatsApp"+(/\[[^\]]+\]/.test(plano(m.t))?" y completa lo que está entre corchetes.":".");
      copiados++;
      if([1,3,8].includes(copiados))CC.lead.send("uso",RECURSO,{copiados,detalle:"etapa "+m.e+" msg "+m.i});
    },()=>{t.textContent="No se pudo copiar. Mantén presionado el texto para copiarlo.";t.style.color="var(--no)"});
  });

  /* WhatsApp directo (escalo) */
  function waLink(){
    const msg=`Hola Carlos, usé la base de 30 mensajes de WhatsApp. Quiero saber cuál usar según cada caso y cómo conectarlos a mi automatización.`;
    return "https://wa.me/"+((window.CC&&CC.whatsapp)||"51921926452")+"?text="+encodeURIComponent(msg);
  }
  const d=$("direct");
  ["focus","mouseover","touchstart"].forEach(ev=>d.addEventListener(ev,()=>{d.href=waLink()},{passive:true}));
  d.addEventListener("click",()=>{d.href=waLink();CC.lead.send("escalo",RECURSO,{copiados})});

  /* lead */
  $("leadForm").addEventListener("submit",async e=>{
    e.preventDefault();
    if($("web").value)return;
    const num=CC.lead.normalizar($("wa").value);
    if(!num){$("waErr").textContent="Escribe tu WhatsApp con código de país, por ejemplo +51 999 999 999.";$("wa").focus();return}
    $("waErr").textContent="";$("leadBtn").disabled=true;$("leadBtn").textContent="Enviando...";
    await CC.lead.send("lead",RECURSO,{whatsapp:num,copiados});
    $("leadForm").hidden=true;$("leadDone").hidden=false;
  });

  leer();chips();lista();
})();
