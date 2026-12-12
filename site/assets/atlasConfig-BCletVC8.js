import{j as c,V as Y,B as _,y as P,S as X,aj as Q,a6 as Z}from"./three-BcXA9Cvw.js";const h=(o,t=0,i=1)=>Math.min(i,Math.max(t,o)),ie=(o,t,i)=>o+(t-o)*i,J=(o,t,i)=>{const a=h((i-o)/(t-o));return a*a*(3-2*a)};function ae(o,t){const i=(o.x-t.x)/t.rx,a=(o.y-t.y)/t.ry,r=Math.sqrt(i*i+a*a);return 1-J(.2,1.05,r)}const K=`
  attribute vec3 color;
  attribute float aSeed;
  attribute float aOpacity;

  uniform float uTime;
  uniform float uAssembly;
  uniform float uPixelRatio;
  uniform float uRadius;
  uniform float uFocus;
  uniform float uMotion;
  uniform float uIntensity;
  uniform float uPointSize;
  uniform float uDrift;
  uniform vec2 uPointer;
  uniform vec2 uTrailMidPointer;
  uniform vec2 uTrailPointer;
  uniform vec2 uPointerDirection;
  uniform vec2 uViewport;
  uniform float uPointerActive;
  uniform float uScaleActive;
  uniform float uTrailActive;
  uniform float uHoverRadiusPx;
  uniform float uHoverAspect;
  uniform float uTrailAspect;
  uniform float uHoverMotion;
  uniform float uHoverDisplacePx;
  uniform float uHoverLens;
  uniform float uAmbientFloatPx;
  uniform float uAmbientFloatSpeed;
  uniform float uHoverSize;
  uniform float uHoverBrightness;
  uniform float uHoverOpacity;
  uniform float uStaticOnly;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vInteraction;
  varying float vHighlight;
  varying float vAssemblyGlow;

  float softEllipse(
    vec2 deltaPx,
    vec2 direction,
    float radiusPx,
    float aspect
  ) {
    vec2 tangent = vec2(-direction.y, direction.x);
    vec2 ellipticalDistance = vec2(
      dot(deltaPx, direction) / max(1.0, radiusPx),
      dot(deltaPx, tangent) / max(1.0, radiusPx * aspect)
    );
    float normalized = clamp(1.0 - length(ellipticalDistance), 0.0, 1.0);
    return normalized * normalized * (3.0 - 2.0 * normalized);
  }

  float softDistance(float distancePx, float radiusPx) {
    float normalized = clamp(1.0 - distancePx / max(1.0, radiusPx), 0.0, 1.0);
    return normalized * normalized * (3.0 - 2.0 * normalized);
  }

  void main() {
    vec4 baseMvPosition = modelViewMatrix * vec4(position, 1.0);
    vec4 baseClipPosition = projectionMatrix * baseMvPosition;
    vec2 particleUv = baseClipPosition.xy / max(0.0001, baseClipPosition.w) * 0.5 + 0.5;
    particleUv.y = 1.0 - particleUv.y;
    vec2 particlePx = particleUv * uViewport;
    float localAssembly = 1.0;
    if (uAssembly < 0.9999) {
      float revealOrder = fract(aSeed * 53.17 + 0.19);
      float revealStart = revealOrder * 0.84;
      float revealDuration = 0.10 + fract(aSeed * 19.37 + 0.41) * 0.08;
      localAssembly = smoothstep(
        revealStart,
        min(0.999, revealStart + revealDuration),
        uAssembly
      );
    }
    float assemblyGlow = pow(4.0 * localAssembly * (1.0 - localAssembly), 1.15);
    vec2 direction = normalize(uPointerDirection + vec2(0.0001));
    vec2 pointerDeltaPx = particlePx - uPointer * uViewport;
    float headFocus = softEllipse(
      pointerDeltaPx,
      direction,
      uHoverRadiusPx,
      uHoverAspect
    );
    vec2 trailMidPx = (uTrailMidPointer - uPointer) * uViewport;
    vec2 firstTrailVectorPx = trailMidPx;
    float firstTrailLengthSquared = max(
      0.001,
      dot(firstTrailVectorPx, firstTrailVectorPx)
    );
    float firstTrailProgress = clamp(
      dot(pointerDeltaPx, firstTrailVectorPx) / firstTrailLengthSquared,
      0.0,
      1.0
    );
    vec2 firstTrailDeltaPx = pointerDeltaPx
      - firstTrailVectorPx * firstTrailProgress;
    float firstTrailWidthPx = uHoverRadiusPx * mix(
      uHoverAspect * 0.96,
      uHoverAspect * 0.68,
      firstTrailProgress
    );
    float firstTrailFocus = softDistance(
      length(firstTrailDeltaPx),
      firstTrailWidthPx
    ) * uTrailActive * mix(0.96, 0.76, firstTrailProgress);

    vec2 trailEndPx = (uTrailPointer - uPointer) * uViewport;
    vec2 secondTrailVectorPx = trailEndPx - trailMidPx;
    float secondTrailLengthSquared = max(
      0.001,
      dot(secondTrailVectorPx, secondTrailVectorPx)
    );
    vec2 particleFromTrailMidPx = pointerDeltaPx - trailMidPx;
    float secondTrailProgress = clamp(
      dot(particleFromTrailMidPx, secondTrailVectorPx) / secondTrailLengthSquared,
      0.0,
      1.0
    );
    vec2 secondTrailDeltaPx = particleFromTrailMidPx
      - secondTrailVectorPx * secondTrailProgress;
    float secondTrailWidthPx = uHoverRadiusPx * mix(
      uHoverAspect * 0.7,
      uTrailAspect * 0.26,
      secondTrailProgress
    );
    float secondTrailFocus = softDistance(
      length(secondTrailDeltaPx),
      secondTrailWidthPx
    )
      * uTrailActive
      * 0.76
      * pow(1.0 - secondTrailProgress, 0.72);
    float trailFocus = 1.0
      - (1.0 - firstTrailFocus) * (1.0 - secondTrailFocus);
    float trailProgress = mix(
      firstTrailProgress * 0.46,
      0.46 + secondTrailProgress * 0.54,
      step(firstTrailFocus, secondTrailFocus)
    );
    float unifiedFocus = 1.0 - (1.0 - headFocus) * (1.0 - trailFocus * 0.88);
    float trailNearHead = trailFocus * pow(1.0 - trailProgress, 0.7);
    float scaleShape = 1.0 - (1.0 - pow(headFocus, 1.12))
      * (1.0 - pow(trailNearHead, 1.35) * 0.38);
    float motionShape = 1.0 - (1.0 - pow(headFocus, 0.78))
      * (1.0 - pow(trailNearHead, 1.18) * 0.22);
    float smoothFocus = unifiedFocus;
    float visibleInteraction = step(0.0, baseClipPosition.w) * (1.0 - uStaticOnly);
    float brightnessFocus = pow(unifiedFocus, 0.56)
      * uPointerActive
      * visibleInteraction;
    float scaleFocus = scaleShape * uScaleActive * visibleInteraction;
    float motionFocus = motionShape * uScaleActive * visibleInteraction;

    float deltaLength = max(1.0, length(pointerDeltaPx));
    vec2 awayDirection = pointerDeltaPx / deltaLength;
    vec2 tangentDirection = vec2(-awayDirection.y, awayDirection.x);
    float phase = uTime * (0.8 + uHoverMotion * 0.12)
      + particlePx.x * 0.018
      + particlePx.y * 0.012;
    float wave = sin(phase);
    float ambientPhase = uTime * uAmbientFloatSpeed
      * (0.76 + aSeed * 0.48)
      + particlePx.x * 0.012
      + particlePx.y * 0.006
      + aSeed * 6.28318;
    float ambientWave = sin(ambientPhase);
    float ambientSide = fract(aSeed * 23.71 + 0.31) * 2.0 - 1.0;
    vec2 ambientDirection = normalize(vec2(ambientSide * 0.52, 1.0));
    vec2 ambientFloatPx = ambientDirection
      * ambientWave
      * uAmbientFloatPx
      * uMotion
      * (0.78 + aSeed * 0.22);
    vec2 disturbanceDirection =
      awayDirection * (0.62 + wave * 0.12)
      + tangentDirection * wave * 0.22
      + direction * trailFocus * 0.18;
    vec2 flowDisturbancePx = disturbanceDirection
      * uHoverDisplacePx
      * motionFocus
      * uMotion
      * (0.92 + aSeed * 0.12);
    vec2 lensDisturbancePx = pointerDeltaPx
      * uHoverLens
      * pow(headFocus, 0.72)
      * uScaleActive
      * visibleInteraction
      * uMotion;
    vec2 disturbancePx = ambientFloatPx + flowDisturbancePx + lensDisturbancePx;

    vec4 mvPosition = baseMvPosition;
    gl_Position = baseClipPosition;
    gl_Position.xy += disturbancePx * 2.0 / uViewport * gl_Position.w;

    float distanceScale = clamp(5.5 / max(0.5, -mvPosition.z), 0.55, 2.8);
    float assemblySize = mix(0.28, 1.15, pow(localAssembly, 0.78));
    float starScale = mix(0.88, 1.16, aSeed);
    float breathing = 1.0
      + motionFocus * uMotion * (0.025 + aSeed * 0.025) * (0.5 + wave * 0.5);
    float hoverScale = (1.0 + scaleFocus * uHoverSize * (0.72 + aSeed * 0.28)) * breathing;
    gl_PointSize = uPixelRatio * uPointSize * assemblySize * starScale * distanceScale * hoverScale;

    vec3 paperGlow = vec3(0.96, 0.86, 0.72);
    vec3 baseColor = mix(color, paperGlow, 0.035);
    float highlightFactor = 0.82 + aSeed * 0.48;
    float highlightParticle = smoothstep(0.92, 0.99, aSeed);
    float pulseEnergy = 0.5 + wave * 0.5;
    float requestedBrightness = 1.0
      + brightnessFocus * uHoverBrightness * highlightFactor
      * (1.0 + pulseEnergy * motionFocus * uMotion * 0.14);
    float peakChannel = max(baseColor.r, max(baseColor.g, baseColor.b));
    float colorScale = max(1.0, min(requestedBrightness, 1.0 / max(0.001, peakChannel)));
    vec3 brightenedColor = baseColor * colorScale;
    float whiteSpark = highlightParticle
      * pow(smoothFocus, 0.9)
      * uPointerActive
      * (0.22 + pulseEnergy * 0.28);
    vColor = min(
      mix(brightenedColor, vec3(1.0), whiteSpark) * (1.0 + assemblyGlow * 0.65),
      vec3(1.0)
    );
    float baseAlpha = clamp(aOpacity * uIntensity, 0.28, 1.0);
    float opacityLift = clamp(brightnessFocus * uHoverOpacity * highlightFactor, 0.0, 1.0);
    float assemblyAlpha = pow(localAssembly, 1.65);
    vAlpha = mix(baseAlpha, 1.0, opacityLift) * assemblyAlpha;
    vInteraction = brightnessFocus;
    vHighlight = highlightParticle * brightnessFocus * (0.8 + pulseEnergy * 0.2);
    vAssemblyGlow = assemblyGlow * (0.85 + highlightParticle * 0.45);
  }
`,$=`
  varying vec3 vColor;
  varying float vAlpha;
  varying float vInteraction;
  varying float vHighlight;
  varying float vAssemblyGlow;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float distanceFromCenter = length(centered);
    if (distanceFromCenter > 0.5) discard;

    float crispDisc = 1.0 - smoothstep(0.38, 0.5, distanceFromCenter);
    float glowHalo = 1.0 - smoothstep(0.08, 0.5, distanceFromCenter);
    float glowStrength = clamp(
      vInteraction * 1.05 + vHighlight * 0.68 + vAssemblyGlow * 0.92,
      0.0,
      1.0
    );
    float enhancedShape = max(crispDisc, glowHalo * glowStrength);
    float alpha = vAlpha * enhancedShape;
    if (alpha < 0.025) discard;
    vec3 energizedColor = min(
      vColor * (1.0 + vInteraction * 0.42 + vHighlight * 0.42 + vAssemblyGlow * 0.55),
      vec3(1.0)
    );
    gl_FragColor = vec4(energizedColor, alpha);
    #ifdef PLY_LINEAR_COLOR
      #include <colorspace_fragment>
    #endif
  }
`;function S(o){const t=Math.sin(o*12.9898+78.233)*43758.5453;return t-Math.floor(t)}class oe{constructor({splat:t=null,pointGeometry:i=null,sceneRadius:a,mobile:r=!1,config:e={}}){this.splat=t,this.pointGeometry=i,this.sceneRadius=Math.max(.1,a),this.targetCount=r?e.mobileCount??24e3:e.desktopCount??52e3,this.intensity=e.intensity??1,this.pointSize=e.pointSize??2.2,this.drift=e.drift??.008,this.hoverRadiusPx=e.hoverRadiusPx??e.hoverRadius??140,this.hoverAspect=h(e.hoverAspect??.62,.2,1),this.trailAspect=h(e.trailAspect??.48,.15,1),this.hoverMotion=e.hoverMotion??8,this.hoverDisplacePx=e.hoverDisplacePx??14,this.hoverLens=h(e.hoverLens??.3,0,.75),this.ambientFloatPx=h(e.ambientFloatPx??0,0,3),this.ambientFloatSpeed=h(e.ambientFloatSpeed??.23,.05,1.5),this.hoverSize=e.hoverSize??1.8,this.hoverBrightness=e.hoverBrightness??2.4,this.hoverOpacity=e.hoverOpacity??.25,this.pointerFollow=Math.max(.01,e.pointerFollow??18),this.pointerAttack=Math.max(.01,e.pointerAttack??12),this.pointerRelease=Math.max(.01,e.pointerRelease??8.5),this.scaleAttack=Math.max(.01,e.scaleAttack??9.5),this.scaleRelease=Math.max(.01,e.scaleRelease??7),this.trailAttack=Math.max(.01,e.trailAttack??14),this.trailRelease=Math.max(.01,e.trailRelease??4.2),this.trailMaxLengthPx=Math.max(0,e.trailMaxLengthPx??64),this.trailSpeedForMax=Math.max(1,e.trailSpeedForMax??850),this.trailLengthAttack=Math.max(.01,e.trailLengthAttack??13),this.trailLengthRelease=Math.max(.01,e.trailLengthRelease??5.5),this.directionFollow=Math.max(.01,e.directionFollow??7.5),this.trailMidFollow=Math.max(.01,e.trailMidFollow??10.5),this.trailTurnFollow=Math.max(.01,e.trailTurnFollow??8),this.staticOnly=e.staticOnly===!0,this.assembleOnEnter=e.assembleOnEnter!==!1,this.densityMultiplier=Math.max(1,e.densityMultiplier??1),this.particleCapacity=e.particleCapacity??38e5,this.densitySpread=Math.max(0,e.densitySpread??.5),this.baseOpacity=h(e.baseOpacity??1,.1,1),this.reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches,this.pointerStrength=0,this.scaleStrength=0,this.trailStrength=0,this.trailLengthPx=0,this.pointerSpeed=0,this.pointerCurrent=new c(.5,.5),this.pointerTarget=new c(.5,.5),this.trailMidPointer=new c(.5,.5),this.trailMidTarget=new c(.5,.5),this.trailPointer=new c(.5,.5),this.trailTarget=new c(.5,.5),this.lastRawPointer=new c(.5,.5),this.pointerDirection=new c(1,0),this.pointerAngle=0,this.viewportSize=new c(1,1),this.wasPointerActive=!1,this.lastUpdateTime=null,this.count=0,this.points=null,this.material=null,this.geometry=null,this.create()}create(){if(this.pointGeometry){this.createFromPointGeometry();return}const i=[this.splat.packedSplats?.lodSplats,this.splat.extSplats?.lodSplats,this.splat.splats,this.splat.packedSplats,this.splat.extSplats,this.splat.context?.splats].find(n=>n?.getNumSplats?.()>0),a=i?.getNumSplats?.()??0;if(!a)throw new Error("The SPZ scene has no splats to sample.");const r=Math.min(a,Math.max(1,Math.round(this.targetCount))),e=Math.min(this.particleCapacity,Math.floor(r*this.densityMultiplier)),s=new Float32Array(e*3),x=new Float32Array(e*3),A=new Float32Array(e),w=new Float32Array(e),y=new Y;let p=0,f=0;const D=(n,d,v,b,m=null)=>{if(p>=e)return;const u=p*3;s[u]=n.x+(m?.x??0),s[u+1]=n.y+(m?.y??0),s[u+2]=n.z+(m?.z??0),x[u]=d.r,x[u+1]=d.g,x[u+2]=d.b,A[p]=b,w[p]=h(v,.1,1),p+=1};i.forEachSplat((n,d,v,b,m,u)=>{if(f>=r||p>=e)return;const R=Math.floor(f*a/r);if(n!==R)return;const C=Math.floor(f*this.densityMultiplier),E=Math.floor((f+1)*this.densityMultiplier),z=Math.max(1,E-C);D(d,u,m,S(n));for(let g=1;g<z&&p<e;g+=1){const H=S(n*1.731+g*97.13),k=S(n*2.417+g*57.79),L=S(n*3.193+g*31.47),O=H*Math.PI*2,M=k*2-1,l=Math.sqrt(Math.max(0,1-M*M)),F=Math.sqrt(L)*this.densitySpread;y.set(Math.cos(O)*l*v.x,M*v.y,Math.sin(O)*l*v.z),y.multiplyScalar(F).applyQuaternion(b),D(d,u,m*.76,S(n*4.913+g*13.37),y)}f+=1}),this.count=p,this.geometry=new _,this.geometry.setAttribute("position",new P(s,3)),this.geometry.setAttribute("color",new P(x,3)),this.geometry.setAttribute("aSeed",new P(A,1)),this.geometry.setAttribute("aOpacity",new P(w,1)),this.geometry.setDrawRange(0,this.count),this.createMaterialAndPoints()}createFromPointGeometry(){const t=this.pointGeometry.getAttribute("position"),i=this.pointGeometry.getAttribute("color");if(!t||!i||t.count!==i.count)throw new Error("The point-cloud scene requires matching position and color attributes.");this.count=t.count;const a=new Float32Array(this.count),r=new Float32Array(this.count);for(let e=0;e<this.count;e+=1)a[e]=S(e),r[e]=this.baseOpacity*(this.pointGeometry.getAttribute("opacity")?.getX(e)??1);this.geometry=this.pointGeometry,this.geometry.setAttribute("aSeed",new P(a,1)),this.geometry.setAttribute("aOpacity",new P(r,1)),this.geometry.setDrawRange(0,this.count),this.createMaterialAndPoints()}createMaterialAndPoints(){this.material=new X({defines:this.pointGeometry?{PLY_LINEAR_COLOR:1}:{},uniforms:{uTime:{value:0},uAssembly:{value:0},uPixelRatio:{value:Math.min(window.devicePixelRatio,1.75)},uRadius:{value:this.sceneRadius},uFocus:{value:0},uMotion:{value:this.reducedMotion||this.staticOnly?0:1},uIntensity:{value:h(this.intensity,0,2)},uPointSize:{value:this.pointSize},uDrift:{value:this.drift},uPointer:{value:new c(.5,.5)},uTrailMidPointer:{value:new c(.5,.5)},uTrailPointer:{value:new c(.5,.5)},uPointerDirection:{value:new c(1,0)},uViewport:{value:new c(1,1)},uPointerActive:{value:0},uScaleActive:{value:0},uTrailActive:{value:0},uHoverRadiusPx:{value:this.hoverRadiusPx},uHoverAspect:{value:this.hoverAspect},uTrailAspect:{value:this.trailAspect},uHoverMotion:{value:this.hoverMotion},uHoverDisplacePx:{value:this.hoverDisplacePx},uHoverLens:{value:this.hoverLens},uAmbientFloatPx:{value:this.ambientFloatPx},uAmbientFloatSpeed:{value:this.ambientFloatSpeed},uHoverSize:{value:this.hoverSize},uHoverBrightness:{value:this.hoverBrightness},uHoverOpacity:{value:this.hoverOpacity},uStaticOnly:{value:this.staticOnly?1:0}},vertexShader:K,fragmentShader:$,transparent:!0,blending:Q,depthTest:!0,depthWrite:!0,toneMapped:!1}),this.points=new Z(this.geometry,this.material),this.points.name=this.pointGeometry?"exhibition-hall-particle-field":"main-stage-particle-field",this.points.frustumCulled=!1,this.points.renderOrder=1e3}update(t,i,a,r){if(!this.material)return;const e=this.lastUpdateTime===null?1/60:h(t-this.lastUpdateTime,0,.05);this.lastUpdateTime=t;const s=!!(!this.staticOnly&&r?.active);if(s){const l=h(r.x),F=h(r.y);if(!this.wasPointerActive)this.pointerTarget.set(l,F),this.pointerCurrent.copy(this.pointerTarget),this.trailMidPointer.copy(this.pointerTarget),this.trailMidTarget.copy(this.pointerTarget),this.trailPointer.copy(this.pointerTarget),this.trailTarget.copy(this.pointerTarget),this.lastRawPointer.copy(this.pointerTarget),this.pointerSpeed=0,this.trailLengthPx=0;else{const N=(l-this.lastRawPointer.x)*this.viewportSize.x,G=(F-this.lastRawPointer.y)*this.viewportSize.y,I=Math.hypot(N,G),V=I/Math.max(.001,e),q=V>this.pointerSpeed?18:4.5,j=1-Math.exp(-q*e);if(this.pointerSpeed+=(V-this.pointerSpeed)*j,I>.25){const B=Math.atan2(G,N),W=Math.atan2(Math.sin(B-this.pointerAngle),Math.cos(B-this.pointerAngle)),U=1-Math.exp(-this.directionFollow*e);this.pointerAngle+=W*U,this.pointerDirection.set(Math.cos(this.pointerAngle),Math.sin(this.pointerAngle))}this.pointerTarget.set(l,F),this.lastRawPointer.copy(this.pointerTarget)}}else{const l=1-Math.exp(-4.5*e);this.pointerSpeed+=(0-this.pointerSpeed)*l}this.wasPointerActive=s;const x=1-Math.exp(-this.pointerFollow*e);this.pointerCurrent.lerp(this.pointerTarget,x);const A=s?h(this.pointerSpeed/this.trailSpeedForMax):0,w=1-(1-A)*(1-A),y=this.trailMaxLengthPx*w,p=y>this.trailLengthPx?this.trailLengthAttack:this.trailLengthRelease,f=1-Math.exp(-p*e);this.trailLengthPx+=(y-this.trailLengthPx)*f,this.trailMidTarget.set(this.pointerCurrent.x-this.pointerDirection.x*this.trailLengthPx*.46/this.viewportSize.x,this.pointerCurrent.y-this.pointerDirection.y*this.trailLengthPx*.46/this.viewportSize.y),this.trailTarget.set(this.pointerCurrent.x-this.pointerDirection.x*this.trailLengthPx/this.viewportSize.x,this.pointerCurrent.y-this.pointerDirection.y*this.trailLengthPx/this.viewportSize.y);const D=1-Math.exp(-this.trailMidFollow*e);this.trailMidPointer.lerp(this.trailMidTarget,D);const n=1-Math.exp(-this.trailTurnFollow*e);this.trailPointer.lerp(this.trailTarget,n);const d=(this.trailPointer.x-this.pointerCurrent.x)*this.viewportSize.x,v=(this.trailPointer.y-this.pointerCurrent.y)*this.viewportSize.y,b=Math.hypot(d,v);if(b>this.trailMaxLengthPx){const l=this.trailMaxLengthPx/b;this.trailPointer.set(this.pointerCurrent.x+d*l/this.viewportSize.x,this.pointerCurrent.y+v*l/this.viewportSize.y)}const m=(this.trailMidPointer.x-this.pointerCurrent.x)*this.viewportSize.x,u=(this.trailMidPointer.y-this.pointerCurrent.y)*this.viewportSize.y,R=this.trailMaxLengthPx*.58,C=Math.hypot(m,u);if(C>R){const l=R/C;this.trailMidPointer.set(this.pointerCurrent.x+m*l/this.viewportSize.x,this.pointerCurrent.y+u*l/this.viewportSize.y)}const E=s?1:0,z=s?this.pointerAttack:this.pointerRelease,g=1-Math.exp(-z*e);this.pointerStrength+=(E-this.pointerStrength)*g;const H=s?this.scaleAttack:this.scaleRelease,k=1-Math.exp(-H*e);this.scaleStrength+=(E-this.scaleStrength)*k;const L=s?w:0,O=L>this.trailStrength?this.trailAttack:this.trailRelease,M=1-Math.exp(-O*e);this.trailStrength+=(L-this.trailStrength)*M,!s&&this.pointerStrength<1e-4&&(this.pointerStrength=0),!s&&this.scaleStrength<1e-4&&(this.scaleStrength=0),!s&&this.trailStrength<1e-4&&(this.trailStrength=0),this.material.uniforms.uTime.value=this.staticOnly?0:t,this.material.uniforms.uAssembly.value=this.staticOnly||this.reducedMotion||!this.assembleOnEnter?1:i,this.material.uniforms.uFocus.value=this.staticOnly?0:h(a),this.material.uniforms.uPointer.value.copy(this.pointerCurrent),this.material.uniforms.uTrailMidPointer.value.copy(this.trailMidPointer),this.material.uniforms.uTrailPointer.value.copy(this.trailPointer),this.material.uniforms.uPointerDirection.value.copy(this.pointerDirection),this.material.uniforms.uPointerActive.value=this.pointerStrength,this.material.uniforms.uScaleActive.value=this.scaleStrength,this.material.uniforms.uTrailActive.value=this.trailStrength}setPixelRatio(t){this.material&&(this.material.uniforms.uPixelRatio.value=Math.min(t,1.75))}setViewport(t,i){this.viewportSize.set(Math.max(1,t),Math.max(1,i)),this.material?.uniforms.uViewport.value.copy(this.viewportSize)}destroy(){this.points?.removeFromParent(),this.geometry?.dispose(),this.material?.dispose(),this.points=null,this.geometry=null,this.material=null}}const T=Object.freeze({enabled:!0,desktopCount:12e5,mobileCount:12e5,intensity:1,pointSize:1.95,drift:25e-5,modelOpacity:0,staticOnly:!1,assembleOnEnter:!0,assemblyDurationMs:5200,autoRotate:!1,densityMultiplier:3.35,densitySpread:.72,ambientFloatPx:2.15,ambientFloatSpeed:.78,hoverRadiusPx:95,hoverAspect:.78,trailAspect:.56,hoverMotion:3,hoverDisplacePx:6.5,hoverLens:.38,hoverSize:1.9,hoverBrightness:2.3,hoverOpacity:.9,pointerFollow:26,pointerAttack:16,pointerRelease:5,scaleAttack:14,scaleRelease:5,trailAttack:14,trailRelease:3.1,trailMaxLengthPx:180,trailSpeedForMax:760,trailLengthAttack:13,trailLengthRelease:5.5,directionFollow:7.5,trailMidFollow:10.5,trailTurnFollow:5.2}),ee={title:"YONGQINGFANG SOUND ATLAS",chineseTitle:"Yongqingfang Sound Atlas",subtitle:"A DIGITAL ARCHIVE OF PLACE, MEMORY AND SOUND",introDuration:2200,status:{available:{symbol:"●",label:"ARCHIVED / AVAILABLE"},archived:{symbol:"●",label:"ARCHIVED"},collecting:{symbol:"◐",label:"COLLECTING"},unrecorded:{symbol:"○",label:"UNRECORDED"}},locations:[{id:"cantonese-opera-museum",number:"01",name:"CANTONESE OPERA ART MUSEUM",shortName:"CANTONESE OPERA",nameCN:"Cantonese Opera Art Museum",subtitle:"Stage, costume and the echo of water",description:"The stage and the sounds of the garden come together beneath the eaves. Begin at the main stage.",status:"available",visualStyle:"opera",scenes:[{id:"main-stage",number:"01",name:"MAIN STAGE",nameCN:"Main Stage",type:"particle",status:"available",thumbnail:"/assets/yueju-stage.png",renderMode:"gaussian-splat",splatFile:"/assets/main-stage.spz",splatCount:776528,splatView:{azimuth:-1.45,elevation:.08},particleEffect:T,fallbackMode:"particle",particleImage:"/assets/yueju-stage.png",sourceImage:"/assets/yueju-stage.png",interactionMode:"region",audio:{id:"main-stage",enabled:!0,ambientAudio:"/audio/main-stage-processed-04.wav",loop:!0,loopCrossfadeSeconds:.9,gainDb:10,masterGain:.8,outputLevel:.84,relativePosition:[0,0,0],orientation:[-1,0,.12],right:[.12,0,1],emitterWidthScale:.52,panningModel:"HRTF",distanceModel:"inverse",refDistanceScale:.95,maxDistanceScale:11,rolloffFactor:.82,directionFloor:.36,directionExponent:1.25,sourceDirectionFloor:.38,coneInnerAngle:105,coneOuterAngle:255,coneOuterGain:.34,occludedFrequency:2400,directFrequency:18e3,gainSmoothing:.16,pointerFocusBoostDb:8,pointerFocusRadiusPx:158,pointerFocusAttack:7.2,pointerFocusRelease:2.8,distanceVolume:{enabled:!0,nearScale:.8,farScale:4.8,floor:.34,exponent:1.08,smoothing:.2}},additionalAudio:[{id:"left-forest",enabled:!0,playbackMode:"random-delay",randomAudio:["/audio/main-stage-bird-01.wav","/audio/main-stage-bird-02.wav","/audio/main-stage-bird-03.wav","/audio/main-stage-bird-04.wav","/audio/main-stage-bird-05.wav","/audio/main-stage-bird-06.wav","/audio/main-stage-bird-07.wav","/audio/main-stage-bird-08.wav"],randomDelaySeconds:{min:1.6,max:5.8,initialMin:.5,initialMax:2.5},gainDb:6,masterGain:.8,outputLevel:.74,relativePosition:[.03,.04,-.62],orientation:[-1,0,.72],right:[.72,0,1],emitterWidthScale:.4,panningModel:"HRTF",distanceModel:"inverse",refDistanceScale:.72,maxDistanceScale:9,rolloffFactor:.95,directionFloor:.4,directionExponent:1.2,sourceDirectionFloor:1,coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:1,occludedFrequency:17e3,directFrequency:18e3,gainSmoothing:.18,pointerFocusBoostDb:8.5,pointerFocusRadiusPx:165,pointerFocusAttack:7.4,pointerFocusRelease:2.7,distanceVolume:{enabled:!0,nearScale:.65,farScale:4.2,floor:.28,exponent:1.12,smoothing:.22}},{id:"water-drops",enabled:!0,playbackMode:"random-delay",randomAudio:["/audio/main-stage-water-drop-1.wav","/audio/main-stage-water-drop-2.wav"],randomDelaySeconds:{min:1.35,max:4.8,initialMin:.45,initialMax:2.1},gainDb:24,masterGain:.8,outputLevel:.86,relativePosition:[-.34,-.38,0],orientation:[-1,0,.12],right:[.12,0,1],emitterWidthScale:.26,panningModel:"HRTF",distanceModel:"inverse",refDistanceScale:.52,maxDistanceScale:7.5,rolloffFactor:1.05,directionFloor:.42,directionExponent:1.3,sourceDirectionFloor:1,coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:1,occludedFrequency:18e3,directFrequency:18e3,gainSmoothing:.14,pointerFocusBoostDb:9,pointerFocusRadiusPx:150,pointerFocusAttack:8,pointerFocusRelease:3,distanceVolume:{enabled:!0,nearScale:.45,farScale:3.8,floor:.24,exponent:1.18,smoothing:.18}},{id:"lake-water",enabled:!0,ambientAudio:"/audio/main-stage-lake-water.wav",loop:!0,loopCrossfadeSeconds:1.5,gainDb:12,masterGain:.8,outputLevel:.42,relativePosition:[-.38,-.4,0],orientation:[-1,0,.12],right:[.12,0,1],emitterWidthScale:.95,panningModel:"HRTF",distanceModel:"inverse",refDistanceScale:.66,maxDistanceScale:9.5,rolloffFactor:.9,directionFloor:.5,directionExponent:1.15,sourceDirectionFloor:1,coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:1,occludedFrequency:16e3,directFrequency:18e3,gainSmoothing:.22,pointerFocusBoostDb:5,pointerFocusRadiusPx:180,pointerFocusAttack:6,pointerFocusRelease:2.4,distanceVolume:{enabled:!0,nearScale:.55,farScale:4.8,floor:.2,exponent:1.05,smoothing:.25}},{id:"audience-right",enabled:!0,ambientAudio:"/audio/main-stage-audience-right.wav",loop:!0,loopCrossfadeSeconds:1.2,gainDb:28,masterGain:.8,outputLevel:.72,relativePosition:[-.72,-.05,.58],orientation:[1,0,-.12],right:[.12,0,1],emitterWidthScale:.68,panningModel:"HRTF",distanceModel:"inverse",refDistanceScale:.62,maxDistanceScale:8.5,rolloffFactor:.92,directionFloor:.38,directionExponent:1.28,sourceDirectionFloor:1,coneInnerAngle:360,coneOuterAngle:360,coneOuterGain:1,occludedFrequency:17e3,directFrequency:18e3,gainSmoothing:.18,pointerFocusBoostDb:8.5,pointerFocusRadiusPx:170,pointerFocusAttack:7,pointerFocusRelease:2.6,distanceVolume:{enabled:!0,nearScale:.55,farScale:4.4,floor:.26,exponent:1.08,smoothing:.22}}],objects:[{id:"stage",name:"STAGE",region:{x:.53,y:.51,rx:.31,ry:.29},gain:.08,objectAudio:null},{id:"performer",name:"PERFORMER",region:{x:.46,y:.65,rx:.065,ry:.18},gain:.15,objectAudio:null},{id:"water",name:"WATER",region:{x:.51,y:.91,rx:.43,ry:.16},gain:.11,objectAudio:null},{id:"left-garden",name:"LEFT GARDEN",region:{x:.16,y:.53,rx:.24,ry:.35},gain:.1,objectAudio:null},{id:"right-garden",name:"RIGHT GARDEN",region:{x:.84,y:.53,rx:.24,ry:.35},gain:.1,objectAudio:null}]},{id:"main-exhibition-room",number:"02",name:"EXHIBITION HALL",nameCN:"Exhibition Hall",thumbnail:"/assets/exhibition-hall-preview.jpg",previewDescription:"Explore costumes, instruments, and objects while listening to the sounds of Cantonese opera.",type:"particle",status:"available",renderMode:"point-cloud",pointCloudFile:"/assets/exhibition-hall-v5-continuous.ply",pointCloudMobileFile:"/assets/exhibition-hall-v5-continuous-mobile.ply",pointCount:4694173,pointCountMobile:175e4,pointSizeScale:.0015,particleScreenSizeScale:.25,pointOpacity:.98,pointRotation:[0,0,0],firstPersonPosition:[0,-.22,.48],firstPersonTarget:[0,-.16,-.9],firstPersonWorldPosition:[0,.25,.38],firstPersonWorldTarget:[0,.28,-.7],floorHeight:0,walkableRadius:.66,particleEffect:{...T,hoverRadiusPx:64,hoverLens:.52,hoverSize:2.3,hoverBrightness:3.2,hoverDisplacePx:8},audio:{enabled:!1,ambientAudio:null},objects:[]}]},{id:"bruce-lee-home",number:"02",name:"BRUCE LEE ANCESTRAL HOME",shortName:"BRUCE LEE HOME",nameCN:"Bruce Lee Ancestral Home",subtitle:"Timber, footwork and disciplined silence",description:"Walk through the timber house and its courtyard, then climb the wooden stairs to the film gallery. The space was reconstructed from reference images. Audio is still being collected.",status:"available",visualStyle:"bruce",scenes:[{id:"natural-light-house",number:"01",name:"ANCESTRAL HOME",nameCN:"Ancestral Home",particleEffect:T,type:"particle",status:"available",renderMode:"walkthrough",walkthroughFile:"/assets/bruce-natural-v1/walkthrough.html",thumbnail:"/assets/bruce-natural-v1/preview.png",previewDescription:"Cross the timber hall and courtyard, then take the stairs to the film gallery to explore the sights and sounds of the ancestral home."}]},{id:"nearby-streets",number:"03",name:"NEARBY STREETS",shortName:"NEARBY STREETS",nameCN:"Nearby Streets",subtitle:"Type, metal and the grain of old streets",description:"Printing presses and street ambience beneath the arcades bring the scroll to its closing chapter.",status:"available",visualStyle:"street",scenes:[{id:"letterpress-shop",number:"01",name:"LETTERPRESS SHOP",nameCN:"Letterpress Workshop",type:"particle",status:"available",renderMode:"letterpress-model",thumbnail:"/assets/letterpress-panorama-preview.jpg",previewDescription:"Walk around five presses and discover wooden type and proof sheets among the type cases and composing tables.",panoramaSource:"/assets/letterpress-panorama-source.png",pointCloudFile:"/assets/letterpress-panorama-particles.ply",pointCloudMobileFile:"/assets/letterpress-panorama-particles-mobile.ply",pointCount:3e6,pointCountMobile:1e6,firstPersonWorldPosition:[0,0,0],firstPersonWorldTarget:[.81,-.05,-.59],walkableRadius:1.2,walkSpeed:.35,particleEffect:T,pointOpacity:.98,audio:{enabled:!1,ambientAudio:null},objects:[]},{id:"heritage-puzzle",number:"02",name:"YUEHUA ADORNMENTS",nameCN:"Heritage Puzzles",type:"particle",status:"available",renderMode:"yuehua-shop",thumbnail:"/experiments/yuehua-v10/preview.png",previewDescription:"Explore the Yuehua Adornments shop and see the crown, four bridal sedan chairs, and a palace model in the back room.",particleEffect:T,audio:{enabled:!1,ambientAudio:null},objects:[]}]}]};function re(o){return ee.locations.find(t=>t.id===o)??null}function se(o,t){if(!o)return null;if(o.id==="nearby-streets"&&t==="letterpress-panorama")return{...o.scenes.find(a=>a.id==="letterpress-shop"),id:t,nameCN:"Letterpress Shop · Panoramic Particles",renderMode:"point-cloud",previewDescription:"An immersive particle scene generated from a workshop panorama."};for(const i of o.scenes){if(i.id===t)return i;const a=i.scenes?.find(r=>r.id===t);if(a)return a}return null}export{oe as S,ee as a,se as b,h as c,ae as e,re as g,ie as l,T as m,J as s};
