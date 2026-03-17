/* =============================================
   GABRIEL_LP — CODIGO.JS
   Lógica: navegación, foto, skills y juego Snake
   ============================================= */

// ─────────────────────────────────────────────
// 1. NAVEGACIÓN
// ─────────────────────────────────────────────
const navBtns = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');

navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.section;

    // Ocultar todas las secciones y desactivar botones
    sections.forEach(s => s.classList.remove('active'));
    navBtns.forEach(b => b.classList.remove('active'));

    // Activar la sección y botón seleccionados
    document.getElementById(target).classList.add('active');
    btn.classList.add('active');

    // Animar skills la primera vez que se muestra
    if (target === 'skills') animateSkills();
  });
});


// ─────────────────────────────────────────────
// 2. FOTO DE PERFIL
// ─────────────────────────────────────────────
const avatarWrap   = document.getElementById('avatar-wrap');
const photoInput   = document.getElementById('photo-input');
const avatarImg    = document.getElementById('avatar-img');
const placeholder  = document.getElementById('avatar-placeholder');

// Al hacer clic en el avatar se abre el selector de archivo
avatarWrap.addEventListener('click', () => photoInput.click());

// Al seleccionar una imagen, se carga en el avatar
photoInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    avatarImg.src = ev.target.result;
    avatarImg.style.display = 'block';
    placeholder.style.display = 'none';
  };
  reader.readAsDataURL(file);
});


// ─────────────────────────────────────────────
// 3. SKILLS
// ─────────────────────────────────────────────
const skillsData = [
  { name: 'Programación',     pct: 85 },
  { name: 'Diseño Web',       pct: 72 },
  { name: 'Gaming',           pct: 99 },
  { name: 'Creatividad',      pct: 90 },
  { name: 'Trabajo en equipo',pct: 80 },
  { name: 'Problem Solving',  pct: 88 },
];

const skillsGrid = document.getElementById('skills-grid');

// Crear tarjetas de skills dinámicamente
skillsData.forEach(skill => {
  const card = document.createElement('div');
  card.classList.add('skill-card');
  card.innerHTML = `
    <div class="skill-name">${skill.name}</div>
    <div class="skill-bar">
      <div class="skill-fill" data-pct="${skill.pct}"></div>
    </div>
    <div class="skill-pct">${skill.pct}%</div>
  `;
  skillsGrid.appendChild(card);
});

let skillsAnimated = false;

function animateSkills() {
  if (skillsAnimated) return;
  skillsAnimated = true;
  setTimeout(() => {
    document.querySelectorAll('.skill-fill').forEach(el => {
      el.style.width = el.dataset.pct + '%';
    });
  }, 100);
}


// ─────────────────────────────────────────────
// 4. JUEGO SNAKE
// ─────────────────────────────────────────────
const canvas    = document.getElementById('gameCanvas');
const ctx       = canvas.getContext('2d');
const startBtn  = document.getElementById('start-btn');

const COLS = 16;   // columnas del tablero
const ROWS = 16;   // filas del tablero
const CELL = 20;   // tamaño de cada celda en px

let snake      = [];   // array de posiciones {x, y}
let dir        = {};   // dirección actual
let nextDir    = {};   // próxima dirección (evita giro doble)
let food       = {};   // posición de la comida
let score      = 0;
let best       = 0;
let gameLoop   = null;
let gameActive = false;

// ── Iniciar o reiniciar el juego ──
function startGame() {
  snake   = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
  dir     = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score   = 0;
  gameActive = true;
  startBtn.textContent = 'REINICIAR';
  updateHUD();
  placeFood();
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(tick, 130);
}

// ── Colocar comida en posición libre ──
function placeFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (snake.some(s => s.x === pos.x && s.y === pos.y));
  food = pos;
}

// ── Actualizar marcador ──
function updateHUD() {
  document.getElementById('score-display').textContent = score;
  document.getElementById('best-display').textContent  = best;
}

