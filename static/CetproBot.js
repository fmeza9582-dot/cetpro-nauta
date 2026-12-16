(function(){
  var programa = "General";
  var curiosidades = ["Tenemos más de 500 egresados.","Tenemos 18 años de trayectoria.","La formación es 70% práctica.","Puedes ingresar desde los 14 años.","Tu título es oficial MINEDU."];
  var chatAbierto = false;
  var enviando = false;

  // --- FIX 1: Rutas correctas, sin 404 ---
  var RUTAS = {
    verificar: "/consultar-estado",
    inscripcion: "/inscripcion",
    matricula: "/matricula",
    becas: "/becas",
    cursos: "/cursos",
    contacto: "/contacto",
    whatsapp: "https://wa.me/51931077268"
  };

  var css = document.createElement("style");
  css.textContent = `
  #cetprobot-nauta{position:fixed!important;bottom:88px!important;right:14px!important;z-index:9999!important;font-family:Inter,system-ui,sans-serif}
  .cbn-wrap{position:relative;width:240px;display:flex;flex-direction:column;align-items:flex-end}
  .cbn-fab{width:120px;height:160px;border:0;background:transparent;cursor:pointer;position:relative;padding:0;outline:none;overflow:visible;transition:transform .2s}
  .cbn-fab:hover{transform:scale(1.05)}
  .cbn-fab:active{transform:scale(.97)}
  .cbn-robot{width:120px;height:160px;transition:transform .45s,opacity .4s;transform-origin:bottom center;filter:drop-shadow(0 10px 16px rgba(10,42,94,.30))}
  .cbn-wrap.chat-abierto .cbn-fab{width:72px;height:72px;overflow:hidden;border-radius:50%;background:#fff;border:2px solid #fff;box-shadow:0 8px 20px rgba(0,0,0,.25)}
  .cbn-wrap.chat-abierto .cbn-robot{width:72px;height:72px;animation:none;filter:none}
  .cbn-wrap.chat-abierto .cbn-accesorio{display:none}
  .cbn-robot:not(.durmiendo){animation:flotar 3s ease-in-out infinite}
  @keyframes flotar{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-6px) rotate(1deg)}}
  .cbn-robot.durmiendo{transform:scale(.96);animation:none;opacity:.95}
  .cbn-ojo{transition:transform .4s}
  .cbn-brazo-der{transition:transform 0.5s ease;transform-origin:90px 102px}
  .cbn-robot.saludando .cbn-brazo-der{animation:saludaYBaja 2.5s ease-in-out forwards;transform-origin:90px 102px}
  @keyframes saludaYBaja{0%{transform:rotate(0deg)}15%{transform:rotate(-130deg)}35%{transform:rotate(-110deg)}55%{transform:rotate(-130deg)}75%{transform:rotate(-110deg)}90%{transform:rotate(-130deg)}100%{transform:rotate(0deg)}}
  .cbn-zzz{position:absolute;top:0;left:60%;font-size:14px;font-weight:900;color:#60A5FA;display:none;z-index:6}
  .cbn-wrap.durmiendo .cbn-zzz{display:block;animation:subeZzz 2s infinite}
  @keyframes subeZzz{0%{transform:translateY(6px);opacity:0}50%{opacity:1}100%{transform:translateY(-8px);opacity:0}}
  .cbn-letrero-wrap{display:none;position:absolute;bottom:125px;right:0;align-items:flex-start;gap:0;z-index:10}
  .cbn-wrap.con-letrero .cbn-letrero-wrap{display:flex;animation:flotaLetrero 1.6s ease-in-out infinite}
  @keyframes flotaLetrero{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-4px) rotate(1deg)}}
  .cbn-letrero{background:#fff;border:2px solid #0A2A5E;border-radius:14px;padding:10px 12px;min-width:180px;max-width:235px;font-size:12.5px;font-weight:600;color:#0A2A5E;box-shadow:0 10px 24px rgba(0,0,0,.18)}
  .cbn-letrero small{display:block;font-size:9px;letter-spacing:1px;color:#0A4DA3;font-weight:800;margin-bottom:3px}
  .cbn-palito{width:3px;height:28px;background:#1F2937;margin-left:10px;margin-top:2px}
  .cbn-accesorio{position:absolute;top:-22px;left:50%;transform:translateX(-50%);font-size:11px;font-weight:700;color:#0A2A5E;background:#fff;border:1px solid #BFDBFE;border-radius:999px;padding:3px 8px;white-space:nowrap;z-index:6;box-shadow:0 4px 10px rgba(0,0,0,.12)}
  /* MEJORA APARIENCIA: chat más grande, más moderno, como ChatGPT / Meta AI */
  .cbn-box{display:none;width:390px;max-width:calc(100vw - 28px);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.28);margin-bottom:8px;border:1px solid #E5E7EB}
  .cbn-box.abierto{display:block;animation:cbnSube .25s ease}
  @keyframes cbnSube{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
  .cbn-head{background:linear-gradient(135deg,#0A2A5E,#0A4DA3);color:#fff;padding:14px 16px;display:flex;gap:12px;align-items:center}
  .cbn-head-avatar{width:46px;height:46px;min-width:46px;background:#fff;border:2px solid #fff;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .cbn-head b{font-size:15px}
  .cbn-head small{font-size:11px;color:#BFDBFE}
  .cbn-msgs{height:360px;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#F8FAFC;scroll-behavior:smooth}
  .cbn-m{max-width:88%;padding:11px 13px;border-radius:16px;font-size:13.8px;line-height:1.5;white-space:pre-line;animation:cbnSube .2s ease}
  .cbn-bot{align-self:flex-start;background:#fff;color:#1E293B;border:1px solid #E5E7EB;border-bottom-left-radius:5px;box-shadow:0 2px 8px rgba(0,0,0,.05)}
  .cbn-user{align-self:flex-end;background:linear-gradient(135deg,#0A2A5E,#0A4DA3);color:#fff;border-bottom-right-radius:5px}
  .cbn-typing{align-self:flex-start;background:#fff;border:1px solid #E5E7EB;padding:10px 13px;border-radius:16px;display:none;gap:4px;align-items:center}
  .cbn-typing.active{display:inline-flex}
  .cbn-typing span{width:6px;height:6px;background:#2563EB;border-radius:50%;display:inline-block;animation:puntitos 1.1s infinite}
  .cbn-typing span:nth-child(2){animation-delay:.2s}
  .cbn-typing span:nth-child(3){animation-delay:.4s}
  @keyframes puntitos{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-4px);opacity:1}}
  .cbn-sug{display:flex;gap:6px;padding:9px 12px;flex-wrap:wrap;background:#F8FAFC;border-top:1px solid #E5E7EB}
  .cbn-sug button{background:#fff;border:1px solid #BFDBFE;color:#0A4DA3;border-radius:999px;padding:6px 11px;font-size:11.5px;font-weight:600;cursor:pointer;transition:.15s}
  .cbn-sug button:hover{background:#0A2A5E;color:#fff;border-color:#0A2A5E}
  .cbn-form{display:flex;gap:8px;padding:11px;background:#fff;border-top:1px solid #E5E7EB}
  .cbn-form input{flex:1;padding:11px 13px;border:1.5px solid #CBD5E1;border-radius:12px;font-size:13.5px;outline:none;transition:.15s}
  .cbn-form input:focus{border-color:#0A2A5E;box-shadow:0 0 0 3px rgba(10,42,94,.12)}
  .cbn-form button{background:linear-gradient(135deg,#0A2A5E,#0A4DA3);color:#fff;border:0;border-radius:12px;padding:0 18px;font-weight:700;cursor:pointer;transition:.15s}
  .cbn-form button:hover{transform:scale(1.03)}
  .cbn-form button:disabled{opacity:.5;cursor:not-allowed;transform:none}
  .cbn-acciones{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}
  .cbn-acciones button{background:#0A2A5E;color:#fff;border:0;border-radius:999px;padding:8px 13px;font-size:12px;font-weight:700;cursor:pointer;transition:.15s}
  .cbn-acciones button:hover{background:#0A4DA3;transform:translateY(-1px)}
  .cbn-acciones button.sec{background:#fff;color:#0A2A5E;border:1.5px solid #0A2A5E}
  .cbn-guia-resaltado{outline:3px solid #0A2A5E!important;outline-offset:4px!important;box-shadow:0 0 0 6px rgba(10,42,94,.15),0 0 20px rgba(10,42,94,.35)!important;border-radius:12px!important}
  .cbn-etiqueta-guia{position:absolute;background:#0A2A5E;color:#fff;padding:8px 14px;border-radius:8px;font-weight:700;font-size:13px;z-index:10000;box-shadow:0 4px 14px rgba(0,0,0,.3);font-family:Inter,sans-serif}
  @media(max-width:480px){ .cbn-box{width:calc(100vw - 28px)} .cbn-msgs{height:52vh} #cetprobot-nauta{bottom:76px!important} }
  `;
  document.head.appendChild(css);

  function caraSVG(emocion){
    var caras = {
      feliz: '<circle cx="40" cy="45" r="8" fill="#67E8F9"/><circle cx="72" cy="45" r="8" fill="#67E8F9"/><path d="M48 58 Q56 66 64 58" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/>',
      sorprendido: '<circle cx="40" cy="45" r="10" fill="#67E8F9"/><circle cx="72" cy="45" r="10" fill="#67E8F9"/><circle cx="56" cy="60" r="5" fill="#67E8F9"/>',
      felizCerrado: '<path d="M32 45 Q40 36 48 45" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/><path d="M64 45 Q72 36 80 45" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/><path d="M48 58 Q56 66 64 58" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/>',
      guino: '<circle cx="40" cy="45" r="8" fill="#67E8F9"/><path d="M64 45 Q72 36 80 45" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/><path d="M48 58 Q56 66 64 58" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/>',
      triste: '<path d="M32 42 Q40 48 48 42" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/><path d="M64 42 Q72 48 80 42" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/><path d="M48 62 Q56 56 64 62" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/>',
      enamorado: '<path d="M32 44 Q36 36 42 42 Q48 48 40 54 Q32 48 32 44" fill="#F472B6"/><path d="M70 44 Q74 36 80 42 Q86 48 78 54 Q70 48 70 44" fill="#F472B6"/><path d="M48 58 Q56 66 64 58" fill="none" stroke="#F472B6" stroke-width="3" stroke-linecap="round"/>',
      confundido: '<text x="56" y="58" font-size="30" fill="#FACC15" text-anchor="middle" font-weight="900">?</text>',
      hablando: '<circle cx="40" cy="45" r="8" fill="#67E8F9"/><circle cx="72" cy="45" r="8" fill="#67E8F9"/><path d="M46 58 Q56 68 66 58 Q56 62 46 58" fill="#67E8F9"/>',
      pensando: '<circle cx="38" cy="48" r="4" fill="#4ADE80"/><circle cx="56" cy="48" r="4" fill="#4ADE80"/><circle cx="74" cy="48" r="4" fill="#4ADE80"/>',
      alerta: '<text x="56" y="58" font-size="28" fill="#EF4444" text-anchor="middle" font-weight="900">!</text>',
      dormido: '<path d="M32 45 Q40 52 48 45" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/><path d="M64 45 Q72 52 80 45" fill="none" stroke="#67E8F9" stroke-width="3" stroke-linecap="round"/><path d="M52 60 Q56 63 60 60" fill="none" stroke="#67E8F9" stroke-width="2"/>'
    };
    return caras[emocion] || caras.feliz;
  }
  function cabezaSVG(emocion){
    return '<svg viewBox="0 0 120 95" width="72" height="72" xmlns="http://www.w3.org/2000/svg">'
      + '<rect x="12" y="12" width="96" height="70" rx="30" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5"/>'
      + '<rect x="20" y="20" width="80" height="50" rx="18" fill="#0F172A"/>'
      + '<g class="cbn-ojo">' + caraSVG(emocion) + '</g>'
      + '<ellipse cx="14" cy="52" rx="6" ry="12" fill="#93C5FD"/>'
      + '<ellipse cx="106" cy="52" rx="6" ry="12" fill="#93C5FD"/>'
      + '</svg>';
  }
  function robotSVG(emocion){
    return '<svg viewBox="0 0 120 150" width="120" height="150" xmlns="http://www.w3.org/2000/svg">'
      + '<ellipse cx="60" cy="142" rx="26" ry="5" fill="#0A2A5E" opacity="0.12"/>'
      + '<g><ellipse cx="30" cy="102" rx="10" ry="12" fill="#93C5FD"/><path d="M28 106 Q24 116 28 124 Q30 130 36 128 Q40 124 38 114 Q36 106 28 106" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.2"/></g>'
      + '<g class="cbn-brazo-der"><ellipse cx="90" cy="102" rx="10" ry="12" fill="#93C5FD"/><path d="M88 106 Q92 118 88 128 Q86 136 80 134 Q74 130 78 116 Q80 106 88 106" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.2"/></g>'
      + '<path d="M36 94 Q60 86 84 94 Q88 124 60 140 Q32 124 36 94" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5"/>'
      + '<path d="M36 94 Q60 86 84 94 Q84 108 78 108 Q78 118 68 124 Q60 128 52 124 Q42 118 42 108 Q42 108 36 94" fill="#93C5FD" opacity="0.9"/>'
      + '<circle cx="60" cy="108" r="7" fill="#BFDBFE" stroke="#93C5FD" stroke-width="1.5"/><circle cx="60" cy="108" r="4" fill="#EFF6FF"/>'
      + '<rect x="12" y="12" width="96" height="70" rx="30" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5"/>'
      + '<rect x="20" y="20" width="80" height="50" rx="18" fill="#0F172A"/>'
      + '<g class="cbn-ojo">' + caraSVG(emocion) + '</g>'
      + '<ellipse cx="14" cy="52" rx="6" ry="12" fill="#93C5FD"/><ellipse cx="106" cy="52" rx="6" ry="12" fill="#93C5FD"/>'
      + '</svg>';
  }
  function miniRobotSVG(){ return '<svg viewBox="0 0 120 150" width="30" height="38"><rect x="12" y="12" width="96" height="70" rx="30" fill="#F1F5F9"/><rect x="20" y="20" width="80" height="50" rx="18" fill="#0F172A"/><circle cx="40" cy="45" r="8" fill="#67E8F9"/><circle cx="72" cy="45" r="8" fill="#67E8F9"/><path d="M48 58 Q56 66 64 58" fill="none" stroke="#67E8F9" stroke-width="3"/></svg>'; }
  function avatarSVG(emocion){ if(chatAbierto) return cabezaSVG(emocion); return robotSVG(emocion); }

  // FIX: llevarA con rutas reales, mapa real, no video de Facebook
  function llevarA(selector, mensaje, destinoDirecto){
    if(destinoDirecto){ window.location.href = destinoDirecto; return; }
    if(!selector) return;
    if(selector.indexOf('wa.me') !== -1){ window.open(RUTAS.whatsapp,'_blank'); return; }
    var el = null;
    // Mapa: buscar solo el mapa de contacto, no cualquier iframe
    if(selector === 'mapa'){
      el = document.querySelector('#seccion-ubicanos, iframe[src*="google.com/maps"]');
    } else {
      el = document.querySelector(selector);
    }
    if(!el){
      if(selector.indexOf('inscripcion') !== -1){ window.location.href = RUTAS.inscripcion; return; }
      if(selector.indexOf('consultar') !== -1 || selector.indexOf('verificar') !== -1){ window.location.href = RUTAS.verificar; return; }
      if(selector.indexOf('matricula') !== -1){ window.location.href = RUTAS.matricula; return; }
      if(selector.indexOf('becas') !== -1){ window.location.href = RUTAS.becas; return; }
      return;
    }
    el.scrollIntoView({behavior:'smooth', block:'center'});
    el.classList.add('cbn-guia-resaltado');
    var etiqueta = document.createElement('div');
    etiqueta.className = 'cbn-etiqueta-guia';
    etiqueta.innerText = mensaje || 'Haga clic aquí';
    document.body.appendChild(etiqueta);
    var rect = el.getBoundingClientRect();
    etiqueta.style.top = (window.scrollY + rect.top - 42) + 'px';
    etiqueta.style.left = Math.max(10, (rect.left + rect.width/2 - 70)) + 'px';
    setTimeout(function(){ el.classList.remove('cbn-guia-resaltado'); etiqueta.remove(); }, 5000);
  }
  window.cetproLlevarA = llevarA;

  function saludoPorHora(){
    var h = new Date().getHours();
    if(h < 12) return 'Buenos días, soy Cetprobot.';
    if(h < 19) return 'Buenas tardes, soy Cetprobot.';
    return 'Buenas noches, soy Cetprobot.';
  }

  var host = document.getElementById("cetprobot-nauta");
  if(!host) return;
  // FIX: evitar doble bot si el script se carga 2 veces
  if(host.dataset.iniciado === "1") return;
  host.dataset.iniciado = "1";

  host.innerHTML = ''
    + '<div class="cbn-wrap" id="cbn-wrap">'
    + '<div class="cbn-accesorio" id="cbn-accesorio">En línea • IA</div>'
    + '<div class="cbn-letrero-wrap" id="cbn-letrero-wrap"><div class="cbn-letrero" id="cbn-letrero"><small>CETPRO NAUTA - DATO CURIOSO</small><span id="cbn-letrero-texto">Tenemos más de 500 egresados.</span></div><div class="cbn-palito"></div></div>'
    + '<div class="cbn-zzz">Z z z</div>'
    + '<div class="cbn-box" id="cbn-box">'
    + '<div class="cbn-head"><div class="cbn-head-avatar">' + miniRobotSVG() + '</div><div style="flex:1"><b>Cetprobot Nauta ✨ IA</b><br><small id="cbn-sub">En línea • Responde al instante</small></div><span id="cbn-cerrar" style="cursor:pointer;font-size:20px">✕</span></div>'
    + '<div class="cbn-msgs" id="cbn-msgs"><div class="cbn-m cbn-bot">'+ saludoPorHora() +' ¿Cómo puedo ayudarte hoy?</div><div class="cbn-typing" id="cbn-typing"><span></span><span></span><span></span></div></div>'
    + '<div class="cbn-sug"><button type="button" data-q="Dime un dato curioso">✨ Dato curioso</button><button type="button" data-q="Qué necesito para matricularme">Matrícula</button><button type="button" data-q="Qué programas tienen">Programas</button><button type="button" data-q="Cómo verifico mi matrícula">Verificar</button><button type="button" data-q="Qué becas hay">Becas</button></div>'
    + '<form class="cbn-form" id="cbn-form"><input id="cbn-input" placeholder="Pregúntame lo que quieras..." autocomplete="off" maxlength="500"><button type="submit" id="cbn-enviar">Enviar ➤</button></form>'
    + '</div>'
    + '<button type="button" class="cbn-fab" id="cbn-fab" aria-label="Abrir Cetprobot"><div class="cbn-robot" id="cbn-robot">'+ robotSVG('feliz') +'</div></button>'
    + '</div>';

  var box = document.getElementById("cbn-box");
  var fab = document.getElementById("cbn-fab");
  var wrap = document.getElementById("cbn-wrap");
  var letreroTexto = document.getElementById("cbn-letrero-texto");
  var accesorio = document.getElementById("cbn-accesorio");
  var msgs = document.getElementById("cbn-msgs");
  var typing = document.getElementById("cbn-typing");
  var input = document.getElementById("cbn-input");
  var btnEnviar = document.getElementById("cbn-enviar");
  var sub = document.getElementById("cbn-sub");
  var ultimoMov = Date.now(), letreroTimer = null, durmiendo = false, emocionTimer = null;

  function ponerEmocion(emocion, acc, tiempo){
    var r = document.getElementById("cbn-robot");
    var estabaSaludando = r ? r.classList.contains("saludando") : false;
    if(r) r.innerHTML = avatarSVG(emocion);
    if(estabaSaludando && r) r.classList.add("saludando");
    if(acc !== undefined) accesorio.textContent = acc;
    clearTimeout(emocionTimer);
    if(tiempo !== 0){
      emocionTimer = setTimeout(function(){
        var r2=document.getElementById("cbn-robot");
        if(r2){ var s=r2.classList.contains("saludando"); r2.innerHTML = avatarSVG('feliz'); if(s) r2.classList.add("saludando"); }
        accesorio.textContent = "En línea • IA";
      }, tiempo || 2500);
    }
  }
  function mostrarLetrero(t, duracion){
    clearTimeout(letreroTimer);
    letreroTexto.textContent = t;
    wrap.classList.add("con-letrero");
    ponerEmocion('sorprendido', 'Dato curioso', 0);
    letreroTimer = setTimeout(function(){
      wrap.classList.remove("con-letrero");
      ponerEmocion('feliz','En línea • IA',0);
    }, duracion || 8000);
  }
  function guardarLetrero(){ clearTimeout(letreroTimer); wrap.classList.remove("con-letrero"); }
  setInterval(function(){ if(Date.now() - ultimoMov > 30000 && !durmiendo && !box.classList.contains("abierto")){ durmiendo = true; var b=document.getElementById("cbn-robot"); if(b) b.classList.add("durmiendo"); wrap.classList.add("durmiendo"); ponerEmocion('dormido','En reposo',0); } }, 2000);

  // FIX VELOCIDAD: mousemove con freno, no 100 veces por segundo
  var ultimoOjo = 0;
  document.addEventListener("mousemove", function(e){
    ultimoMov = Date.now();
    var ahora = Date.now();
    if(ahora - ultimoOjo < 80) return;
    ultimoOjo = ahora;
    if(durmiendo){ durmiendo = false; var b2=document.getElementById("cbn-robot"); if(b2) b2.classList.remove("durmiendo"); wrap.classList.remove("durmiendo"); ponerEmocion('felizCerrado','Hola',2500); return; }
    if(chatAbierto) return;
    var robotEl = document.getElementById("cbn-robot"); if(!robotEl) return;
    var ojos = robotEl.querySelector(".cbn-ojo"); if(!ojos) return;
    var rect = robotEl.getBoundingClientRect();
    var cx = rect.left + rect.width / 2; var cy = rect.top + rect.height / 2;
    var dx = e.clientX - cx; var dy = e.clientY - cy; var dist = Math.sqrt(dx*dx + dy*dy) || 1;
    var mx = Math.max(-3, Math.min(3, dx / dist * 3)); var my = Math.max(-2, Math.min(2, dy / dist * 2));
    ojos.setAttribute("transform", "translate("+mx+","+my+")");
  });
  function hacerSaludo(){
    if(chatAbierto) return;
    var r = document.getElementById("cbn-robot"); if(!r) return;
    r.classList.remove("saludando"); void r.offsetWidth; r.classList.add("saludando");
    ponerEmocion('felizCerrado','Hola',2500);
    setTimeout(function(){ var r2=document.getElementById("cbn-robot"); if(r2) r2.classList.remove("saludando"); }, 2600);
  }
  fab.addEventListener("click", function(){
    ultimoMov=Date.now();
    if(durmiendo){ durmiendo=false; var b0=document.getElementById("cbn-robot"); if(b0) b0.classList.remove("durmiendo"); wrap.classList.remove("durmiendo"); }
    var abierto = box.classList.toggle("abierto");
    chatAbierto = abierto;
    wrap.classList.toggle("chat-abierto", abierto);
    if(abierto){ guardarLetrero(); ponerEmocion('guino','Chat abierto',2500); setTimeout(function(){ input.focus(); }, 300); }
    else { ponerEmocion('feliz','',0); hacerSaludo(); }
  });
  document.getElementById("cbn-cerrar").addEventListener("click", function(){
    box.classList.remove("abierto"); chatAbierto = false; wrap.classList.remove("chat-abierto");
    ponerEmocion('feliz','',0); hacerSaludo();
  });
  sub.textContent="En línea • Responde al instante";

  function addUser(t){ var d=document.createElement("div"); d.className="cbn-m cbn-user"; d.textContent=t; msgs.insertBefore(d,typing); msgs.scrollTop=msgs.scrollHeight; }

  // MEJORA IA: efecto máquina de escribir, letra por letra, como ChatGPT
  function addBotEscritura(texto, acciones){
    var d=document.createElement("div"); d.className="cbn-m cbn-bot"; d.textContent=""; msgs.insertBefore(d,typing); msgs.scrollTop=msgs.scrollHeight;
    var i=0;
    var paso = Math.max(1, Math.floor(texto.length / 90));
    var timer = setInterval(function(){
      i += paso;
      if(i >= texto.length){ clearInterval(timer); d.textContent = texto; if(acciones) mostrarAcciones(d, acciones); msgs.scrollTop=msgs.scrollHeight; }
      else { d.textContent = texto.slice(0, i) + "▍"; msgs.scrollTop=msgs.scrollHeight; }
    }, 12);
  }
  function mostrarAcciones(contenedor, acciones){
    if(!acciones || !acciones.length) return;
    var acc = document.createElement("div"); acc.className = "cbn-acciones";
    acciones.slice(0,3).forEach(function(a){
      var b=document.createElement("button"); b.type="button"; b.textContent = a.texto || "Ver más";
      // FIX: usar destino real del API, no adivinar
      b.addEventListener("click", function(){
        if(a.destino && a.destino.indexOf("wa.me") !== -1){ window.open(a.destino,'_blank'); return; }
        if(a.destino && a.destino.indexOf("http") === 0){ window.open(a.destino,'_blank'); return; }
        if(a.id === "verificar" || (a.destino && a.destino.indexOf("consultar")!==-1)){ window.location.href = RUTAS.verificar; return; }
        if(a.id === "ubicacion" || (a.destino && a.destino.indexOf("contacto")!==-1 && a.id==="ubicacion")){ llevarA('mapa','Ubicación del CETPRO'); return; }
        if(a.destino){ window.location.href = a.destino; return; }
      });
      acc.appendChild(b);
    });
    contenedor.appendChild(acc);
  }
  function addBotSimple(t){
    var d=document.createElement("div"); d.className="cbn-m cbn-bot"; d.textContent=t; msgs.insertBefore(d,typing); msgs.scrollTop=msgs.scrollHeight;
  }
  function mostrarEscribiendo(a){ typing.classList.toggle("active",a); if(a) ponerEmocion('pensando','Escribiendo...',0); msgs.scrollTop=msgs.scrollHeight; }

  async function enviar(texto){
    var t=(texto||"").trim(); if(!t || enviando) return;
    // FIX: no dejar mandar DNI por accidente
    if(/\b\d{8}\b/.test(t)){ addUser("••••••••"); addBotSimple("No escribas tu DNI aquí en el chat. Entra tú mismo a /consultar-estado, pon tu DNI ahí y te mostrará tu ficha. Es personal y gratuito."); mostrarAcciones(msgs.lastChild, [{texto:"Consultar Estado", destino:RUTAS.verificar, id:"verificar"}]); return; }
    enviando = true; btnEnviar.disabled = true;
    ultimoMov=Date.now(); addUser(t);
    var low = t.toLowerCase();
    if(low.indexOf("curioso")!==-1 || low.indexOf("dato")!==-1 || low.indexOf("sabías")!==-1 || low.indexOf("sabias")!==-1){ var c=curiosidades[Math.floor(Math.random()*curiosidades.length)]; addBotEscritura(c); mostrarLetrero(c); enviando=false; btnEnviar.disabled=false; return; }
    if(low === "hola" || low.indexOf("hola")===0){ addBotEscritura("Hola. Qué bueno verte. ¿Cómo puedo ayudarte hoy?"); hacerSaludo(); enviando=false; btnEnviar.disabled=false; return; }
    if(low.indexOf("gracias")!==-1){ addBotEscritura("Con gusto. Estoy para ayudarte."); ponerEmocion('enamorado','Gracias',3000); enviando=false; btnEnviar.disabled=false; return; }
    mostrarEscribiendo(true);
    // FIX VELOCIDAD: timeout de 12s, no se queda colgado
    var controller = new AbortController();
    var timeoutId = setTimeout(function(){ controller.abort(); }, 12000);
    try{
      // Pequeña pausa para que se vea que piensa, como IA real
      await new Promise(function(res){ setTimeout(res, 450); });
      var r=await fetch("/api/cetprobot",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mensaje:t,programa_actual:programa,personalidad:"Amable"}),signal:controller.signal});
      clearTimeout(timeoutId);
      var data=await r.json(); mostrarEscribiendo(false);
      if(data&&data.respuesta){
        // FIX: ahora SÍ muestra los botones que manda el API
        addBotEscritura(data.respuesta, data.acciones);
        var lowR = data.respuesta.toLowerCase();
        if(lowR.indexOf("no entiendo")!==-1 || lowR.indexOf("no sé")!==-1) ponerEmocion('confundido','Consulta',2500);
        else ponerEmocion('hablando','Respondiendo',2500);
      } else { addBotSimple("Estoy con problemas de conexión, escríbanos al WhatsApp 931 077 268"); ponerEmocion('alerta','Aviso',2500); }
    }catch(e){ clearTimeout(timeoutId); mostrarEscribiendo(false); addBotSimple("Estoy con problemas de conexión, escríbanos al WhatsApp 931 077 268"); ponerEmocion('alerta','Aviso',2500); }
    enviando=false; btnEnviar.disabled=false;
  }
  document.getElementById("cbn-form").addEventListener("submit", function(e){ e.preventDefault(); var v=input.value; input.value=""; enviar(v); });
  document.querySelectorAll(".cbn-sug button").forEach(function(b){ b.addEventListener("click", function(){ enviar(b.dataset.q); }); });

  // FIX: Guía SOLO aquí. Si tu index.html tiene otra guía, borra la de index.html para no duplicar
  var GUIA = [
    {id:"seccion-logros", texto:"Estos son nuestros logros. Tenemos más de 500 egresados en Nauta.", emocion:"sorprendido"},
    {id:"seccion-nosotros", texto:"Nosotros formamos desde el taller, no solo desde la teoría. El 70 por ciento es práctica.", emocion:"hablando"},
    {id:"seccion-juego", texto:"Si no sabes qué estudiar, juega aquí y descubre tu carrera en 1 minuto.", emocion:"guino"},
    {id:"seccion-programas", texto:"Estos son nuestros 8 programas técnicos. Todos con título oficial MINEDU. ¿Cuál te gusta?", emocion:"sorprendido"},
    {id:"noticias", texto:"Estas son nuestras noticias. Mira el inicio de clases 2026.", emocion:"hablando"},
    {id:"galeria", texto:"Estos son nuestros mejores momentos en Nauta. Mira nuestras fotos.", emocion:"feliz"},
    {id:"seccion-testimonios", texto:"Ellos ya egresaron y ahora tienen su propio negocio. Tú puedes ser el siguiente.", emocion:"enamorado"},
    {id:"seccion-ubicanos", texto:"Aquí nos encuentras, en Calle Manuel Pacaya 626, Nauta. Ven a visitarnos.", emocion:"feliz"}
  ];
  var guiaYaMostrada = {}; var guiaUltimoTiempo = 0;
  var guiaObserver = new IntersectionObserver(function(entradas){
    entradas.forEach(function(e){
      if(!e.isIntersecting) return;
      var ahora = Date.now(); if(ahora - guiaUltimoTiempo < 5000) return;
      var item = null; for(var i=0;i<GUIA.length;i++){ if(GUIA[i].id === e.target.id){ item = GUIA[i]; break; } }
      if(!item) return; if(guiaYaMostrada[item.id]) return;
      guiaYaMostrada[item.id] = true; guiaUltimoTiempo = ahora;
      if(!chatAbierto){ mostrarLetrero(item.texto, 8000); ponerEmocion(item.emocion, 'Te explico', 0); }
      else { addBotEscritura(item.texto); ponerEmocion(item.emocion, 'Te explico', 4000); }
    });
  }, {threshold: 0.3});
  GUIA.forEach(function(g){ var el = document.getElementById(g.id); if(el) guiaObserver.observe(el); });

  function guiaPorPagina(){
    var ruta = window.location.pathname.toLowerCase(); var info = null;
    if(ruta === "/" || ruta === "/index" || ruta === "") info = {texto:"Bienvenido al CETPRO Nauta. Aquí formamos profesionales para el futuro.", emocion:"felizCerrado"};
    else if(ruta.indexOf("/cursos") !== -1) info = {texto:"Estás en Programas. Tenemos 8 carreras, todas 70 por ciento práctica y con título oficial MINEDU. ¿Cuál te gusta?", emocion:"sorprendido"};
    else if(ruta.indexOf("/inscripcion") !== -1) info = {texto:"Estás en el Formulario de Inscripción. Llena tus datos aquí y ya estás casi matriculado.", emocion:"guino"};
    else if(ruta.indexOf("/becas") !== -1) info = {texto:"Estás en Becas. Aquí puedes ver si puedes estudiar con apoyo. Pregúntame y te explico.", emocion:"hablando"};
    else if(ruta.indexOf("/matricula") !== -1) info = {texto:"Estás en Matrícula 2026. Aquí te matriculas. Solo necesitas tu DNI y tener 14 años. Mira el proceso paso a paso.", emocion:"hablando"};
    else if(ruta.indexOf("/curso/panaderia") !== -1) info = {texto:"Estás viendo Panadería y Pastelería. Aquí aprendes panes, tortas y postres para tu propio negocio.", emocion:"sorprendido"};
    else if(ruta.indexOf("/curso/peluqueria") !== -1) info = {texto:"Estás viendo Peluquería y Barbería. Aquí practicas cortes y peinados con clientes reales.", emocion:"sorprendido"};
    else if(ruta.indexOf("/curso/plataformas") !== -1) info = {texto:"Estás viendo Plataformas y Servicios de la Tecnología de la Informática. Aquí aprendes computación desde cero, Word, Excel y soporte.", emocion:"sorprendido"};
    else if(ruta.indexOf("/curso/corte") !== -1) info = {texto:"Estás viendo Corte y Ensamblaje. Aquí aprendes a cortar, coser y hacer tu propia ropa.", emocion:"sorprendido"};
    else if(ruta.indexOf("/curso/estampado") !== -1) info = {texto:"Estás viendo Estampado de Prendas de Vestir. Aquí diseñas y estampas polos y uniformes con creatividad.", emocion:"sorprendido"};
    else if(ruta.indexOf("/curso/mantenimiento") !== -1) info = {texto:"Estás viendo Mantenimiento Básico de Casas y Edificios. Aquí aprendes electricidad, gasfitería y reparaciones.", emocion:"sorprendido"};
    else if(ruta.indexOf("/curso/mecanica") !== -1) info = {texto:"Estás viendo Mecánica de Motos y Vehículos Afines. Aquí reparas motos de verdad en el taller.", emocion:"sorprendido"};
    else if(ruta.indexOf("/curso/apoyo") !== -1) info = {texto:"Estás viendo Apoyo Administrativo. Aquí aprendes oficina, documentos y atención al cliente.", emocion:"sorprendido"};
    else if(ruta.indexOf("/contacto") !== -1) info = {texto:"Estás en Contacto. Nos encuentras en Calle Manuel Pacaya 626, Nauta. Escríbenos.", emocion:"feliz"};
    else if(ruta.indexOf("/noticias") !== -1) info = {texto:"Estás en Noticias. Mira nuestras novedades y el inicio de clases 2026.", emocion:"hablando"};
    else if(ruta.indexOf("/galeria") !== -1) info = {texto:"Estás en Galería. Estos son nuestros mejores momentos en Nauta.", emocion:"feliz"};
    else if(ruta.indexOf("/juego") !== -1) info = {texto:"Estás en el juego. Juega y descubre qué carrera es para ti.", emocion:"guino"};
    else if(ruta.indexOf("/nuestro-cetpro") !== -1) info = {texto:"Este es nuestro CETPRO. Un centro donde se aprende haciendo, con talleres equipados y docentes con experiencia.", emocion:"sorprendido"};
    else if(ruta.indexOf("/consultar-estado") !== -1) info = {texto:"Estás en Consultar Estado. Pon tu DNI de 8 dígitos aquí, no en el chat, y verás tu ficha.", emocion:"hablando"};
    if(!info) return;
    setTimeout(function(){
      if(chatAbierto){ addBotEscritura(info.texto); }
      else { mostrarLetrero(info.texto, 8000); ponerEmocion(info.emocion, 'Te explico', 0); }
    }, 1500);
  }
  guiaPorPagina();
  setTimeout(function(){ hacerSaludo(); }, 500);
  setTimeout(function(){ if(window.location.pathname === "/" || window.location.pathname === "") mostrarLetrero(curiosidades[0]); }, 8000);
})();