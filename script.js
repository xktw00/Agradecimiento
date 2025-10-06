// Configuración básica (puedes editar)
const friendName = "Julieta";
const lines = [
  // tono sincero, directo + reflexivo, sin cursilería
  "Gracias por escucharme ayer.",
  "No suelo hablar de estas cosas. Me cuesta.",
  "Aun así, estuviste ahí. No para arreglar nada: para estar.",
  "Eso hizo diferencia. Bajó el ruido en mi cabeza.",
  "No siempre digo ‘gracias’ a tiempo. Hoy sí.",
  "Si algún día lo necesitas, yo también estoy."
];

// Índice de la frase que tendrá marcado sutil al presionar Espacio
const highlightIndex = 3;

// --------- Lógica de UI ---------
const friendEl = document.getElementById("friend");
const contentEl = document.getElementById("content");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const playBtn = document.getElementById("play");

friendEl.textContent = friendName;

let step = 0;          // cuántas líneas se han revelado
let playing = false;   // si está “escribiendo”
let typingTimer = null;

// Render inicial (vacío)
render();

function render(){
  contentEl.innerHTML = "";
  for(let i = 0; i < step; i++){
    const p = document.createElement("p");
    p.className = "line show";
    p.textContent = lines[i];
    contentEl.appendChild(p);
  }
}

function typeIn(line, speed = 16){
  return new Promise(resolve => {
    const p = document.createElement("p");
    p.className = "line";
    contentEl.appendChild(p);

    let i = 0;
    const tick = () => {
      if(i < line.length){
        p.textContent += line[i++];
        typingTimer = setTimeout(tick, speed);
      } else {
        p.classList.add("show");
        resolve();
      }
    };
    tick();
  });
}

async function play(){
  if(playing) return;
  playing = true;
  playBtn.textContent = "Pausar";
  for(; step < lines.length; step++){
    await typeIn(lines[step]);
    await wait(120);
    if(!playing) break;
  }
  playing = false;
  playBtn.textContent = step >= lines.length ? "Reiniciar" : "Mostrar";
}

function pause(){
  playing = false;
  if(typingTimer) clearTimeout(typingTimer);
  playBtn.textContent = "Mostrar";
}

function wait(ms){ return new Promise(r=>setTimeout(r, ms)); }

prevBtn.addEventListener("click", ()=>{
  pause();
  step = Math.max(0, step - 1);
  render();
});

nextBtn.addEventListener("click", ()=>{
  pause();
  if(step < lines.length) step++;
  render();
});

playBtn.addEventListener("click", ()=>{
  if(step >= lines.length){
    // reiniciar
    step = 0;
    render();
  }
  if(playing) pause(); else play();
});

// Teclado: flechas, Enter, Espacio para resaltar
document.addEventListener("keydown", (e)=>{
  if(e.key === "ArrowLeft"){ prevBtn.click(); }
  if(e.key === "ArrowRight"){ nextBtn.click(); }
  if(e.key === "Enter"){ playBtn.click(); }
  if(e.key === " "){
    e.preventDefault();
    toggleHighlight();
  }
});

function toggleHighlight(){
  const nodes = contentEl.querySelectorAll(".line");
  if(nodes[highlightIndex]){
    nodes[highlightIndex].classList.toggle("mark");
  }
}

// -------- Fondo: partículas lentas (serenidad, no fiesta) ----------
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");
let W, H, pts = [];

function resize(){
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  pts = Array.from({length: 40}).map(() => ({
    x: Math.random()*W,
    y: Math.random()*H,
    r: Math.random()*1.2 + 0.4,
    a: Math.random()*Math.PI*2,
    s: Math.random()*0.3 + 0.1
  }));
}
window.addEventListener("resize", resize);
resize();

(function loop(){
  ctx.clearRect(0,0,W,H);
  for(const p of pts){
    p.x += Math.cos(p.a)*p.s;
    p.y += Math.sin(p.a)*p.s;
    p.a += 0.002;
    wrap(p);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fillStyle = "rgba(229,231,235,0.12)";
    ctx.fill();
  }
  requestAnimationFrame(loop);
})();

function wrap(p){
  if(p.x < -10) p.x = W+10;
  if(p.x > W+10) p.x = -10;
  if(p.y < -10) p.y = H+10;
  if(p.y > H+10) p.y = -10;
}
