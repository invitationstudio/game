export function createInput(onCamera) {
  const down = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.code.startsWith('Arrow')) e.preventDefault();
    if (e.code === 'KeyC' && !e.repeat) onCamera();
    down.add(e.code);
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => down.clear());

  const held = (a, b) => (down.has(a) || down.has(b) ? 1 : 0);
  return () => ({
    throttle: held('KeyW', 'ArrowUp'),
    brake: held('KeyS', 'ArrowDown'),
    steer: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
  });
}
