import{s as T}from"./surfaceScatter-ZNKw3j9T.js";import{V as r,B as R,y as C,S as _,ar as k,a6 as z}from"./three-BcXA9Cvw.js";const A={hall:[[.95,.65,.3],[.3,.67,.85],[.67,.47,.85]],house:[[.9,.67,.34],[.33,.7,.64],[.63,.52,.8]],workshop:[[1,.65,.25],[.28,.6,.73],[.69,.47,.67]],shop:[[1,.69,.36],[.33,.79,.79],[.77,.48,.76]]};function L(s,{profile:i="hall",unit:P=1,budget:M=6e3}={}){const e=s.material,n=e.vertexShader,c="vec4 baseClipPosition = projectionMatrix * baseMvPosition;",h="float highlightFactor = 0.82 + aSeed * 0.48;";if(!n.includes(c)||!n.includes(h))throw new Error("Could not locate the particle glow shader.");const v={value:1},t=A[i]||A.hall,U=i==="workshop"?"max(workshopPhoto,1.0-smoothstep(.0002,.00045,aWorkshopMotion))":i==="shop"?"1.0-smoothstep(.001,.0025,aSpatialMotion)":"0.0",F=i==="workshop"||i==="shop"?"1.0-smoothstep(.10,.22,position.y)":"0.0";Object.assign(e.uniforms,{uDreamStrength:v,uDreamUnit:{value:P},uDreamWarm:{value:new r(...t[0])},uDreamCool:{value:new r(...t[1])},uDreamRose:{value:new r(...t[2])}}),e.vertexShader=`uniform float uDreamStrength;uniform float uDreamUnit;uniform vec3 uDreamWarm;uniform vec3 uDreamCool;uniform vec3 uDreamRose;
`+n.replace(c,`
    float dreamDetail=${U};
    float dreamGround=${F};
    // A stable core plus a substantial reconstructed population. This is a
    // world-space volume, not a screen-space blur or a larger point sprite.
    vec3 dreamCell=floor(position/uDreamUnit*4.3);
    float dreamCluster=fract(sin(dot(dreamCell,vec3(17.17,39.71,83.13)))*43758.5453);
    float dreamLoose=smoothstep(.32,.70,aSeed)*(1.0-dreamDetail*.96);
    float dreamPhase=aSeed*62.83;
    vec3 dreamShift=vec3(sin(dreamPhase*1.13),sin(dreamPhase*2.17),cos(dreamPhase*1.79));
    vec3 dreamGroup=vec3(sin(dreamCluster*31.7),cos(dreamCluster*17.3),sin(dreamCluster*49.1));
    float dreamBreath=1.0+.20*sin(uTime*.24+dreamCluster*6.28)*uMotion;
    vec3 dreamOffset=(dreamGroup*.085+dreamShift*(.035+.20*pow(aSeed,3.0)))*dreamLoose*dreamBreath;
    dreamOffset+=vec3(sin(uTime*.25+dreamPhase),sin(uTime*.19+dreamPhase),cos(uTime*.21+dreamPhase))*.035*dreamLoose*uMotion;
    dreamOffset.y*=1.0-dreamGround*.97;
    dreamOffset.xz*=1.0-dreamGround*.72;
    baseMvPosition.xyz+=mat3(modelViewMatrix)*dreamOffset*uDreamUnit*uDreamStrength;
    ${c}
  `).replace(h,`
    // Broad light pools cross object boundaries; only a minority shimmer.
    float dreamField=.5+.5*sin(position.x/uDreamUnit*.63+position.z/uDreamUnit*.39+position.y/uDreamUnit*.71);
    vec3 dreamTint=mix(uDreamCool,uDreamWarm,dreamField);
    dreamTint=mix(dreamTint,uDreamRose,.16*(.5+.5*sin(position.z/uDreamUnit*.61)));
    float dreamLuma=dot(baseColor,vec3(.2126,.7152,.0722));
    float dreamAmount=(.42+.26*dreamField)*(1.0-dreamDetail*.80)*uDreamStrength;
    // Separate neighbouring grains chromatically rather than preserving a
    // uniformly painted polygon. Keep dark iron dark against luminous walls.
    dreamTint=mix(dreamTint,mix(uDreamCool,uDreamRose,step(.81,aSeed)),.36*dreamLoose);
    baseColor=mix(baseColor,dreamTint*(.045+pow(max(.0,dreamLuma),.82)*1.32),dreamAmount);
    baseColor*=mix(1.0,.72+.60*dreamCluster,uDreamStrength*(1.0-dreamDetail*.9));
    float dreamSpark=smoothstep(.976,.999,aSeed)*(.65+.35*sin(uTime*.67*uMotion+dreamPhase));
    baseColor+=dreamTint*dreamSpark*.32*uDreamStrength*(.25+.75*smoothstep(.015,.3,dreamLuma));
    ${h}
  `),e.needsUpdate=!0;const f=s.geometry.getAttribute("position"),g=s.geometry.getAttribute("aReferencePosition")||f,m=Math.min(M,Math.max(600,Math.floor(f.count/400))),b=new Float32Array(m*3),D=new Float32Array(m);for(let a=0;a<m;a++){const w=T(a+49217),x=w%f.count;b.set([g.getX(x),g.getY(x),g.getZ(x)],a*3),D[a]=T(w^14251)/4294967296}const l=new R;l.setAttribute("position",new C(b,3)),l.setAttribute("aSeed",new C(D,1));const u=e.uniforms.uShopDepth||e.uniforms.uVisibilityDepth,d=e.uniforms.uShopPlanes||e.uniforms.uCameraPlanes,S={uTime:e.uniforms.uTime,uAssembly:e.uniforms.uAssembly,uPixelRatio:e.uniforms.uPixelRatio,uMotion:e.uniforms.uMotion,uFloat:e.uniforms.uAmbientFloatPx,uStrength:v,uUnit:{value:P},uWarm:{value:new r(...t[0])},uCool:{value:new r(...t[1])},uRose:{value:new r(...t[2])}};u&&d&&(S.uDepth=u,S.uPlanes=d);const y=new _({uniforms:S,transparent:!0,depthTest:!0,depthWrite:!1,blending:k,toneMapped:!1,vertexShader:`attribute float aSeed;uniform float uTime,uAssembly,uPixelRatio,uMotion,uFloat,uStrength,uUnit;uniform vec3 uWarm,uCool,uRose;varying vec3 vTint;varying float vAlpha;
      ${u&&d?"uniform sampler2D uDepth;uniform vec2 uPlanes;":""}
      void main(){
        float phase=aSeed*62.83;
        float gather=.65+.35*sin(uTime*.18+phase*.11);
        vec3 flow=vec3(sin(phase+uTime*.19),sin(phase*1.7+uTime*.26),cos(phase*.83+uTime*.17));
        // A smaller population occupies the air around objects, rather than
        // tracing every cabinet edge. Culling uses its actual moving position.
        float airy=step(.72,aSeed);
        vec3 p=position+flow*(.035+.20*aSeed+.55*airy)*uUnit*gather*uMotion*clamp(uFloat/2.15,0.,1.);
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        ${u&&d?`vec3 ndc=gl_Position.xyz/gl_Position.w;
        float d=texture2D(uDepth,ndc.xy*.5+.5).r;
        float visibleZ=uPlanes.x*uPlanes.y/((uPlanes.y-uPlanes.x)*d-uPlanes.y);
        if(mv.z<visibleZ-.04||gl_Position.w<=0.){gl_Position=vec4(2.);gl_PointSize=0.;vAlpha=0.;vTint=vec3(0.);return;}`:""}
        gl_PointSize=clamp(uPixelRatio*(1.3+4.8*pow(aSeed,5.))*clamp(uUnit*3./max(uUnit*.5,-mv.z),.7,1.3),1.,8.);
        vTint=mix(uWarm,uCool,step(.55,aSeed));vTint=mix(vTint,uRose,smoothstep(.85,1.,aSeed));
        vTint=mix(vTint,vec3(1.),.22*airy);
        float pulse=.25+.75*pow(.5+.5*sin(uTime*(.4+aSeed*.4)*uMotion+phase),2.);
        vAlpha=pulse*.82*smoothstep(aSeed*.7,min(.999,aSeed*.7+.25),uAssembly)*uStrength;
      }`,fragmentShader:`varying vec3 vTint;varying float vAlpha;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float shape=exp(-r*r*15.)+.16*exp(-r*r*4.);gl_FragColor=vec4(vTint,min(1.,shape*vAlpha));#include <colorspace_fragment>
}`.replace(";#include",`;
#include`)}),o=new z(l,y);o.name="Soft Floating Particles",o.frustumCulled=!1,s.points.add(o);let p=!0;return{points:o,count:m,get enabled(){return p},setEnabled(a){p=!!a,v.value=p?1:0,o.visible=p},destroy(){o.removeFromParent(),l.dispose(),y.dispose(),e.vertexShader=n,e.needsUpdate=!0}}}export{L as a};
