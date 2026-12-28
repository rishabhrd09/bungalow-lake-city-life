// The warp and weft are drawn in rest space, before the skinning pass.
// Filter detail at the projected pixel size for moving, distant figures.
export function cotton(shader){
 shader.fragmentShader=shader.fragmentShader.replace('uniform float cutStyle',`
 float selvedge(float n,float width,float pixel){
 float d=abs(fract(n+.5)-.5);
 return (1.-smoothstep(max(.0,width-pixel),width+pixel,d))*(1.-smoothstep(.26,.54,pixel));
 }
 uniform float cutStyle`).replace('float seamAA=clamp',`
 vec2 panel=vec2(q.x+.42*q.z*sign(q.x)*smoothstep(.094,.19,x),q.y);
 float yoke=smoothstep(.045,.138,wB);
 float shirtWeight=smoothstep(.29,.92,wR);
 panel.x+=.018*sin(13.*y+q.x*10.)*smoothstep(.108,.214,x);
 panel.y+=.0025*sin(24.*q.x+7.*q.z)*smoothstep(.025,.192,x);
 panel=mix(panel,mat2(.84,.54,-.54,.84)*panel,yoke);
 // Turn the sleeve pattern around the arm instead of projecting the
 // front stripes across its shoulder cap.
 float tube=atan(q.z-.015,max(.001,abs(q.x)-.182));
 float sleeveSide=smoothstep(.146,.19,x);
 float sleeveWarp=sign(q.x)*(.21+.058*tube);
 panel.x=mix(panel.x,sleeveWarp,sleeveSide);
 float broad=panel.x/.064,across=panel.y/.064;
 float uAA=max(.003,fwidth(broad)*.58),vAA=max(.003,fwidth(across)*.58);
 float vertical=selvedge(broad,.098,uAA);
 float crossLine=selvedge(across,.091,vAA);
 float check=selvedge(broad-.18,.012,uAA)+selvedge(across-.183,.012,vAA);
 float bright=selvedge(broad+.34,.028,uAA)+selvedge(across+.34,.03,vAA);
 float pick=selvedge(broad*3.,.047,3.*uAA);
 float fibers=(sin(4565.*panel.x)+.74*sin(4735.*panel.y+.32*sin(987.*panel.x)))*(1.-smoothstep(.00034,.0015,length(fwidth(panel))));
 float trouserFold=.095*cos(167.*y+27.*x+sin(q.z*53.))*exp(-pow(abs(y-.51)*8.,2.));
 col*=1.+trouserFold*wG;
 vec3 fabric=mix(col,uPrimary*(.98+.04*fold),yoke);
 if(cutStyle>4.5){
 // Indigo windowpane cotton, offset ivory overcheck.
 fabric*=vec3(1.)-vec3(.54,.44,.35)*(vertical+crossLine-.41*vertical*crossLine);
 fabric=mix(fabric,vec3(.035,.069,.104),.44*check);
 fabric=mix(fabric,vec3(.89,.838,.742),.35*bright);
 }else{
 // A fine slubbed stripe in the older brother's jade shirt.
 fabric*=1.-.093*vertical-.092*selvedge(3.*broad-.14,.06,3.*uAA);
 fabric=mix(fabric,vec3(.57,.73,.69),.26*pick);
 }
 float collarRoll=1.-smoothstep(.004,.016,abs(q.y-1.445-.56*max(0.,x-.07)));
 fabric*=1.+.041*fibers+.035*yoke-.23*(1.-yoke)*collarRoll*(1.-smoothstep(.062,.116,x))*step(.045,q.z);
 float topstitch=1.-smoothstep(.00035,.00095+fwidth(q.x),abs(x-.012));
 float dash=selvedge(q.y*213.,.32,.54*fwidth(q.y)*213.);
 float front=smoothstep(.055,.092,q.z);
 fabric*=1.+front*(.14*dash-.115)*topstitch;
 float endSleeve=1.-smoothstep(.001,.002+fwidth(y),abs(y-(cutStyle>4.5?1.28:1.228)));
 fabric*=1.-.31*endSleeve*smoothstep(.145,.173,x);
 col=mix(col,fabric,shirtWeight);
 float seamAA=clamp`).replace('diffuseColor.rgb=clamp(col,vec3(.012)',`
 if(front>.2 && y>1.02 && y<1.455){
 // Pearl button edge, recessed double stitch and contact shadow.
 vec2 at=vec2(q.x,mod(y-1.24+.035,.07)-.035);
 float edgeAA=min(.004,max(.00025,length(fwidth(q.xy))*.49));
 float lens=1.-smoothstep(.0043-edgeAA,.0052+edgeAA,length(at));
 float holes=1.-smoothstep(.00043,.00087+edgeAA,length(vec2(abs(at.x)-.00145,at.y)));
 float under=1.-smoothstep(.003,.0078+edgeAA,length(at+vec2(-.001,.0018)));
 col=mix(col*(1.-.59*under),uIvory*(.89-.46*holes+.14*at.y/.005),lens);
 }
 diffuseColor.rgb=clamp(col,vec3(.012)`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 cloth=vClothPos*scaleToRig;
 float hem=abs(cloth.x);
 float clothPixel=length(fwidth(cloth));
 float slub=.000049*(sin(cloth.y*3401.)+.79*sin((cloth.x+cloth.z*.22)*3802.))*(1.-smoothstep(.00072,.002,clothPixel));
 float lay=sin(cloth.y*123.+cloth.x*27.+sin(cloth.x*56.))*exp(-pow(abs(cloth.y-1.083)*6.,2.));
 float ridge=exp(-pow(abs(hem-.011)*450.,2.))*smoothstep(.058,.088,cloth.z);
 float relief=(slub+.0019*lay+.00064*ridge)*vClothMask.r;
 vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
 vec3 t1=cross(dp2,normal),t2=cross(normal,dp1);
 float ds=dot(dp1,t1);
 normal=normalize(normal-sign(ds)*(t1*dFdx(relief)+t2*dFdy(relief))/max(abs(ds),1e-9));
 `)
}