// ── Lógica de cada frame ──
function tick() {
  dir = nextDir;

  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // Detectar colisión con paredes o con sí mismo
  const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
  const hitSelf = snake.some(s => s.x === head.x && s.y === head.y);

  if (hitWall || hitSelf) {
    clearInterval(gameLoop);
    gameActive = false;
    if (score > best) {
      best = score;
      updateHUD();
    }
    drawGameOver();
    return;
  }

  // Mover serpiente
  snake.unshift(head);

  // ¿Comió la comida?
  if (head.x === food.x && head.y === food.y) {
    score++;
    updateHUD();
    placeFood();
  } else {
    snake.pop(); // Solo quitar la cola si no comió
  }

  draw();
}

// ── Cambiar dirección ──
function changeDirection(dx, dy) {
  if (!gameActive) return;
  // Evitar giro de 180°
  if (dx !== 0 && dir.x !== 0) return;
  if (dy !== 0 && dir.y !== 0) return;
  nextDir = { x: dx, y: dy };
}

// ── Dibujar tablero y serpiente ──
function draw() {
  // Fondo
  ctx.fillStyle = '#080810';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Puntos de cuadrícula
  ctx.fillStyle = '#1a1a2e';
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      ctx.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2);
    }
  }

  // Comida (círculo rojo)
  ctx.fillStyle = '#ff6b6b';
  ctx.beginPath();
  ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 3, 0, Math.PI * 2);
  ctx.fill();

  // Serpiente
  snake.forEach((seg, i) => {
    const t   = i / snake.length;
    const pad = i === 0 ? 1 : 2;

    // Cabeza: violeta vivo; cuerpo: degradado
    ctx.fillStyle = i === 0
      ? '#a08bff'
      : `hsl(${250 + t * 20}, ${70 - t * 20}%, ${55 - t * 15}%)`;

    ctx.beginPath();
    ctx.roundRect(
      seg.x * CELL + pad,
      seg.y * CELL + pad,
      CELL - pad * 2,
      CELL - pad * 2,
      i === 0 ? 4 : 3
    );
    ctx.fill();
  });
}

// ── Pantalla de Game Over ──
function drawGameOver() {
  draw();

  ctx.fillStyle = 'rgba(8, 8, 16, 0.78)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle  = '#7c6aff';
  ctx.font       = 'bold 15px "Orbitron", monospace';
  ctx.textAlign  = 'center';
  ctx.fillText('GAME OVER', canvas.width / 2, 140);

  ctx.fillStyle = '#888';
  ctx.font      = '12px "Inter", sans-serif';
  ctx.fillText('Puntos: ' + score, canvas.width / 2, 168);
  ctx.fillText('Presiona REINICIAR', canvas.width / 2, 192);
}

// ── Pantalla inicial ──
function drawIdle() {
  ctx.fillStyle = '#080810';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Puntos de cuadrícula
  ctx.fillStyle = '#1a1a2e';
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      ctx.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2);
    }
  }

  ctx.fillStyle  = '#7c6aff';
  ctx.font       = 'bold 14px "Orbitron", monospace';
  ctx.textAlign  = 'center';
  ctx.fillText('SNAKE GLP', canvas.width / 2, 150);

  ctx.fillStyle = '#555';
  ctx.font      = '12px "Inter", sans-serif';
  ctx.fillText('Presiona INICIAR', canvas.width / 2, 178);
}

// ── Controles de teclado ──
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':    case 'w': case 'W': e.preventDefault(); changeDirection(0, -1);  break;
    case 'ArrowDown':  case 's': case 'S': e.preventDefault(); changeDirection(0,  1);  break;
    case 'ArrowLeft':  case 'a': case 'A': e.preventDefault(); changeDirection(-1, 0);  break;
    case 'ArrowRight': case 'd': case 'D': e.preventDefault(); changeDirection(1,  0);  break;
  }
});

// ── Controles D-Pad (táctil / clic) ──
document.getElementById('btn-up').addEventListener('pointerdown',    () => changeDirection(0, -1));
document.getElementById('btn-down').addEventListener('pointerdown',  () => changeDirection(0,  1));
document.getElementById('btn-left').addEventListener('pointerdown',  () => changeDirection(-1, 0));
document.getElementById('btn-right').addEventListener('pointerdown', () => changeDirection(1,  0));

// ── Botón iniciar ──
startBtn.addEventListener('click', startGame);

// ── Dibujar pantalla de espera al cargar ──
drawIdle();