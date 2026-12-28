import {TextureLoader,SRGBColorSpace,Color} from 'three'
const loader=new TextureLoader()
export async function faceSurface(name){
 if(!['Neil','Rohan'].includes(name))return null
 const image=await loader.loadAsync('./life/'+(name==='Neil'?'freckles':'complexion')+'.jpg')
 image.colorSpace=SRGBColorSpace;image.flipY=false;image.anisotropy=4
 return image
}

// Keep the white balance continuous across a cropped UV island by taking
// the colour relative to a neutral patch of cheek on each source material.
export function surfaceShader(s,texture,young){
 s.uniforms.detailAtlas={value:texture}
 s.uniforms.referenceSkin={value:new Color(young?0xeeb79a:0xe3996a)}
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 uniform sampler2D detailAtlas;
 uniform vec3 referenceSkin;
 float pores(vec2 p){
 vec3 n=fract(vec3(p.xyx)*vec3(.171,.137,.154));
 n+=dot(n,n.yzx+17.1);
 return fract((n.x+n.y)*n.z);
 }
 float poreField(vec2 p){
 vec2 cell=floor(p),u=fract(p);
 u=u*u*(3.-2.*u);
 return mix(mix(pores(cell),pores(cell+vec2(1.,0.)),u.x),
 mix(pores(cell+vec2(0.,1.)),pores(cell+vec2(1.)),u.x),u.y)-.5;
 }
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec2 surfaceUv=(vec2(vPkUv.x,1.-vPkUv.y)*2048.-vec2(1472.,512.))/vec2(576.,960.);
 vec3 region=texture2D(detailAtlas,clamp(surfaceUv,.002,.998)).rgb;
 float blendMask=smoothstep(1528.,1579.,metric.y)*(1.-smoothstep(1715.,1752.,metric.y))*(1.-smoothstep(-65.,-21.,metric.z));
 vec3 variation=clamp(region/referenceSkin,vec3(.089),vec3(1.42));
 float relative=dot(variation,vec3(.24,.64,.12));
 float contrast=mix(.84,.935,step(.01,features.x));
 float uvSize=length(fwidth(metric));
 float fade=1.-smoothstep(.44,1.49,uvSize);
 vec2 cells=vPkUv*2048.;
 float grainFine=poreField(cells*1.31)+poreField(cells*.48)*.48;
 float flush=poreField(cells*.075);
 // Individual layers for capillaries, the beard shadow and subtle
 // pigment clusters. Work in millimetres so none slide during a smile.
 vec2 facePos=vec2(abs(metric.x),metric.y);
 float beardAge=step(.01,features.x);
 float socketFalloff=oval(facePos-vec2(31.,1655.),vec2(21.,7.9));
 float cheekPlane=oval(facePos-vec2(41.,1637.),vec2(23.,15.));
 float lipMask=oval(facePos-vec2(4.,1596.),vec2(20.,6.5));
 float beardArea=smoothstep(1576.,1590.,metric.y)*(1.-smoothstep(1592.,1618.,metric.y))*smoothstep(22.,45.,facePos.x);
 float pigment=poreField(cells*.29)+.52*poreField(cells*.145);
 float roots=1.-smoothstep(.054,.205,length(fract(cells*1.49+vec2(grainFine,flush))-.5));
 float sunMarks=smoothstep(.32,.53,pigment)*cheekPlane*(1.-.48*beardAge);
 float vessels=oval(facePos-vec2(10.,1625.),vec2(10.,10.));
 float warmth=.37*cheekPlane+.25*vessels+.15*lipMask;
 vec3 mottling=vec3(.038,.012,-.014)*pigment+vec3(.055,-.037,-.04)*warmth;
 mottling-=vec3(.036,.058,.039)*socketFalloff;
 mottling-=vec3(.21,.30,.35)*sunMarks;
 mottling-=beardArea*vec3(.064,.047,.029)*beardAge*(.6+roots*fade*2.);
 diffuseColor.rgb*=1.+blendMask*mottling;
 float thin=oval(vec2(abs(metric.x)-71.,metric.y-1648.),vec2(13.,30.));
 diffuseColor.rgb*=mix(vec3(1.),mix(vec3(relative),variation,.68),contrast*blendMask);
 diffuseColor.rgb*=vec3(1.)+blendMask*(vec3(.042,.012,.014)*flush+vec3(.068,-.134,-.094)*thin+fade*grainFine*.077);
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float bridgeShine=oval(vec2(metric.x,metric.y-1641.),vec2(14.,26.));
 float vermilion=oval(vec2(metric.x,metric.y-1594.),vec2(22.,6.));
 roughnessFactor=clamp(roughnessFactor+blendMask*(.015-.16*bridgeShine-.19*vermilion+.13*grainFine*fade-.054*flush-.058*cheekPlane),.30,.67);
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 skinX=dFdx(-vViewPosition),skinY=dFdy(-vViewPosition);
 vec3 perpX=cross(skinY,normal),perpY=cross(normal,skinX);
 float det=dot(skinX,perpX);
 float heightMm=(.034*grainFine*fade+.113*relative+.022*pigment-.018*roots*fade*beardAge*beardArea)*.001;
 vec3 relief=perpX*dFdx(heightMm)+perpY*dFdy(heightMm);
 normal=normalize(normal-blendMask*sign(det)*relief/max(abs(det),1e-10));
 `).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 float grazing=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
 // Approximate the softer red-channel terminator on cheek and ear.
 // Only the main key contributes. Keep diffuse and glints independent.
 #if NUM_DIR_LIGHTS > 0
 float keyAngle=dot(normal,directionalLights[0].direction);
 float wrap=max(0.,(keyAngle+.36)/1.36)-max(0.,keyAngle);
 vec3 keyTint=directionalLights[0].color;
 reflectedLight.indirectDiffuse+=blendMask*diffuseColor.rgb*keyTint*vec3(.175,.066,.043)*wrap*(1.+.58*cheekPlane+thin);
 #endif
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*blendMask*vec3(.078,.044,.031)*(.24+grazing+thin*.9);
 reflectedLight.indirectSpecular+=blendMask*grazing*vec3(.024,.021,.018)*(.32+.68*cheekPlane+pigment*.18);
 `)
}
