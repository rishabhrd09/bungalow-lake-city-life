import {Uniform} from 'three'
import {Effect,EffectAttribute,EffectPass} from 'postprocessing'

// Short focus pull for the tracking portraits. Sample the rendered depth
// of the city and reject any nearer silhouettes from the background disc.
export function trackingLens(viewer){
 const focus=new Uniform(1),amount=new Uniform(0)
 const effect=new Effect('Lake portrait',`
 uniform float focusMetres;
 uniform float aperture;
 float metres(const in float depth){
 return cameraNear*cameraFar/(cameraFar+depth*(cameraNear-cameraFar));
 }
 void mainImage(const in vec4 inputColor,const in vec2 uv,const in float depth,out vec4 outputColor){
 float d=metres(depth);
 float radius=aperture*smoothstep(.16,.94,1.-focusMetres/max(d,.01));
 if(radius<.00022){outputColor=inputColor;return;}
 vec3 sum=inputColor.rgb;
 float weights=1.;
 vec2 ray=vec2(1.,0.);
 for(int i=0;i<26;i++){
 ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
 vec2 pos=uv+ray*vec2(texelSize.x/texelSize.y,1.)*radius*sqrt((float(i)+.5)/26.);
 float distanceAtTap=metres(readDepth(pos));
 float w=smoothstep(focusMetres*1.16,focusMetres*1.45,distanceAtTap);
 sum+=w*texture2D(inputBuffer,pos).rgb;
 weights+=w;
 }
 outputColor=vec4(sum/weights,inputColor.a);
 }`,{attributes:EffectAttribute.DEPTH|EffectAttribute.CONVOLUTION,uniforms:new Map([['focusMetres',focus],['aperture',amount]])})
 const pass=new EffectPass(viewer.camera,effect)
 const composer=viewer.composer
 composer.addPass(pass,viewer.aoPass?2:1)
 return {set(metres,radius){focus.value=metres;amount.value=radius},dispose(){composer.removePass(pass);pass.dispose()}}
}
