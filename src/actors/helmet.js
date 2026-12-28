import * as T from 'three'
// Open-face hard shell, piping, padded lower sides, hinged visor and vents.
// Local coordinates use the head joint as anchor, face pointing along +Z.
export function helmet(parent,color=0x1d3544){
 const root=new T.Group()
 root.position.set(0,.071,.032);parent.add(root)
 const outer=new T.MeshPhysicalMaterial({color,metalness:.32,roughness:.3,clearcoat:.78,side:T.DoubleSide})
 const trim=new T.MeshStandardMaterial({color:0x191e23,roughness:.5,side:T.DoubleSide})
 const bright=new T.MeshStandardMaterial({color:0xe9dcb5,metalness:.44})
 const visor=new T.MeshPhysicalMaterial({color:0x203344,transparent:true,opacity:.8,roughness:.18,metalness:.3,clearcoat:1,side:T.DoubleSide})
 function piece(mat,start,length,phi,arc,size){
 const m=new T.Mesh(new T.SphereGeometry(1,40,24,start,length,phi,arc),mat)
 m.scale.set(...size);m.castShadow=true;root.add(m)
 return m
 }
 const pi=Math.PI,tau=2*pi
 piece(outer,0,tau,0,1.43,[.138,.143,.168])
 piece(outer,pi*.79,1.42*pi,1.425,.94,[.138,.143,.168])
 piece(trim,pi*.79,1.42*pi,2.31,.077,[.139,.144,.169])
 piece(visor,.05,pi-.1,1.33,.72,[.143,.149,.181])
 piece(trim,0,tau,1.36,.063,[.144,.148,.181])
 piece(bright,pi*.97,.12,0,2.31,[.139,.144,.169])
 for(const k of [-1,1]){
 const m=new T.Mesh(new T.CylinderGeometry(.019,.019,.014,24),trim)
 m.rotation.z=pi/2;m.position.set(.136*k,.005,.004);root.add(m)
 }
 return root
}
