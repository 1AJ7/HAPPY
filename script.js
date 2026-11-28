"use strict";
/* ============ CONFIGURAÇÃO (edite aqui) ============ */
const CONFIG = {
  // QUIZ: troque perguntas, alternativas e "certa" (posição da resposta certa, começando em 0).
  // Os textos abaixo são apenas EXEMPLOS.
  quiz: [
    {q:"Qual é a comida favorita do KAKA?",o:["Pizza","Churrasco","Lasanha","Hambúrguer"],certa:0},
    {q:"Qual seria o destino de viagem dos sonhos?",o:["Paris","Japão","Nova York","Praia paradisíaca"],certa:3},
    {q:"Qual é a maior mania do KAKA?",o:["Chegar atrasado","Mexer no celular","Contar piadas","Dormir tarde"],certa:2},
    {q:"Qual música não pode faltar?",o:["Música A","Música B","Música C","Música D"],certa:1},
    {q:"Qual é a maior qualidade do KAKA?",o:["Bom humor","Lealdade","Generosidade","Criatividade"],certa:1},
    {q:"O que o KAKA escolheria para um dia perfeito?",o:["Estar com os amigos","Viajar","Jogar","Descansar"],certa:0},
    {q:"Qual presente seria mais esperado?",o:["Uma viagem","Um tênis","Um jogo","Uma surpresa"],certa:3}
  ],
  // Resultado final por pontuação (acertos mínimos, título, texto)
  resultados:[
    {min:6,t:"Você é lendário! 🏆",x:"Quase perfeito! Ninguém te conhece como você mesmo."},
    {min:3,t:"Muito bem! 🎉",x:"Você foi bem, mas ainda restam segredos por aí."},
    {min:0,t:"Aniversariante misterioso 🕵️",x:"Nem o quiz te decifrou. Isso é parte do seu charme!"}
  ],
  // PRESENTES: edite as mensagens
  presentes:[
    "💖 Mensagem carinhosa: escreva aqui algo de coração para o KAKA.",
    "😂 Mensagem divertida: escreva aqui uma piada interna ou provocação carinhosa.",
    "🌟 Surpresa final: escreva aqui o grande presente ou a promessa especial!"
  ],
  // GALERIA: troque os arquivos em /imagens e as legendas
  fotos:[
    {src:"imagens/foto1.jpg",leg:"Somos os melhores"},
    {src:"imagens/foto2.jpg",leg:"Somos os melhores"},
    {src:"imagens/foto3.jpg",leg:"Somos os melhores"}
  ]
};
const MSG_TITULO = "FELIZ ANIVERSÁRIO, KAKA! 🎂❤️";
const MSG_TEXTO = "Hoje é um dia muito especial!\nPreparei algo diferente para você.\nMas não pense que vai ser tão fácil...\nAinda existem algumas surpresas esperando!";

