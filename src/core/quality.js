export class Quality{
 constructor(renderer,shadowLight=null,onEffectsChange=null){this.renderer=renderer;this.shadowLight=shadowLight;this.onEffectsChange=onEffectsChange;this.maxScale=Math.min(window.devicePixelRatio||1,1.25);this.minScale=.65;this.scale=this.maxScale;this.elapsed=0;this.frames=0;this.shadowsEnabled=renderer.shadowMap.enabled;this.effectsEnabled=true;renderer.setPixelRatio(this.scale);}
 update(dt){this.elapsed+=dt;this.frames++;if(this.elapsed<2)return;const fps=this.frames/this.elapsed;let next=this.scale;
  if(fps<28)next=Math.max(this.minScale,this.scale-.12);else if(fps>48)next=Math.min(this.maxScale,this.scale+.04);
  if(Math.abs(next-this.scale)>=.005){this.scale=next;this.renderer.setPixelRatio(this.scale);this.renderer.setSize(window.innerWidth,window.innerHeight,false);}
  if(this.shadowsEnabled&&fps<31){this.shadowsEnabled=false;this.renderer.shadowMap.enabled=false;if(this.shadowLight)this.shadowLight.castShadow=false;}
  else if(!this.shadowsEnabled&&fps>=46){this.shadowsEnabled=true;this.renderer.shadowMap.enabled=true;if(this.shadowLight)this.shadowLight.castShadow=true;this.renderer.shadowMap.needsUpdate=true;}
  if(this.effectsEnabled&&fps<30){this.effectsEnabled=false;if(this.onEffectsChange)this.onEffectsChange(false);}
  else if(!this.effectsEnabled&&fps>42){this.effectsEnabled=true;if(this.onEffectsChange)this.onEffectsChange(true);}
  this.elapsed=0;this.frames=0;
 }
}
