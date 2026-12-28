import {cotton} from './shirting.js'
import {createPeopleGarmentMaterial} from '../../vendor/viewer/src/lake-city/people-kit.js'

// These are weights in the tailored mesh, before skeletal deformation.
// The shoulder drape, border and woven body share one deforming surface.
const colours={
 Neil:['#8eafca','#846a54','#e4b96e'],school:['#bddbf0','#203558','#ac3946'],
 Ira:['#a63a42','#283951','#edc286'],Zoya:['#156552','#293c44','#f5ce8e'],
 formal:['#9eafba','#3c4545','#d3c59f'],
 NeilKurta:['#91bdd6','#e7dac3','#d7b876'],RohanKurta:['#334662','#ded4c6','#cdb58d'],
 DevrajKurta:['#263c59','#bcad97','#b5a273'],handloom:['#7e4057','#572c41','#dfad74'],
 emerald:['#125749','#0b433e','#e9bd79'],Rohan:['#376b64','#303746','#d5c8ab'],
 Sen:['#7c435a','#422f52','#d09a72'],Ananya:['#b96d70','#974d5b','#ffce93'],
 Meera:['#146e76','#254657','#d7af71'],Devraj:['#334358','#282c3a','#c29358'],
 Nani:['#444979','#272744','#f1cf8e'],Aarav:['#efe3ca','#cdbd9d','#c69d69'],
 jacket:['#486271','#30353e','#c5a473']
}
export function wardrobe(a,occasion='daily'){
 if(!a.outfits)return
 const selected=a.outfits.some(o=>o.userData.wear===occasion)?occasion:'daily'
 for(const o of a.outfits)o.visible=o.userData.wear===selected
}
export function tailor(o,name){
 const kind=o.material.name
 const [choice,occasion]={
 garment_school_boy:['school','school'],
 garment_lehenga:['emerald','festival'],
 garment_sober_jacket:name==='Aarav'?['jacket','work']:[name,'daily'],
 garment_modern_shirt:name==='Aarav'?['formal','weekday']:[name,'daily'],
 garment_kurta_pyjama:name==='Aarav'?[name,'daily']:[name+'Kurta','festival'],
 garment_saree:name==='Sen'?['handloom','school']:[name,'daily']
 }[kind]||[name,'daily']
 o.userData.wear=occasion
 const [primary,accent,zari]=colours[choice]
 o.geometry.setAttribute('aPartMask',o.geometry.attributes.color)
 const silk=/saree|lehenga|kurti|dress/.test(kind)
 const daily=(name==='Neil'||name==='Rohan')&&occasion==='daily'
 const mat=createPeopleGarmentMaterial({primary,accent,zari,sheen:silk?.37:.16,roughness:silk?.65:.8,zariMetallic:silk?.47:.09})
 mat.name=kind
 const compile=mat.onBeforeCompile
 mat.onBeforeCompile=shader=>{
 compile(shader)
 shader.uniforms.embroidery={value:silk?(name==='Sen'?.24:.68):0}
 shader.uniforms.cutStyle={value:kind==='garment_boy_casual'?5:kind==='garment_kurta_pyjama'?4:kind==='garment_sober_jacket'?1:kind==='garment_modern_shirt'?2:kind==='garment_school_boy'?3:0}
 shader.uniforms.scaleToRig={value:1.81/({Neil:1.235,Aarav:1.79,Rohan:1.72,Devraj:1.68}[name]||1.81)}
 shader.fragmentShader=shader.fragmentShader.replace('uniform vec3 uZari;', 'uniform float cutStyle,scaleToRig,embroidery;\nuniform vec3 uZari;')
 .replace('diffuseColor.rgb = clamp(col, vec3(0.032), vec3(0.84));',`
 // A repeating six petal buti, filtered to a plain weave at street distance.
 vec2 bend=vClothPos.xz;
 float arc=atan(bend.x,bend.y+.00001)*max(.06,length(bend));
 float unroll=mix(vClothPos.x+vClothPos.z*.31,arc,1.-smoothstep(.73,.82,vClothPos.y));
 vec2 loom=vec2(unroll,vClothPos.y)*20.;
 loom.x += .5*mod(floor(loom.y),2.);
 vec2 petal=fract(loom)-.5;
 float edge=min(.34,max(.017,length(fwidth(loom))*.42));
 float flower=length(petal)-(.105+.043*cos(6.*atan(petal.y,petal.x+.00001)));
 float stitch=1.-smoothstep(.019,.019+edge,min(abs(flower),length(petal)));
 col=mix(col,uZari,embroidery*stitch*wR*(1.-smoothstep(.03,.27,edge)));
 // Tailoring is defined on the rest surface, so the seam can't slide
 // across a moving torso. Keep fine cuts sharp at the V and pocket.
 vec3 q=vClothPos*scaleToRig;
 float x=abs(q.x),y=q.y;
 // Soft woven folds under the arm and down to the waist.
 float fold=sin(86.*y+sin(12.*q.x)+18.*x)*sin(33.*y+9.*q.x);
 float cuff=1.-smoothstep(.018,.058,abs(y-1.27));
 float waist=1.-smoothstep(.046,.19,abs(y-1.087));
 col*=1.+.089*fold*waist-.089*cuff*step(.16,x);
 col*=1.-.085*smoothstep(.09,.185,x)*(1.-smoothstep(.18,.26,x));
 col*=1.-.18*smoothstep(1.43,1.52,y)*(1.-smoothstep(.072,.16,x));
 float seamAA=clamp(fwidth(q.x),.00055,.006);
 if(cutStyle>0. && y>.89 && q.z>.043 && x<.154){
 float width=(y-1.21)*.245;
 float shirt=1.-smoothstep(width-.002,width+.002,x);
 float seam=1.-smoothstep(.0001,.0001+seamAA,abs(x-.010));
 float offset=mod(y-1.24+.035,.07)-.035;
 float pearl=1.-smoothstep(.004,.005+seamAA,length(vec2(x,offset)));
 float collar=1.-smoothstep(.003,.003+seamAA,abs(y-1.502+min(x,.052)*1.28));
 float button=pearl*step(y,1.47)*step(1.,y);
 float thread=(sin(q.x*1900.)+sin(q.y*1885.))*.018;
 if(cutStyle<1.5){
 float lapel=smoothstep(1.135,1.24,y)*(1.-smoothstep(.025,.029,abs(x-width-.024)));
 vec3 linen=mix(uIvory*(1.-seam*.25),vec3(.96,.85,.71),button);
 vec3 jacket=uPrimary*(1.+.21*lapel-.31*seam*step(y,1.21));
 float pocket=(1.-smoothstep(.003,.005,abs(y-1.355-.09*q.x)))*step(.069,q.x)*step(q.x,.131);
 jacket=mix(jacket,uIvory,pocket);
 jacket=mix(jacket,uZari,button*(1.-step(1.205,y)));
 col=mix(jacket,linen,shirt)*(1.-collar*.26*step(x,.061)+thread);
 }else if(cutStyle<2.5){
 col=mix(col*(1.-seam*.32-collar*.19*step(x,.061)+thread),uIvory,button);
 float edge=abs(q.x-.087);
 float stitch=min(abs(edge-.038)+max(0.,abs(y-1.286)-.046),abs(y-1.333)+max(edge-.039,0.));
 col*=1.-.25*(1.-smoothstep(.0005,.0015+seamAA,stitch));
 }else if(cutStyle>4.5){
 float polo=smoothstep(1.30,1.31,y);
 float rib=step(1.467,y)+smoothstep(1.424,1.438,y)*step(x,.077);
 col=mix(col*(1.-polo*.24*seam+thread-.109*rib),uIvory,button*polo);
 }else if(cutStyle>3.5){
 float band=step(y,1.514)*step(1.245,y);
 col=mix(col*(1.-.22*seam*band),uZari,.79*button*band);
 }else if(y>1.36){
 float knot=1.-smoothstep(.018,.02,x+.15*(1.5-y));
 float tie=1.-smoothstep(.015,.017,x);
 float taper=smoothstep(1.46,1.465,y)*(1.-smoothstep(1.501,1.503,y));
 float tip=max(0.,.04-abs(x-.038));
 float fold=smoothstep(1.511-1.64*tip-.002,1.511-1.64*tip+.002,y);
 vec3 clothBase=mix(col,uPrimary,step(x,.072));
 clothBase=mix(clothBase,uAccent,max(taper*knot,tie*(1.-smoothstep(1.468,1.472,y))));
 col=mix(clothBase,mix(uPrimary,uIvory,.50),fold*step(x,.072))*(1.-.15*collar*step(x,.058));
 }
 }
 if(cutStyle>4.5&&x>.155){
 float line=abs(y-1.282);
 col=mix(col,uIvory,.55*(1.-smoothstep(.002,.003+seamAA,line)));
 }
 diffuseColor.rgb=clamp(col,vec3(.012),vec3(.86));`)
 if(daily)cotton(shader)
 }
 mat.customProgramCacheKey=()=>daily?'life-shirting-1':'life-woven-4'
 o.material=mat
}
