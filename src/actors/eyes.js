import {MeshPhysicalMaterial,Vector3,DoubleSide} from 'three'
// Draw the iris on the actual moving globe. Coordinates stay bound to
// the eye during a glance, while the corneal reflection follows the light.
export function cornea(mesh,young){
 const m=new MeshPhysicalMaterial({name:'Iris and tear film',side:DoubleSide,clearcoat:.42,roughness:.24,clearcoatRoughness:.14,specularIntensity:.48})
 const centre=young?new Vector3(23.55,1156.2,5.29):new Vector3(30.45,1588.45,6.43)
 m.onBeforeCompile=s=>{
 s.uniforms.orbit={value:centre}
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 disc; uniform vec3 orbit;')
 .replace('#include <begin_vertex>','#include <begin_vertex>\ndisc=(position.xy*1000.-vec2(sign(position.x)*orbit.x,orbit.y))/orbit.z;')
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 disc;')
 .replace('#include <color_fragment>',`#include <color_fragment>
 float r=length(disc),aa=clamp(fwidth(r),.018,.29),az=atan(disc.y,disc.x+.0001);
 float fibre=.5+.22*sin(az*53.+r*6.)+.13*sin(az*109.)+.12*cos(az*139.-r*7.);
 vec3 brown=mix(vec3(.049,.019,.01),vec3(.166,.082,.034),fibre*(.6-.39*disc.y));
 brown=mix(brown,vec3(.019,.009,.006),smoothstep(.73,.98,r));
 brown=mix(vec3(.004,.002,.002),brown,smoothstep(.42-aa,.45+aa,r));
 vec3 white=vec3(.764,.852,.916)*(1.-.28*smoothstep(1.13,2.23,abs(disc.x)));
 diffuseColor.rgb=mix(brown,white,smoothstep(.96-aa,1.+aa,r))*(.92-.43*smoothstep(.06,.83,disc.y));
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float spot=1.-smoothstep(.051,.135+aa*.37,length(disc-vec2(-.29,.29)));
 float sky=1.-smoothstep(.14,.37,length((disc-vec2(.15,.41))*vec2(1.,3.6)));
 totalEmissiveRadiance+=vec3(.94,.93,.90)*(spot*1.33+.225*sky);
 `)
 }
 mesh.userData.skipDielectricSanitize=true;mesh.material=m;mesh.receiveShadow=false
}
