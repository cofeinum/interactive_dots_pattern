/**
 * КОНФИГУРАЦИЯ ПАТТЕРНА
 */
const config = {
  dotDiameter: 3,        // Базовый диаметр точки в пикселях (3px)
  spacing: 15,           // Расстояние между центрами точек (15px)
  dotColor: '#ccc',   // Цвет точек (серый)
  hoverColor: '#999', // Цвет точек под курсором (можно поставить такой же, как dotColor)
  hoverRadius: 68,       // Радиус области вокруг курсора, в которой точки реагируют (px)
  maxScale: 3.8,         // Во сколько раз максимально увеличивается точка (например, 3px * 2.8 = 8.4px)
  easeSpeed: 0.15,        // Плавность анимации (от 0.05 — очень плавно, до 1 — мгновенно)
  canvasClassName: "dotPatternCanvas",
};

const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
canvas.className = config.canvasClassName;
Object.assign(canvas.style, {
  position: 'fixed',
  top: '0',
  left: '0',
  width: '100vw',
  height: '100vh',
  zIndex: '0',
  pointerEvents: 'none',
});
document.body.appendChild(canvas);

let width, height;
let dots = [];
const mouse = { x: -1000, y: -1000 }; // Изначально курсор за пределами экрана

// Класс отдельной точки
class Dot {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.baseRadius = config.dotDiameter / 2;
    this.currentRadius = this.baseRadius;
  }

  update() {
    // Вычисляем расстояние от курсора до центра точки
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    let targetRadius = this.baseRadius;

    // Если точка попадает в радиус действия курсора
    if (distance < config.hoverRadius) {
      // Коэффициент близости от 0 (на краю радиуса) до 1 (ровно под курсором)
      const factor = 1 - (distance / config.hoverRadius);
      // Используем плавную кривую (sin), чтобы эффект был мягким
      const smoothFactor = Math.sin(factor * (Math.PI / 2));
      targetRadius = this.baseRadius + (this.baseRadius * (config.maxScale - 1) * smoothFactor);
    }

    // Плавная интерполяция текущего размера к целевому
    this.currentRadius += (targetRadius - this.currentRadius) * config.easeSpeed;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.currentRadius, 0, Math.PI * 2);
    
    // Меняем цвет, если точка увеличена
    ctx.fillStyle = this.currentRadius > this.baseRadius + 0.1 
      ? config.hoverColor 
      : config.dotColor;
      
    ctx.fill();
  }
}

// Инициализация сетки и адаптация под размер окна
function init() {
  // Учитываем плотность пикселей (Retina-дисплеи) для четкости
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.scale(dpr, dpr);

  dots = [];
  // Центрируем сетку с отступами по краям
  const cols = Math.floor(width / config.spacing);
  const rows = Math.floor(height / config.spacing);
  const offsetX = (width - (cols - 1) * config.spacing) / 2;
  const offsetY = (height - (rows - 1) * config.spacing) / 2;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      dots.push(new Dot(
        offsetX + i * config.spacing,
        offsetY + j * config.spacing
      ));
    }
  }
}

// Главный цикл отрисовки (60+ FPS)
function animate() {
  ctx.clearRect(0, 0, width, height);

  for (let i = 0; i < dots.length; i++) {
    dots[i].update();
    dots[i].draw();
  }

  requestAnimationFrame(animate);
}

// Отслеживание движения мыши
window.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

// Сброс координат при уходе курсора за пределы окна
window.addEventListener('mouseleave', () => {
  mouse.x = -1000;
  mouse.y = -1000;
});

// Пересчет сетки при изменении размера окна браузера
window.addEventListener('resize', init);

// Запуск
init();
animate();