const toFa = value => String(Math.round(Number.isFinite(Number(value)) ? Number(value) : 0))
  .replace(/[0-9]/g, digit => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const clampPercent = value => Math.max(0, Math.min(100, Number(value) || 0));

export class HUD {
  constructor(root = document) {
    for (const id of ["speed", "gear", "score", "nitro", "heat", "toast"]) {
      this[id] = root.getElementById(id);
    }
  }

  update(state) {
    if (!state) return;

    const speed = Math.max(0, Number(state.speed) || 0);
    const gear = Math.max(1, Math.min(7, Math.floor(speed / 10) + 1));
    if (this.speed) this.speed.textContent = toFa(speed * 3.6);
    if (this.gear) this.gear.textContent = toFa(gear);
    if (this.score) this.score.textContent = toFa(state.score);
    if (this.nitro) this.nitro.style.width = clampPercent(state.nitro) + "%";
    if (this.heat) this.heat.style.width = clampPercent(state.heat) + "%";
  }

  say(message) {
    if (this.toast) this.toast.textContent = String(message ?? "");
  }
}
