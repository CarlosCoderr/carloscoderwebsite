/* LEAD · captura compartida por los lead magnets. Envía eventos a /api/lead (hoja + webhook).
   Uso: CC.lead.send("uso","mensajes-whatsapp",{copiados:3}) · CC.lead.normalizar("999 111 222")
   Nunca rompe la página si el envío falla. Se carga después de core.js. */
(()=>{
  const CC=window.CC=window.CC||{};
  const ENDPOINT="/api/lead";
  const rnd=()=>String(Date.now())+Math.random().toString(36).slice(2);
  const sid=(()=>{try{let v=sessionStorage.getItem("cc_sid");if(!v){v=crypto.randomUUID?crypto.randomUUID():rnd();sessionStorage.setItem("cc_sid",v)}return v}catch(e){return rnd()}})();
  const q=new URLSearchParams(location.search);
  const origen={utm_source:q.get("utm_source")||"",utm_medium:q.get("utm_medium")||"",utm_campaign:q.get("utm_campaign")||"",referrer:document.referrer||""};

  function send(evento,recurso,extra){
    const body=Object.assign({evento,recurso,session_id:sid,pagina:location.pathname,dispositivo:innerWidth<700?"movil":"escritorio"},origen,extra||{});
    try{return fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),keepalive:true}).then(r=>r.ok).catch(()=>false)}
    catch(e){return Promise.resolve(false)}
  }
  /* devuelve "+51999111222" o "" si no parece un número */
  function normalizar(v){
    let d=String(v).replace(/[^\d+]/g,"");
    if(d[0]!=="+"){d=d.replace(/\+/g,"");if(/^9\d{8}$/.test(d))d="51"+d}
    const n=d.replace(/\D/g,"");
    return n.length>=8&&n.length<=15?"+"+n:"";
  }
  CC.lead={sid,send,normalizar};
})();
