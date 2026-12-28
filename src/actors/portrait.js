import {surfaceShader} from './complexion.js'
import * as T from 'three'

// All dimensions below are in millimetres in MakeHuman rest space.
// The fields are attached to the surface, including throughout a smile or a blink.
export function portrait(o,name,life=null,atlas=null){
 const m=o.material,base=m.onBeforeCompile,cache=m.customProgramCacheKey()
 const lead=!life&&(name==='Neil'||name==='Rohan')
 const salt=name==='Devraj'||name==='Nani',beard={Rohan:.54,companion:.44,Aarav:.88,Devraj:.81}[name]||0
 const rose=['Ananya','Sen','Meera','Nani'].includes(name)
 m.onBeforeCompile=(s,r)=>{
 base.call(m,s,r)
 if(lead)s.uniforms.uHasFaceMap.value=0
 s.uniforms.features={value:new T.Vector4(beard,Number(salt),rose?1:0,['Ananya','Nani','Meera'].includes(name)?1:0)}
 s.vertexShader=s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _portrait;varying vec3 metric;')
 .replace('#include <begin_vertex>', '#include <begin_vertex>\nmetric=_portrait*1000.;')
 if(life){
 s.uniforms.uBodyBase={value:new T.Color('#eed0b9')}
 s.uniforms.uSkinTint={value:m.color}
 s.uniforms.lifeDetails=life
 s.vertexShader=s.vertexShader.replace('attribute vec3 _portrait;','').replace('metric=_portrait','metric=position')
 s.fragmentShader=s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSkinTint,uBodyBase;uniform float lifeDetails;')
 }
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 metric;
 uniform vec4 features;
 float fineNoise(vec2 v){
 vec3 n=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
 n+=dot(n,n.yzx+33.33);return fract((n.x+n.y)*n.z);
 }
 float oval(vec2 d,vec2 radius){d/=radius;return exp(-dot(d,d));}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 if(${life?'lifeDetails>.5 && ':''}metric.y>1510. && metric.z< -40.){
 float x=abs(metric.x),y=metric.y;
 vec2 p=vec2(x,y);
 float alias=1.-smoothstep(.45,1.7,length(fwidth(metric)));
 float grain=alias*(fineNoise(floor(metric.xy+metric.z*vec2(.3,.23)))-.5);
 vec3 c=diffuseColor.rgb;
 // Soft skin transitions over the nose, cheeks, orbits and brow bone.
 float cheek=oval(p-vec2(42.,1636.),vec2(25.,16.));
 float socket=oval(p-vec2(30.,1666.),vec2(20.,11.));
 c*=vec3(1.)+vec3(.034,-.128,-.096)*cheek-vec3(.23,.27,.27)*socket+grain*.073;
 // Local occlusion remains visible when a character is lit mostly by sky.
 float bridge=oval(p-vec2(11.,1647.),vec2(6.,20.));
 float wing=oval(p-vec2(10.,1623.),vec2(5.,2.3));
 float under=oval(p-vec2(4.,1619.),vec2(14.,3.7));
 float valley=oval(p-vec2(3.,1611.),vec2(4.,6.));
 float chin=oval(p-vec2(2.,1584.),vec2(15.,3.7));
 float lid=oval(p-vec2(31.,1672.),vec2(18.,3.8));
 float eyes=oval(p-vec2(27.,1657.),vec2(20.,6.5));
 c*=1.-.12*bridge-.34*wing-.14*under-.13*valley-.23*chin-.265*lid-.08*eyes;
 c*=1.+.045*oval(p-vec2(0.,1641.),vec2(6.,19.))-.13*smoothstep(41.,77.,x);
 c*=1.-.21*(1.-smoothstep(1543.,1581.,y));
 c*=vec3(1.,.962,.95)+.063*grain;
 float brow=1690.+4.8*sin(.095*(x-13.))-max(0.,x-43.)*.39;
 float arch=exp(-pow(abs(y-brow)/3.55,2.))*smoothstep(9.,21.,x)*(1.-smoothstep(37.,55.,x));
 ${lead?'':'c*=1.-arch*(.81-.24*features.y+grain*.25);'}
 ${lead?`
 float warmth=oval(p-vec2(38.,1641.),vec2(24.,17.));
 c*=vec3(1.,.98,.98)+vec3(.03,-.085,-.063)*warmth;
 c*=1.-.24*oval(p-vec2(23.,1596.),vec2(3.3,2.9));
 c*=1.-.21*oval(p-vec2(15.,1627.),vec2(2.7,5.1));
 float crease=1671.2+4.3*cos((x-31.)*.087);
 float eyeFold=exp(-pow(abs(y-crease)/.95,2.))*smoothstep(11.,22.,x)*(1.-smoothstep(36.,52.,x));
 float soft=oval(p-vec2(33.,1654.+.0015*x*x),vec2(17.,1.34));
 c*=1.-.296*eyeFold-.073*soft;
 // Rim of the orbit and lower lid, interrupted by the tear duct.
 float eyeWidth=smoothstep(12.,21.,x)*(1.-smoothstep(38.,47.,x));
 float lowerLid=1662.3+.018*(x-29.)*(x-29.);
 float tear=eyeWidth*exp(-pow(abs(y-lowerLid)*1.34,2.));
 c+=vec3(.036,.024,.019)*tear;
 c*=1.-.101*eyeWidth*exp(-pow(abs(y-lowerLid+1.2)/1.13,2.));
 c*=1.-.14*oval(p-vec2(34.,1670.),vec2(14.,1.46));
 float ridge=1685.4+3.3*sin((x-20.)*.083)-.42*max(x-39.,0.)+.71*sin(metric.x*.09);
 float u=clamp((x-11.)/45.,0.,1.);
 float hairs=.65*sin(x*5.66-(y-ridge)*(.76+5.4*u)+cos(.77*x)*2.3)+.35*sin(6.4*x-3.*y+.7*sin(x));
 ridge+=.33*sin(.46*metric.x)+.14*sin(x*1.31);
 float density=smoothstep(9.,21.,x)*(1.-smoothstep(39.,58.,x))*(1.-smoothstep(1.25,5.95-2.27*u,abs(y-ridge)+.92*hairs));
 c=mix(c,vec3(.031,.019,.015),density*(.924+.101*hairs+.051*grain));
 c*=1.-.23*smoothstep(1697.,1739.,y)-.45*oval(p-vec2(9.,1621.6),vec2(3.44,1.64));
 c*=vec3(1.,.995,.984)+vec3(.021,-.08,-.069)*oval(p-vec2(0.,1629.),vec2(16.,8.));
 `:''}
 float age=oval(p-vec2(47.,1662.),vec2(15.,10.))*.12+oval(p-vec2(29.,1708.),vec2(38.,10.))*.062;
 c*=1.-features.y*age*(.9+sin((y+sin(x*.14))*1.22));
 // Recessed lip seam and a softly arched upper lip. No baked smile.
 float span=max(0.,1.-x*x/700.);
 float mid=1596.+.64*cos(x*.33)-.002*x*x;
 float line=y-mid;
 float top=span*(6.5+2.4*exp(-pow(abs(x-7.)*.17,2.)));
 float low=span*8.7;
 float rim=smoothstep(-low-2.,-low+1.2,line)*(1.-smoothstep(top-1.,top+1.8,line))*(1.-smoothstep(21.,27.,x));
 float seam=exp(-line*line/2.1)*(1.-smoothstep(21.,26.,x));
 vec3 skin=uBodyBase*uSkinTint;
 vec3 lip=skin*mix(vec3(.76,.48,.47),vec3(.74,.28,.35),features.z);
 lip*=mix(1.08,.79,smoothstep(-1.,2.,line));
 c=mix(c,lip,rim*${lead?'.28':'.88'});
 c*=1.-.57*seam;
 ${lead?`
 float lipFold=oval(p-vec2(6.,1593.),vec2(12.,1.64));
 c+=vec3(.031,.014,.012)*lipFold;
 c*=1.-.091*oval(p-vec2(3.,1603.-.6*cos(.41*x)),vec2(15.,2.15));
 c*=1.-.121*oval(p-vec2(26.,1595.),vec2(2.9,2.9));
 `:''}
 float side=smoothstep(25.,50.,x)*(1.-smoothstep(1577.+x*.59,1604.+x*.64,y));
 float beard=max(.65*side,1.-smoothstep(1563.+x*.31,1589.+x*.31,y));
 float tash=oval(p-vec2(11.,1609.-.17*x),vec2(14.,6.4));
 beard=max(beard,max(tash,smoothstep(51.,63.,x)*(1.-smoothstep(1625.,1666.,y))));
 float follicle=fineNoise(floor(vec2(metric.x+metric.z*.68,y+.24*metric.z)*1.85));
 float hair=features.x*clamp(beard*(.89+grain*.53+.67*alias*(follicle-.38))*(1.-rim),0.,1.)*smoothstep(1531.,1554.,y);
 c=mix(c,mix(vec3(.044,.034,.029),vec3(.24,.20,.16),features.y)*(.88+grain*.6),hair);
 float dotMask=1.-smoothstep(2.15,2.58,length(vec2(x,y-1696.)));
 diffuseColor.rgb=mix(c,vec3(.31,.012,.018),features.w*dotMask);
 ${lead?` }else if(metric.y<956. && abs(metric.x)>102.){
 float crease=exp(-pow(abs(metric.y-850.+.054*metric.z)*.093,2.))+.7*exp(-pow(abs(metric.y-808.)*.136,2.));
 // Nail beds on the outside of the curled fingertips, in bind space.
 vec2 tip=vec2(abs(metric.x),metric.z);
 vec2 nail=tip.y< -57.?vec2(146.,-75.):tip.y< -25.?vec2(138.,-39.):tip.y<0.?vec2(139.,-12.):vec2(154.,10.);
 float bed=length((tip-nail)/vec2(7.,5.2));
 float polish=(1.-smoothstep(.78,1.1,bed))*(1.-smoothstep(817.,823.,metric.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.843,.52,.427),.67*polish);
 float seam=exp(-pow(abs(metric.y-921.)*.24,2.));
 float finger=1.-smoothstep(811.,850.,metric.y);
 diffuseColor.rgb*=vec3(1.,.992,.974)+vec3(-.025,-.131,-.098)*crease-.09*seam-.065*finger;
 `:''}
 }
 `)
 if(lead)surfaceShader(s,atlas,name==='Neil')
 }
 m.customProgramCacheKey=()=>cache+(lead?'-brothers-1':life?'-player-detail-1':'-life-head-5')
 m.needsUpdate=true
}
export function eyelashes(o,name){
 const strong=['Ananya','Meera','Sen'].includes(name)
 const m=new T.MeshStandardMaterial({color:0x2c1918,transparent:true,depthWrite:false,opacity:strong?.82:['Neil','Rohan'].includes(name)?.43:.53,roughness:.74})
 // Lash atlas strips are several millimetres wide. Fade the outer edge
 // and break the sheet into individual fibres, leaving a soft lower lid.
 m.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 tuft;').replace('#include <begin_vertex>','#include <begin_vertex>\ntuft=uv;')
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 tuft;').replace('#include <color_fragment>',`#include <color_fragment>
 diffuseColor.a*=.59+.39*sin(tuft.x*3450.+tuft.y*770.);`)
 }
 o.material=m;o.castShadow=false
}

// Artist details on the original controllable skeletons. Preserve their
// compressed maps, damp clothing, first-person hiding and Classic appearance.
export function players(city){
 const life={value:1}
 for(const [i,a] of city.avatars.entries()){
 portrait(a.skinMesh,i?'companion':'Rohan',life)
 const m=a.teeMesh.material,prior=m.onBeforeCompile,cache=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{
 prior.call(m,s,r)
 s.uniforms.lifeDetails=life
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float lifeDetails;')
 .replace('#include <color_fragment>',`#include <color_fragment>
 if(lifeDetails>.5){
 float u=abs(vRestPos.x),v=vRestPos.y;
 float edge=clamp(fwidth(u),.0008,.004);
 if(vRestPos.z<-.042 && v>1.347 && v<1.532 && u<.025){
 float tape=1.-smoothstep(.014,.015+edge,u);
 float roundel=length(vec2(u,mod(v-1.358,.05)-.025));
 float button=1.-smoothstep(.005,.006+edge,roundel);
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.27*tape),vec3(.66,.55,.39),button);
 }
 if(u>.166){
 float trim=1.-smoothstep(.003,.004+edge,abs(v-1.271));
 diffuseColor.rgb*=1.-.26*trim;
 }
 }`)
 }
 m.customProgramCacheKey=()=>cache+'-henley-1'
 m.needsUpdate=true
 }
 return value=>{life.value=value?0:1}
}
