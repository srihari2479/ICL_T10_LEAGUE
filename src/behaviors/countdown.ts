import type { Scope } from './scope';

const CONFIG = {
  targetDate: '2026-12-26T00:00:00+05:30',
  completeMessage: 'Registration is now open across Telangana and Andhra Pradesh. Register now to secure your spot.',
  invalidDateMessage: 'Official registration dates will be announced soon. Register now to be notified.',
};

export function initCountdown(scope: Scope) {
  const root = document.querySelector<HTMLElement>('[data-countdown]');
  if (!root) return;
  const units = {
    days: root.querySelector<HTMLElement>('[data-unit="days"]'),
    hours: root.querySelector<HTMLElement>('[data-unit="hours"]'),
    minutes: root.querySelector<HTMLElement>('[data-unit="minutes"]'),
    seconds: root.querySelector<HTMLElement>('[data-unit="seconds"]'),
  };
  const done = root.querySelector<HTMLElement>('[data-countdown-done]');
  const doneText = root.querySelector<HTMLElement>('[data-countdown-done-text]');
  const target = CONFIG.targetDate ? new Date(CONFIG.targetDate).getTime() : NaN;
  let timer: number | null = null;
  let finished = false;
  const pad = (n: number) => (n < 10 ? '0' + n : String(n));
  const put = (el: HTMLElement | null, v: string) => { if (el && el.textContent !== v) el.textContent = v; };

  function finish(msg: string) {
    finished = true;
    scope.clearTimeout(timer);
    (Object.keys(units) as (keyof typeof units)[]).forEach((k) => put(units[k], '00'));
    root!.classList.add('is-complete');
    if (doneText) doneText.textContent = msg;
    if (done) done.hidden = false;
  }
  function render() {
    const diff = target - Date.now();
    if (diff <= 0) return finish(CONFIG.completeMessage);
    const s = Math.floor(diff / 1000);
    put(units.days, pad(Math.floor(s / 86400)));
    put(units.hours, pad(Math.floor((s % 86400) / 3600)));
    put(units.minutes, pad(Math.floor((s % 3600) / 60)));
    put(units.seconds, pad(s % 60));
  }
  function loop() {
    render();
    if (!finished) timer = scope.setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
  }
  if (isNaN(target)) { finish(CONFIG.invalidDateMessage); return; }
  loop();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !finished) { scope.clearTimeout(timer); loop(); }
  }, { signal: scope.signal });
}
