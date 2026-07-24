
  // ===== УРОВНИ =====
  const LEVELS = {
    1: {
      size: 6,
      start: { x: 0, y: 5, dir: 'up' },
      finish: { x: 5, y: 0 },
      cargo: null,
      walls: [],
      hint: 'Прямой путь к финишу. Попробуйте: ↑ ↑ ↑ → → → ↑ ↑ ↑ ↑ ↑'
    },
    2: {
      size: 7,
      start: { x: 0, y: 6, dir: 'up' },
      finish: { x: 6, y: 0 },
      cargo: null,
      walls: [
        {x:2,y:2}, {x:2,y:3}, {x:2,y:4}, {x:2,y:5},
        {x:4,y:1}, {x:4,y:2}, {x:4,y:3},
        {x:5,y:5}, {x:6,y:5}
      ],
      hint: 'Обходите стены. Нужны повороты.'
    },
    3: {
      size: 8,
      start: { x: 0, y: 7, dir: 'up' },
      finish: { x: 7, y: 0 },
      cargo: { x: 3, y: 4 },
      walls: [
        {x:1,y:2}, {x:1,y:3}, {x:2,y:3},
        {x:5,y:4}, {x:5,y:5}, {x:5,y:6},
        {x:3,y:6}, {x:4,y:6}
      ],
      hint: 'Подберите груз 📦 и доставьте его на финиш 🏁.'
    }
  };

  // ===== СОСТОЯНИЕ =====
  let currentLevel = 1;
  let robot = { x: 0, y: 0, dir: 'up', carrying: false };
  let cargoPickedUp = false;
  let commands = [];
  let isRunning = false;

  const DIRS = {
    up:    { dx: 0,  dy: -1, angle: 0,   arrow: '↑' },
    right: { dx: 1,  dy: 0,  angle: 90,  arrow: '→' },
    down:  { dx: 0,  dy: 1,  angle: 180, arrow: '↓' },
    left:  { dx: -1, dy: 0,  angle: 270, arrow: '←' }
  };

  function turnLeft(dir) {
    return { up: 'left', left: 'down', down: 'right', right: 'up' }[dir];
  }
  function turnRight(dir) {
    return { up: 'right', right: 'down', down: 'left', left: 'up' }[dir];
  }

  // ===== ИНИЦИАЛИЗАЦИЯ =====
  // Тема, гамбургер-меню и wave-hover уже подключены через static/js/base.js
  document.addEventListener('DOMContentLoaded', () => {
    setLevel(1);
    setupKeyboard();
  });

  // ===== УРОВЕНЬ =====
  function setLevel(levelNum) {
    if (isRunning) return;
    currentLevel = levelNum;
    const level = LEVELS[levelNum];
    
    document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`.level-btn[data-level="${levelNum}"]`).classList.add('active');
    
    renderMap();
    resetRobot();
    commands = [];
    renderCommandQueue();
    clearLog();
    log(`Уровень ${levelNum} загружен. Размер: ${level.size}×${level.size}`, 'info');
    if (level.hint) log(`💡 ${level.hint}`, 'warn');
    log('Готов к выполнению команд.', 'info');
  }

  function resetLevel() {
    if (isRunning) return;
    commands = [];
    renderCommandQueue();
    resetRobot();
    clearLog();
    log('Сброс уровня. Готов к работе.', 'info');
  }

  function resetRobot() {
    const level = LEVELS[currentLevel];
    robot = { x: level.start.x, y: level.start.y, dir: level.start.dir, carrying: false };
    cargoPickedUp = false;
    updateRobotPosition();
    updateStatus();
    // Убираем следы
    document.querySelectorAll('.cell.trail').forEach(c => c.classList.remove('trail'));
    document.querySelectorAll('.cell.error-flash').forEach(c => c.classList.remove('error-flash'));
    // Восстанавливаем груз, если был
    if (level.cargo) {
      const cargoCell = document.querySelector(`.cell[data-x="${level.cargo.x}"][data-y="${level.cargo.y}"]`);
      if (cargoCell) cargoCell.classList.add('has-cargo');
    }
  }

  // ===== ОТРИСОВКА КАРТЫ =====
  function renderMap() {
    const level = LEVELS[currentLevel];
    const grid = document.getElementById('map-grid');
    grid.style.gridTemplateColumns = `repeat(${level.size}, var(--cell-size))`;
    grid.style.gridTemplateRows = `repeat(${level.size}, var(--cell-size))`;
    grid.innerHTML = '';

    for (let y = 0; y < level.size; y++) {
      for (let x = 0; x < level.size; x++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.x = x;
        cell.dataset.y = y;
        
        if (level.walls.some(w => w.x === x && w.y === y)) {
          cell.classList.add('wall');
        }
        if (level.start.x === x && level.start.y === y) {
          cell.classList.add('start');
        }
        if (level.finish.x === x && level.finish.y === y) {
          cell.classList.add('finish');
        }
        if (level.cargo && level.cargo.x === x && level.cargo.y === y) {
          cell.classList.add('has-cargo');
        }
        
        grid.appendChild(cell);
      }
    }
  }

  // ===== ПОЗИЦИЯ РОБОТА =====
  function updateRobotPosition() {
    const robotEl = document.getElementById('robot');
    const cellSize = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cell-size'));
    robotEl.style.left = (robot.x * cellSize) + 'px';
    robotEl.style.top = (robot.y * cellSize) + 'px';
    robotEl.style.setProperty('--rot', `rotate(${DIRS[robot.dir].angle}deg)`);
    robotEl.style.transform = `rotate(${DIRS[robot.dir].angle}deg)`;
    robotEl.classList.toggle('carrying', robot.carrying);
  }

  // ===== КОМАНДЫ =====
  function addCommand(cmd) {
    if (isRunning) return;
    if (commands.length >= 30) {
      log('Максимум 30 команд!', 'error');
      return;
    }
    commands.push(cmd);
    renderCommandQueue();
  }

  function removeLastCommand() {
    if (isRunning || commands.length === 0) return;
    commands.pop();
    renderCommandQueue();
  }

  function renderCommandQueue() {
    const queue = document.getElementById('command-queue');
    if (commands.length === 0) {
      queue.classList.add('empty');
      queue.innerHTML = '';
      return;
    }
    queue.classList.remove('empty');
    queue.innerHTML = commands.map((cmd, i) => {
      const icon = { forward: '↑', left: '↺', right: '↻' }[cmd];
      return `<span class="cmd-chip" data-idx="${i}">${icon} ${cmd}</span>`;
    }).join('');
  }

  // ===== ВЫПОЛНЕНИЕ ПРОГРАММЫ =====
  async function runProgram() {
    if (isRunning) return;
    if (commands.length === 0) {
      log('Программа пуста. Добавьте команды!', 'error');
      return;
    }
    
    isRunning = true;
    setControlsEnabled(false);
    resetRobot();
    clearLog();
    log(`▶ Запуск программы (${commands.length} команд)...`, 'info');
    
    const level = LEVELS[currentLevel];
    const chips = document.querySelectorAll('.cmd-chip');
    
    for (let i = 0; i < commands.length; i++) {
      const cmd = commands[i];
      const chip = chips[i];
      if (chip) chip.classList.add('executing');
      
      await sleep(200);
      
      const success = executeCommand(cmd);
      
      if (chip) {
        chip.classList.remove('executing');
        chip.classList.add(success ? 'done' : 'error');
      }
      
      if (!success) {
        log(`❌ Ошибка на команде #${i + 1}: ${cmd}. Программа остановлена.`, 'error');
        flashErrorCell();
        await sleep(600);
        isRunning = false;
        setControlsEnabled(true);
        updateStatus('ошибка');
        return;
      }
      
      await sleep(350);
      
      // Проверка подбора груза
      if (level.cargo && !cargoPickedUp && robot.x === level.cargo.x && robot.y === level.cargo.y) {
        cargoPickedUp = true;
        robot.carrying = true;
        updateRobotPosition();
        const cargoCell = document.querySelector(`.cell[data-x="${level.cargo.x}"][data-y="${level.cargo.y}"]`);
        if (cargoCell) cargoCell.classList.remove('has-cargo');
        log('📦 Груз подобран!', 'success');
        highlightStatus('stat-cargo');
        await sleep(300);
      }
      
      // Проверка финиша
      if (robot.x === level.finish.x && robot.y === level.finish.y) {
        if (level.cargo && !cargoPickedUp) {
          log('⚠ Вы достигли финиша, но без груза! Продолжаем...', 'warn');
        } else {
          log('🏁 Финиш достигнут!', 'success');
          await sleep(400);
          onMissionComplete();
          return;
        }
      }
    }
    
    log('⚠ Программа завершена, но цель не достигнута.', 'warn');
    isRunning = false;
    setControlsEnabled(true);
    updateStatus('готов');
  }

  function executeCommand(cmd) {
    const level = LEVELS[currentLevel];
    
    if (cmd === 'forward') {
      const newX = robot.x + DIRS[robot.dir].dx;
      const newY = robot.y + DIRS[robot.dir].dy;
      
      // Границы
      if (newX < 0 || newX >= level.size || newY < 0 || newY >= level.size) {
        log(`⛔ Выход за границы поля!`, 'error');
        return false;
      }
      // Стена
      if (level.walls.some(w => w.x === newX && w.y === newY)) {
        log(`🧱 Столкновение со стеной в (${newX}, ${newY})`, 'error');
        return false;
      }
      
      // Оставляем след на старой позиции
      const oldCell = document.querySelector(`.cell[data-x="${robot.x}"][data-y="${robot.y}"]`);
      if (oldCell && !oldCell.classList.contains('start')) {
        oldCell.classList.add('trail');
      }
      
      robot.x = newX;
      robot.y = newY;
      log(`→ вперёд в (${newX}, ${newY})`, 'info');
      updateRobotPosition();
      highlightStatus('stat-pos');
      return true;
    }
    
    if (cmd === 'left') {
      robot.dir = turnLeft(robot.dir);
      log(`↺ поворот налево (теперь ${DIRS[robot.dir].arrow})`, 'info');
      updateRobotPosition();
      highlightStatus('stat-dir');
      return true;
    }
    
    if (cmd === 'right') {
      robot.dir = turnRight(robot.dir);
      log(`↻ поворот направо (теперь ${DIRS[robot.dir].arrow})`, 'info');
      updateRobotPosition();
      highlightStatus('stat-dir');
      return true;
    }
    
    return false;
  }

  function flashErrorCell() {
    const cell = document.querySelector(`.cell[data-x="${robot.x}"][data-y="${robot.y}"]`);
    if (cell) cell.classList.add('error-flash');
    const robotEl = document.getElementById('robot');
    robotEl.animate([
      { transform: `translateX(-4px) rotate(${DIRS[robot.dir].angle}deg)` },
      { transform: `translateX(4px) rotate(${DIRS[robot.dir].angle}deg)` },
      { transform: `translateX(0) rotate(${DIRS[robot.dir].angle}deg)` }
    ], { duration: 300, easing: 'ease-in-out' });
  }

  function onMissionComplete() {
    const robotEl = document.getElementById('robot');
    robotEl.classList.add('success-anim');
    setTimeout(() => robotEl.classList.remove('success-anim'), 800);
    
    const banner = document.getElementById('success-banner');
    const msg = document.getElementById('success-msg');
    
    if (currentLevel === 3) {
      msg.textContent = 'Все уровни пройдены! Вы — настоящий программист роботов!';
      banner.querySelector('.btn-next').textContent = '🏆 Пройти заново';
    } else {
      msg.textContent = `Уровень ${currentLevel} пройден. Готовы к следующему?`;
      banner.querySelector('.btn-next').textContent = 'Следующий уровень →';
    }
    
    banner.classList.add('show');
    isRunning = false;
    setControlsEnabled(true);
    updateStatus('успех');
  }

  function nextLevel() {
    document.getElementById('success-banner').classList.remove('show');
    if (currentLevel < 3) {
      setLevel(currentLevel + 1);
    } else {
      setLevel(1);
    }
  }

  function setControlsEnabled(enabled) {
    document.querySelectorAll('.cmd-btn, .action-btn, .level-btn').forEach(b => {
      b.disabled = !enabled;
    });
  }

  // ===== СТАТУС И ЛОГИ =====
  function updateStatus(statusText) {
    document.getElementById('stat-pos-val').textContent = `${robot.x},${robot.y}`;
    document.getElementById('stat-dir-val').textContent = DIRS[robot.dir].arrow;
    document.getElementById('stat-cargo-val').textContent = robot.carrying ? 'да ✓' : 'нет';
    document.getElementById('stat-status-val').textContent = statusText || 'готов';
  }

  function highlightStatus(id) {
    const el = document.getElementById(id);
    el.classList.add('highlight');
    setTimeout(() => el.classList.remove('highlight'), 500);
  }

  function log(msg, type = 'info') {
    const area = document.getElementById('log-area');
    const line = document.createElement('p');
    line.className = `log-line ${type}`;
    line.textContent = `> ${msg}`;
    area.appendChild(line);
    area.scrollTop = area.scrollHeight;
  }

  function clearLog() {
    document.getElementById('log-area').innerHTML = '';
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  // ===== УПРАВЛЕНИЕ С КЛАВИАТУРЫ =====
  function setupKeyboard() {
    document.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      if (isRunning) {
        if (e.key === 'Escape') {
          location.reload();
        }
        return;
      }
      
      switch(e.key) {
        case 'ArrowUp':
          e.preventDefault();
          addCommand('forward');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          addCommand('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          addCommand('right');
          break;
        case 'Enter':
          e.preventDefault();
          runProgram();
          break;
        case 'Backspace':
        case 'Delete':
          e.preventDefault();
          removeLastCommand();
          break;
        case 'Escape':
          resetLevel();
          break;
      }
    });
  }

  // Восстановление темы при возврате на страницу уже обрабатывается в base.js
