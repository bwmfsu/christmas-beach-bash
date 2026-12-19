const width = 480;
const height = 270;
const paddleHeight = 52;
const radius = 5;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const opponents = [
  { name: 'Elsa', color: '#64c5df' },
  { name: 'Anna', color: '#d95083' },
] as const;
let nextOpponent = 0;

function takeOpponent() {
  const opponent = opponents[nextOpponent];
  nextOpponent = (nextOpponent + 1) % opponents.length;
  return opponent;
}

export function openSnowball(
  dialog: HTMLDialogElement, canvas: HTMLCanvasElement, status: HTMLElement,
  serve: HTMLButtonElement, exit: HTMLButtonElement, onExit: () => void,
) {
  const context = canvas.getContext('2d')!;
  let frame = 0;
  let last = 0;
  let player = height / 2, rival = height / 2;
  let playerPoints = 0, rivalPoints = 0;
  let x = width / 2, y = height / 2, vx = 0, vy = 0;
  let direction = 1;
  let opponent = takeOpponent();
  const held = new Set<string>();
  const keys = ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'];

  function showScore() {
    const finished = playerPoints === 5 || rivalPoints === 5;
    status.textContent = `You ${playerPoints} · ${opponent.name} ${rivalPoints}` +
      (finished ? (playerPoints === 5 ? ' · You win!' : ` · ${opponent.name} wins!`) : '');
    serve.disabled = vx !== 0;
    serve.textContent = finished ? 'Play again' : 'Serve';
  }

  function paint() {
    const c = context;
    c.fillStyle = '#25304e';
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 32; i++) {
      c.fillStyle = i % 3 === 0 ? '#80beae' : '#3b5174';
      c.fillRect((i * 71 + 17) % width, (i * 39 + 9) % height, 2, 2);
    }
    c.strokeStyle = '#93cacc';
    c.strokeRect(2, 2, width - 4, height - 4);
    c.fillStyle = '#80beae';
    for (let line = 10; line < height; line += 16) c.fillRect(239, line, 2, 7);
    for (const [left, center, color] of [[24, player, '#449c79'], [446, rival, opponent.color]] as const) {
      c.fillStyle = '#fff0c2';
      c.fillRect(left, center - paddleHeight / 2, 10, paddleHeight);
      c.fillStyle = color;
      for (let stripe = 0; stripe < paddleHeight; stripe += 10) {
        c.fillRect(left, center - paddleHeight / 2 + stripe, 10, 5);
      }
    }
    c.fillStyle = '#f7f6dc';
    c.fillRect(Math.round(x) - 3, Math.round(y) - 5, 6, 10);
    c.fillRect(Math.round(x) - 5, Math.round(y) - 3, 10, 6);
  }

  function update(now: number) {
    const dt = last ? Math.min((now - last) / 1000, .025) : 0;
    last = now;
    const movement = Number(held.has('ArrowDown') || held.has('KeyS')) -
      Number(held.has('ArrowUp') || held.has('KeyW'));
    player = clamp(player + movement * 290 * dt, 29, height - 29);
    if (vx) {
      const aim = vx > 0 ? y : height / 2;
      rival = clamp(rival + clamp(aim - rival, -145 * dt, 145 * dt), 29, height - 29);
      const previousX = x;
      x += vx * dt;
      y += vy * dt;
      if (y <= radius || y >= height - radius) {
        y = clamp(y, radius, height - radius);
        vy = -vy;
      }
      const towardPlayer = vx < 0;
      const impact = towardPlayer ? 34 + radius : 446 - radius;
      const paddle = towardPlayer ? player : rival;
      const crossed = towardPlayer ? previousX >= impact && x <= impact : previousX <= impact && x >= impact;
      if (crossed && Math.abs(y - paddle) < paddleHeight / 2 + radius) {
        x = impact;
        vx = (towardPlayer ? 1 : -1) * Math.min(Math.abs(vx) + 16, 440);
        vy = (y - paddle) * 7;
      }
      if (x < -radius || x > width + radius) {
        if (x < 0) rivalPoints++;
        else playerPoints++;
        direction = x < 0 ? -1 : 1;
        x = width / 2;
        y = height / 2;
        vx = vy = 0;
        showScore();
      }
    }
    paint();
    frame = requestAnimationFrame(update);
  }

  serve.onclick = () => {
    if (vx) return;
    if (playerPoints === 5 || rivalPoints === 5) {
      opponent = takeOpponent();
      playerPoints = rivalPoints = 0;
      player = rival = height / 2;
    }
    vx = direction * 195;
    vy = (Math.random() < .5 ? -1 : 1) * 92;
    showScore();
    canvas.focus();
  };
  canvas.onpointerdown = canvas.onpointermove = event => {
    const rect = canvas.getBoundingClientRect();
    player = clamp((event.clientY - rect.top) / rect.height * height, 29, height - 29);
  };
  dialog.onkeydown = event => {
    if (!keys.includes(event.code)) return;
    event.preventDefault();
    held.add(event.code);
  };
  dialog.onkeyup = event => held.delete(event.code);
  const clear = () => held.clear();
  window.addEventListener('blur', clear);
  exit.onclick = () => dialog.close();
  dialog.onclose = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('blur', clear);
    held.clear();
    onExit();
  };
  showScore();
  paint();
  dialog.showModal();
  serve.focus();
  frame = requestAnimationFrame(update);
}