/* ============ UTILIDADES ============ */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let typing = 0;
function show(id){
  $$(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  scrollTo(0,0);
  id === "s-party" ? startParty() : stopParty();
}
function type(el, text, speed = 35){            // animação de digitação
  const my = ++typing; el.textContent = "";
  return new Promise(res => { let i = 0;
    const t = setInterval(() => {
      if (my !== typing){ clearInterval(t); return res(); }
      el.textContent += text[i++];
      if (i >= text.length){ clearInterval(t); res(); }
    }, speed);
  });
}

/* ============ FUNDO: estrelas e corações ============ */
(function(){
  const bg = $("#bg"), ic = ["✦","❤","✧","💖","⭐"];
  for (let i = 0; i < 24; i++){
    const s = document.createElement("span"); s.className = "float";
    s.textContent = ic[i % ic.length];
    s.style.left = Math.random()*100 + "%";
    s.style.fontSize = 12 + Math.random()*22 + "px";
    s.style.animationDuration = 10 + Math.random()*14 + "s";
    s.style.animationDelay = -Math.random()*20 + "s";
    bg.appendChild(s);
  }
})();

/* ============ MÚSICA ============ */
const audio = $("#audio"), playBtn = $("#btn-play"), muteBtn = $("#btn-mute");
function startMusic(){
  audio.play().then(() => { $("#music").hidden = false; playBtn.textContent = "⏸"; }).catch(() => {});
}
// Se MUSICA.mp3 não existir, os controles continuam escondidos
audio.addEventListener("error", () => { $("#music").hidden = true; });
playBtn.onclick = () => { if (audio.paused){ audio.play(); playBtn.textContent = "⏸"; } else { audio.pause(); playBtn.textContent = "▶"; } };
muteBtn.onclick = () => { audio.muted = !audio.muted; muteBtn.textContent = audio.muted ? "🔇" : "🔊"; };

/* ============ 1 e 2. ABERTURA E MENSAGEM ============ */
$("#btn-open").onclick = async function(){
  this.disabled = true; startMusic();
  $("#box").classList.add("open"); burst(innerWidth/2, innerHeight/2, 60);
  await new Promise(r => setTimeout(r, 1500));
  show("s-msg");
  await type($("#msg-title"), MSG_TITULO, 45);
  await type($("#msg-text"), MSG_TEXTO, 30);
  $("#btn-msg-next").hidden = false;
};
$("#btn-msg-next").onclick = () => { startQuiz(); show("s-quiz"); };

/* ============ 3. QUIZ ============ */
let qi = 0, score = 0;
function startQuiz(){ qi = 0; score = 0; $("#q-result").hidden = true; renderQ(); }
function renderQ(){
  const Q = CONFIG.quiz[qi], n = CONFIG.quiz.length;
  $("#q-count").textContent = `Pergunta ${qi+1} de ${n}`;
  $("#q-bar").style.width = (qi/n*100) + "%";
  $("#q-text").textContent = Q.q; $("#q-feedback").textContent = "";
  $("#q-next").hidden = true; $("#q-text").hidden = false; $("#q-opts").hidden = false;
  const box = $("#q-opts"); box.innerHTML = "";
  Q.o.forEach((txt, i) => {
    const b = document.createElement("button"); b.className = "opt"; b.textContent = txt;
    b.onclick = () => answer(i); box.appendChild(b);
  });
}
function answer(i){
  const Q = CONFIG.quiz[qi], bs = $$(".opt");
  bs.forEach(b => b.disabled = true);
  bs[Q.certa].classList.add("certa");
  if (i === Q.certa){ score++; $("#q-feedback").textContent = "Acertou! 🎉"; burst(innerWidth/2, innerHeight/2, 30); }
  else { bs[i].classList.add("errada"); $("#q-feedback").textContent = "Ops, não foi dessa vez! 😅"; }
  $("#q-next").textContent = qi === CONFIG.quiz.length-1 ? "VER RESULTADO" : "PRÓXIMA";
  $("#q-next").hidden = false;
}
$("#q-next").onclick = () => {
  if (++qi < CONFIG.quiz.length) return renderQ();
  const n = CONFIG.quiz.length, r = CONFIG.resultados.find(r => score >= r.min);
  $("#q-bar").style.width = "100%"; $("#q-count").textContent = `Você acertou ${score} de ${n}`;
  $("#q-text").hidden = true; $("#q-opts").hidden = true; $("#q-feedback").textContent = ""; $("#q-next").hidden = true;
  $("#r-title").textContent = r.t; $("#r-text").textContent = r.x; $("#q-result").hidden = false;
  burst(innerWidth/2, innerHeight/3, 80);
};
$("#btn-to-gifts").onclick = () => show("s-gifts");

/* ============ 4. PRESENTES ============ */
let opened = 0;
$$(".gift").forEach(g => g.onclick = () => {
  if (g.classList.contains("opened")) return;
  const n = +g.dataset.n; g.classList.add("opened", "g"+n);
  g.querySelector(".emoji").textContent = ["💌","🤡","✨"][n];
  g.querySelector(".gtxt").textContent = CONFIG.presentes[n];
  if (n === 2){ const r = g.getBoundingClientRect(); burst(r.left+r.width/2, r.top+r.height/2, 120); }
  if (++opened === 3) $("#btn-to-gallery").disabled = false;
});
$("#btn-to-gallery").onclick = () => show("s-gallery");

/* ============ 5. GALERIA ============ */
CONFIG.fotos.forEach(f => {
  const b = document.createElement("button"); b.className = "pol";
  b.innerHTML = `<img alt=""><span></span>`;
  b.querySelector("img").src = f.src; b.querySelector("img").alt = f.leg; b.querySelector("span").textContent = f.leg;
  b.onclick = () => { $("#lb-img").src = f.src; $("#lb-img").alt = f.leg; $("#lb-cap").textContent = f.leg; $("#lightbox").hidden = false; };
  $("#polaroids").appendChild(b);
});
$("#lb-close").onclick = () => $("#lightbox").hidden = true;
$("#lightbox").onclick = e => { if (e.target.id === "lightbox") e.target.hidden = true; };
addEventListener("keydown", e => { if (e.key === "Escape") $("#lightbox").hidden = true; });
$("#btn-to-party").onclick = () => show("s-party");

/* ============ 7. FESTA: balões, confetes, fogos ============ */
const cv = $("#fx"), cx = cv.getContext("2d"); let parts = [], raf = 0, partyOn = false, partyTimer = 0;
function resize(){ cv.width = innerWidth; cv.height = innerHeight; }
addEventListener("resize", resize); resize();
const CORES = ["#ff5fa2","#e0203f","#f5c451","#b57bff","#ffffff"];
function burst(x, y, n = 50){                      // confetes
  for (let i = 0; i < n; i++){
    const a = Math.random()*Math.PI*2, v = 3 + Math.random()*7;
    parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,g:.18,life:90+Math.random()*50,c:CORES[i%5],s:5+Math.random()*5,fogo:false});
  }
  loop();
}
function firework(){
  const x = 80 + Math.random()*(innerWidth-160), y = 60 + Math.random()*innerHeight*.45, c = CORES[Math.random()*5|0];
  for (let i = 0; i < 70; i++){
    const a = Math.random()*Math.PI*2, v = 1 + Math.random()*5;
    parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.05,life:60+Math.random()*30,c:Math.random()<.4?"#f5c451":c,s:2.5,fogo:true});
  }
  loop();
}
function loop(){
  if (raf) return;
  const step = () => {
    cx.clearRect(0,0,cv.width,cv.height);
    parts = parts.filter(p => p.life-- > 0);
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .99;
      cx.globalAlpha = Math.min(1, p.life/30); cx.fillStyle = p.c;
      p.fogo ? (cx.beginPath(), cx.arc(p.x,p.y,p.s,0,7), cx.fill()) : cx.fillRect(p.x,p.y,p.s,p.s*.6); });
    raf = parts.length ? requestAnimationFrame(step) : 0;
    if (!raf) cx.clearRect(0,0,cv.width,cv.height);
  };
  raf = requestAnimationFrame(step);
}
function startParty(){
  partyOn = true; const b = $("#balloons"); b.innerHTML = "";
  for (let i = 0; i < 16; i++){
    const d = document.createElement("div"); d.className = "balloon";
    d.style.left = Math.random()*95 + "%"; d.style.background = CORES[i%4];
    d.style.animationDuration = 7 + Math.random()*7 + "s"; d.style.animationDelay = -Math.random()*8 + "s";
    b.appendChild(d);
  }
  burst(innerWidth/2, innerHeight/3, 150); firework();
  partyTimer = setInterval(() => { if (!partyOn) return; firework(); burst(Math.random()*innerWidth, -10, 20); }, 1400);
}
function stopParty(){ partyOn = false; clearInterval(partyTimer); }
$("#btn-fireworks").onclick = () => { for (let i = 0; i < 4; i++) setTimeout(firework, i*250); };
$("#btn-to-final").onclick = () => { show("s-final"); burst(innerWidth/2, innerHeight/3, 100); };

/* ============ 8. FINAL: reviver ============ */
$("#btn-replay").onclick = () => {
  opened = 0; typing++;
  $$(".gift").forEach((g,i) => { g.className = "gift"; g.querySelector(".emoji").textContent = "🎁"; g.querySelector(".gtxt").textContent = ""; });
  $("#btn-to-gallery").disabled = true; $("#btn-msg-next").hidden = true;
  $("#box").classList.remove("open"); $("#btn-open").disabled = false;
  show("s-intro");
};
