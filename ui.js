let shadeState = false; // false = expanded, true = shaded

function injectUI() {
  const titleBar = document.createElement('div');
  titleBar.id = 'aether-title-bar';
  titleBar.innerHTML = `
    <span id="aether-title">AetherDraw</span>
    <div id="aether-btn-group">
      <button class="aether-btn" id="aether-shade-btn" data-tooltip="Shade">▼</button>
      <button class="aether-btn" id="aether-minimize-btn" data-tooltip="Minimize">−</button>
      <button class="aether-btn" id="aether-ontop-btn" data-tooltip="Always on Top">⬍</button>
      <button class="aether-btn" id="aether-close-btn" data-tooltip="Close">✕</button>
    </div>
  `;
  document.body.prepend(titleBar);

  const resizeHandle = document.createElement('div');
  resizeHandle.id = 'aether-resize-handle';
  document.body.appendChild(resizeHandle);

  document.getElementById('aether-shade-btn').addEventListener('click', () => {
    shadeState = !shadeState;
    const btn = document.getElementById('aether-shade-btn');
    btn.textContent = shadeState ? '▶' : '▼';
    window.electronAPI.toggleShade();
  });

  document.getElementById('aether-minimize-btn').addEventListener('click', () => {
    window.electronAPI.toggleMinimize();
  });

  document.getElementById('aether-ontop-btn').addEventListener('click', () => {
    window.electronAPI.toggleAlwaysOnTop();
  });

  document.getElementById('aether-close-btn').addEventListener('click', () => {
    window.electronAPI.close();
  });
}

injectUI();
