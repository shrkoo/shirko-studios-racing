export class Quality {
  constructor(renderer, shadowLight = null) {
    this.renderer = renderer;
    this.shadowLight = shadowLight;
    this.maxScale = Math.min(window.devicePixelRatio || 1, 1.25);
    this.minScale = 0.65;
    this.scale = this.maxScale;
    this.elapsed = 0;
    this.frames = 0;
    this.shadowsEnabled = renderer.shadowMap.enabled;
    this.renderer.setPixelRatio(this.scale);
  }

  update(deltaSeconds) {
    this.elapsed += deltaSeconds;
    this.frames += 1;

    if (this.elapsed < 2) return;

    const fps = this.frames / this.elapsed;
    let nextScale = this.scale;

    if (fps < 28) nextScale = Math.max(this.minScale, this.scale - 0.12);
    else if (fps > 48) nextScale = Math.min(this.maxScale, this.scale + 0.04);

    if (Math.abs(nextScale - this.scale) >= 0.005) {
      this.scale = nextScale;
      this.renderer.setPixelRatio(this.scale);
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    }

    // Shadows are more expensive than a small reduction in resolution.
    // Disable them under load, and restore them only after FPS recovers.
    const shouldEnableShadows = fps >= 46;
    const shouldDisableShadows = fps < 31;

    if (this.shadowsEnabled && shouldDisableShadows) {
      this.shadowsEnabled = false;
      this.renderer.shadowMap.enabled = false;
      if (this.shadowLight) this.shadowLight.castShadow = false;
    } else if (!this.shadowsEnabled && shouldEnableShadows) {
      this.shadowsEnabled = true;
      this.renderer.shadowMap.enabled = true;
      if (this.shadowLight) this.shadowLight.castShadow = true;
      this.renderer.shadowMap.needsUpdate = true;
    }

    this.elapsed = 0;
    this.frames = 0;
  }
}
