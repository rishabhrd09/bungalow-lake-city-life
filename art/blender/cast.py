"""Build ten separately weighted Life rigs from the frozen CC0-based viewer topology."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from leads import features,cut_shirt
import bpy, json, re, base64, zlib, math
import numpy as np
from mathutils import Vector
root=Path(__file__).resolve().parents[2]
out=root/'content/life'
out.mkdir(parents=True,exist_ok=True)
# These rigs use separate eye parts, preceding the merged city population kit.
src=root/'checkpoints/50f914742180/viewer/src'
def unpack(file,key):
    text=(src/file).read_text()
    return json.loads(re.search(r'export const '+key+r'_META = (\{.*?\});',text,re.S)[1]),zlib.decompress(base64.b64decode(re.search(key+r'_BIN_ZLIB_B64 = "([^"]+)"',text)[1]))
meta,raw=unpack('lake-city/diwali-avatars.generated.js','DIWALI_AVATARS')
hero,high=unpack('bungalow-live/avatar-asset.generated.js','AVATAR')
bones=hero['bones']
src=root/'vendor/viewer/src'
kit,cloth=unpack('lake-city/diwali-avatars.generated.js','DIWALI_AVATARS')
def extract(meta,buf,name,region=None):
    rec=next(m for m in meta['meshes'] if m['name']==name)
    n=rec['vcount']
    def array(k,t,count):return np.frombuffer(buf,dtype=t,count=count,offset=rec[k])
    pos=array('pos','<u2',3*n).reshape(n,3)/65535*np.array(rec['size'])+np.array(rec['min'])
    tri=array('index','<u2' if rec['indexType']=='u16' else '<u4',rec['icount']).reshape(-1,3)
    if region:
        tri=tri[region(*pos[tri].mean(axis=1).T)]
    # Remap the four influences with the vertices. Never weld across UV islands.
    ix,faces=np.unique(tri.ravel(),return_inverse=True)
    return [pos[ix],array('uv','<u2',n*2).reshape(n,2)[ix]/65535 if 'uv' in rec else np.zeros((len(ix),2)),
            array('skinWeight','u1',4*n).reshape(n,4)[ix],array('skinIndex','u1',4*n).reshape(n,4)[ix],
            array('col','u1',4*n).reshape(n,4)[ix]/255 if 'col' in rec else np.ones((len(ix),4)),faces.reshape(-1,3)]
def join(*parts):
    count=0
    for part in parts:
        part[-1]+=count
        count+=len(part[0])
    return [np.concatenate(col) for col in zip(*parts)]

def color(name,h):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value=mat.diffuse_color
    shader.inputs["Roughness"].default_value=.57
    return mat
def make(name,height,garment,hair,fabric,tint,width):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    bpy.context.preferences.filepaths.save_version=0
    scene.render.fps=24
    scene.frame_end=72
    lead=name in ('Neil','Rohan')
    child=height<1.5
    male=name in ('Aarav','Rohan','Devraj')
    # Portrait dimensions in the shared source rig, in metres.
    # Jaw, nose width, cheek, chin lift, mouth width, eye aperture, hair volume
    jw,nw,blush,chin,mouth,lid,crown={
      'Neil':(1.045,.89,.003,.004,1.02,1.29,.89),
      'Ira':(1.02,.86,.004,.003,1.06,1.28,.96),
      'Zoya':(.98,.89,.003,.006,1.09,1.23,.94),
      'Sen':(.96,.92,.003,.008,1.10,1.15,.93),
      'Ananya':(.97,.86,.004,.012,1.16,1.21,.97),
      'Meera':(.91,.88,.003,.009,1.12,1.23,.98),
      'Nani':(1.02,.99,.002,.009,1.11,1.04,.96),
      'Rohan':(1.085,.97,.001,.003,1.08,1.17,.94),
      'Aarav':(1.12,.98,.001,.005,1.12,1.10,.82),
      'Devraj':(1.08,1.03,.001,.005,1.13,1.06,.84)
    }[name]
    def point(v,part=''):
        x,y,z=v
        # Age-specific head to torso ratio and shorter childhood stride.
        a=height/1.81
        top=max(0,min(1,(y-1.44)*10))
        top=top*top*(3-2*top)
        # Each jaw/chin changes smoothly below the cheekbone. Keep eyelid and eyeball aligned.
        jaw=math.exp(-((y-1.574)/.05)**2)*min(1,max(0,-z*10))
        front=max(0,min(1,(-z-.065)/.06))
        if y>1.46 and front:
            cheek=math.exp(-((y-1.633)/.034)**2-((abs(x)-.043)/.024)**2)*front
            nose=math.exp(-((y-1.628)/.024)**2-(x/.021)**2)*front
            lip=math.exp(-((y-1.596)/.014)**2-(x/.029)**4)*front
            orbit=math.exp(-((abs(x)-.03)/.019)**4-((y-1.666)/.012)**2)*front
            x*=1+jaw*(jw-1)+.039*cheek+nose*(nw-1)+lip*(mouth-1)
            z+=.003*jaw+(.008 if child else .001 if male else .003)*nose-blush*cheek-.0018*lip
            y+=min(1,max(0,(1.65-y)/.092))*(chin+(.012 if child else 0))*front*min(1,max(0,(y-1.46)/.071))
            if part in (skin,'lashes'):
                y+=(y-1.665)*(lid-1)*orbit+.0012*orbit
                y+=.0011*math.exp(-((y-1.689)/.02)**2-(x/.025)**2)*front
            if part=='eyes':
                y+=.0008
        if lead:
            x,y,z=features(x,y,z,child,part==skin)
            if part==skin and .70<y<.955:
                # Anchor the palm at the wrist. Shorter fingers on Neil, preserving
                # the interdigital gaps from the full-resolution hand.
                mix=min(1,max(0,(.943-y)/.052))
                # The base fist is already bent 55 degrees at its distal
                # joints. Unroll it towards a hanging hand in bind space.
                # Rotate around the knuckles to preserve the rounded finger
                # pads. The thumb lies in front of the four long fingers.
                thumb=min(1,max(0,(-z-.080)/.017))*min(1,max(0,(.897-y)/.056))*min(1,max(0,(y-.816)/.011))
                flex=.56*min(1,max(0,(.83-y)/.042))**1.3
                dx,dy=abs(x)-.196,y-.819
                x=math.copysign(.196+dx*math.cos(flex)-dy*math.sin(flex)+.017*thumb,x)
                y=.819+dx*math.sin(flex)+dy*math.cos(flex)
                y+=mix*(.922-y)*(.074 if child else .016)-.005*thumb
                z+=.010*thumb
                z+=mix*(-.026-z)*(.065 if child else .029)
            if part==skin and abs(x)>.134 and y>(1.244 if child else 1.17) and y<1.49:
                # Set the upper arm just inside the rolled cotton sleeve.
                fade=min(1,(y-(1.244 if child else 1.17))/.039)*min(1,(1.49-y)/.085)
                x-=(x-math.copysign(.201,x))*.26*fade
                z-=(z+.017)*.29*fade
            if part==garment and y>1.36:
                y-=.012*min(1,max(0,(abs(x)-.081)/.135))*math.exp(-((y-1.48)/.12)**2)
        if part==hair:
            if lead:
                # Short clipped nape, softer transition above the ear.
                ear=math.exp(-((abs(x)-.078)/.025)**2-((z+.051)/.03)**2)
                taper=min(1,max(0,(1.734-y)/.068))
                y+=taper*(.019*ear+.007+.0017*math.sin(x*391+z*264))
                # Recess the dark cap at the temple. The fine runtime strands
                # cross this edge instead of sitting on top of a solid rim.
                temple=math.exp(-((abs(x)-.068)/.022)**2-((z+.089)/.036)**2)
                x*=1-.071*taper-.029*temple
                # Keep the dark backing just under the crown fibres.
                y-=.008*math.exp(-((y-1.784)/.034)**2)
                y+=.0042*temple+.0018*math.sin(178*x+z*147)*taper
                if z>0:z*=.743
                if z<-.11:z+=(-z-.11)*.074
            # Break up the mathematically straight edge at the temples and part.
            fade=math.exp(-((y-1.730)/.026)**2)*front
            y-=fade*(.004*math.cos(x*89)+.0015*math.sin(x*307))
            y-=max(0,y-1.701)*(1-crown)
        if child:
            x*=1+.087*jaw
            # Soften the lower midface relative to the cranium.
            y+=.005*front*math.exp(-((y-1.587)/.041)**2)
            z+=.0028*math.exp(-((y-1.606)/.032)**2)*front
            width_scale=1-.088*math.exp(-((y-1.365)/.184)**2)
            x*=width_scale
            z*=width_scale

        if part in ('skin_male','skin_female'):
            # Narrow the transition from wrist to cuff.
            if .975<y<1.34 and abs(x)>.14:
                x-=(x-math.copysign(.205,x))*(.12 if child else .06)*math.sin(math.pi*(y-.975)/.365)
        if (not male or child) and y>1.46 and part==skin:
            x*=1-(.12 if child else .15)*math.exp(-((y-1.515)/.055)**2)
        scale=a*(1+(.18 if height<1.5 else .03)*top)
        return (x*scale*width*(1+top*(.061 if male else .047)),z*scale,(y+max(0,y-1.52)*(.18 if height<1.5 else .025))*a)
    bpy.ops.object.armature_add(enter_editmode=True)
    arm=bpy.context.object
    arm.name=name
    ed=arm.data.edit_bones
    ed.remove(ed[0])
    skin='skin_male' if name in ('Neil','Aarav','Rohan','Devraj') else 'skin_female'
    for b in bones:
        o=ed.new(b['name'])
        o.head=point(b['pos'])
        o.tail=o.head+Vector((0,0,.05))
        if b['parent']:o.parent=ed[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    # The head, lashes and globes retain the full portrait topology. Preserve
    # the hand topology already calibrated for the biscuit tin and mithai.
    head=extract(hero,high,'skin.skin',lambda x,y,z:y>1.40)
    hands=extract(meta,raw,skin,lambda x,y,z:y<1.40)
    body=extract(hero,high,'skin.skin') if lead else join(head,hands)
    parts={skin:body,'eyes':extract(hero,high,'eyes'),'lashes':extract(hero,high,'lashes'),
           hair:extract(kit,cloth,hair),garment:extract(kit,cloth,garment)}
    if lead:
        parts[garment]=cut_shirt(hero,high,kit,cloth,extract,join,garment,child)
    if name in ('Sen','Ira','Zoya','Meera','Ananya','Nani'):
        parts['ankles']=extract(kit,cloth,'skin_female',lambda x,y,z:y<(.38 if name=='Sen' else .22))
    parts['soles']=extract(hero,high,'shoes.shoeSole')
    if lead:
        for key in ('shoeUpper','shoeAccent','shoeLace'):
            parts[key]=extract(hero,high,'shoes.'+key)
        parts['socks']=extract(hero,high,'skin.sock')
    if name=='Neil':
        parts['garment_school_boy']=extract(kit,cloth,'garment_school_boy')
        parts['calves']=extract(kit,cloth,'skin_boy',lambda x,y,z:y<.71)
    if name=='Zoya':
        parts['garment_lehenga']=extract(kit,cloth,'garment_lehenga')
    if name in ('Neil','Rohan','Devraj'):
        parts['garment_kurta_pyjama']=extract(kit,cloth,'garment_kurta_pyjama')
    if name=='Sen':
        parts['garment_saree']=extract(kit,cloth,'garment_saree')
    if name=='Aarav':
        parts['garment_modern_shirt']=extract(kit,cloth,'garment_modern_shirt')
        parts['garment_sober_jacket']=extract(kit,cloth,'garment_sober_jacket')
    for key,(coords,u,weights,indices,masks,tri) in parts.items():
        # Keep the fitted trouser cuff. The uppers, laces and heel trim
        # come from the detailed kit and articulate with each separate foot.
        if lead and key.startswith('garment'):
            tri=tri[coords[tri,1].mean(axis=1)>.112]
        n=len(coords)
        if key=='garment_lehenga':
            # The 26 x 9 UV grid distinguishes the stole from the choli.
            # Its old transferred weights included the right arm and thigh.
            # Keep the shoulder pleats, cross the bodice and tuck into the
            # opposite waist. Bind *only* to axial bones for the two-hand pass.
            ribbon=(abs(25*u[:,0]-np.rint(25*u[:,0]))<.001)&(abs(8*u[:,1]-np.rint(8*u[:,1]))<.001)&(masks[:,1]>.25)
            assert ribbon.sum()==234 and np.all(ribbon[tri],axis=1).sum()==400
            for i in np.where(ribbon)[0]:
                t,v=u[i]
                if t>.36:
                    q=(t-.36)/.64
                    across=(v-.5)*(.09-.031*q)
                    pleat=.004*math.sin(v*math.pi*6)
                    control=[0,.18,.42,.74,1]
                    x=np.interp(q,control,[-.119,-.091,-.026,.085,.124])
                    y=np.interp(q,control,[1.433,1.345,1.191,1.086,1.026])
                    depth=np.interp(q,control,[.129,.160,.169,.139,.072])
                    coords[i]=(x+across*.71,y+across*.62,-depth-pleat+across*.17*q)
                elif t<.22:
                    coords[i,0]*=.78
                upper=max(0,min(1,(coords[i,1]-1.01)/.38))
                blend=int(round(255*upper))
                weights[i]=[blend,255-blend,0,0]
                indices[i]=[3,1,0,0]
        if key=='garment_kurti_jeans':
            # Bring the original jogger waistband inside the cotton tunic.
            under=(masks[:,1]>.92)&(coords[:,1]>.83)&(coords[:,1]<1.06)
            coords[under,0]*=.85
            coords[under,2]*=.83
        if key in ('garment_kurti_jeans','garment_lehenga'):
            # Pull in the back edge of the separate skirt panel under the
            # bodice at the small of the back. Front stays clear of the belt.
            for i,(px,py,pz) in enumerate(coords):
                if not (.86<py<1.09 and pz>0 and abs(px)<.185):continue
                if key=='garment_lehenga' and (ribbon[i] or masks[i,1]>.8):continue
                if key=='garment_kurti_jeans' and (masks[i,1]>.7 or not np.any(abs(py-np.array([.945,1.035]))<.0005)):continue
                v=min(1,max(0,(py-.86)/.17))
                coords[i,2]*=1-.365*v
                coords[i,0]*=1-.047*v
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata([point(v,key) for v in coords],[],tri.tolist())
        mesh.update()
        obj=bpy.data.objects.new(key,mesh)
        scene.collection.objects.link(obj)
        obj.parent=arm
        palette={'eyes':'382821','lashes':'30221f',hair:'b5ada9' if name in ('Nani','Devraj') else '241820',skin:tint,'calves':tint,'ankles':tint,'soles':'2b2323','shoeUpper':'3e3028' if child else '252330','shoeLace':'bfab99','shoeAccent':'9f8261','socks':'302e30'}
        mesh.materials.append(color(key,palette.get(key,fabric)))
        if key.startswith('garment'):
            # Dark flats / leather lace-ups. Keep the embroidered hem on the skirt.
            shoe=(coords[:,1]<.096)&(np.abs(coords[:,0])<.176)&(coords[:,2]<.074)
            masks[shoe,:3]=[0,1,0]
            attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
            masks[:,3]=1
            attr.data.foreach_set('color',masks.astype(np.float32).ravel())
        for poly in mesh.polygons:poly.use_smooth=True
        uv=mesh.uv_layers.new()
        for loop in mesh.loops:
            a,b=u[loop.vertex_index];uv.data[loop.index].uv=(a,1-b)
        groups=[obj.vertex_groups.new(name=b['name']) for b in bones]
        for i in range(n):
            for k,weight in zip(indices[i],weights[i]):
                if weight:groups[k].add([i],float(weight)/255,'REPLACE')
        if key==skin and height<1.5 and not lead:
            # Keep source coordinates for morph fields after locally refining the hands.
            origin=mesh.attributes.new('source_point','FLOAT_VECTOR','POINT')
            for item,xyz in zip(origin.data,coords):item.vector=xyz
            import bmesh
            bm=bmesh.new()
            bm.from_mesh(mesh)
            hand=[v for v in bm.verts if .41*height<v.co.z<.56*height and abs(v.co.x)>.058*height]
            bmesh.ops.remove_doubles(bm,verts=hand,dist=.00005)
            for step in range(2):
                hand={v for v in bm.verts if .41*height<v.co.z<.55*height and abs(v.co.x)>.058*height}
                edges=[e for e in bm.edges if all(v in hand for v in e.verts)]
                bmesh.ops.subdivide_edges(bm,edges=edges,cuts=1,use_grid_fill=True,smooth=.66 if step==0 else .43)
            bm.to_mesh(mesh)
            bm.free()
            mesh.update()
            origin=mesh.attributes['source_point']
            coords=[tuple(item.vector) for item in origin.data]
            mesh.attributes.remove(origin)
            for poly in mesh.polygons:poly.use_smooth=True
        if key==skin:
            # Anatomical masks in original head space, interpolated with the face.
            attr=mesh.attributes.new('_PORTRAIT','FLOAT_VECTOR','POINT')
            attr.data.foreach_set('vector',np.array(coords,dtype=np.float32).ravel())
        if key==hair:
            import bmesh
            bm=bmesh.new()
            bm.from_mesh(mesh)
            bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00009)
            bm.to_mesh(mesh)
            bm.free()
            smoothing=obj.modifiers.new('Locks','SUBSURF')
            smoothing.levels=1
            bpy.context.view_layer.objects.active=obj
            bpy.ops.object.modifier_apply(modifier=smoothing.name)
        obj.modifiers.new('Binding','ARMATURE').object=arm
        if key in (skin,'lashes'):
            obj.shape_key_add(name='Basis')
            face_shapes=['Smile','Haan','BrowL','BrowR','Pout','M','Ah','Blink']
            if lead:face_shapes.extend(['CheekL','CheekR','Squint','FingersL','FingersR','LipCornerL','LipCornerR','LipPress','LidFollow','BlinkL','BlinkR','DimpleL','DimpleR','OuterBrowL','OuterBrowR','LowerLip','NoseLift'])
            for shape in ((['Blink','BlinkL','BlinkR','LidFollow'] if lead else ['Blink']) if key=='lashes' else face_shapes):
                morph=obj.shape_key_add(name=shape,from_mix=False)
                morph.value=0
                for i,(x,y,z) in enumerate(coords):
                    if shape.startswith('Fingers'):
                        if y<.844 and abs(x)>.08 and (x<0)==(shape=='FingersL') and z>-.071:
                            t=max(0,min(1,(.83-y)/.059))
                            # The little and ring fingers fold before the index.
                            digit=max(0,min(1,(z+.065)/.084))
                            morph.data[i].co.x-=math.copysign(t*(.004+.015*digit)*height/1.81,x)
                            morph.data[i].co.z+=t*t*(.005+.016*digit)*height/1.81
                        continue
                    if z>-.08:continue
                    if shape=='LidFollow':
                        eye=math.exp(-((abs(x)-.03)/.016)**4-((y-1.670)/.007)**2)
                        morph.data[i].co.z-=.006*eye*height/1.81
                        continue
                    if shape.startswith('LipCorner'):
                        if (x<0)==(shape=='LipCornerL'):
                            lift=math.exp(-((abs(x)-.024)/.012)**2-((y-1.597)/.009)**2)
                            morph.data[i].co.z+=.0043*lift*height/1.81
                            morph.data[i].co.x+=math.copysign(.004*lift*height/1.81,x)
                        continue
                    if shape=='LipPress':
                        fold=math.exp(-(x/.021)**4-((y-1.596)/.009)**2)
                        morph.data[i].co.z+=(1.596-y)*.47*fold
                        morph.data[i].co.y+=.0016*fold
                        continue
                    if shape.startswith('Cheek'):
                        if (x<0)==(shape=='CheekL'):
                            muscle=math.exp(-((abs(x)-.037)/.022)**2-((y-1.622)/.024)**2)
                            morph.data[i].co.z+=.0053*muscle
                            morph.data[i].co.y-=.0021*muscle
                        continue
                    if shape=='Squint':
                        if 1.645<y<1.665:
                            morph.data[i].co.z+=.0029*math.exp(-((abs(x)-.031)/.021)**4-((y-1.661)/.009)**2)
                        continue
                    if shape.startswith('Dimple'):
                        if (x<0)==shape.endswith('L'):
                            hollow=math.exp(-((abs(x)-.030)/.008)**2-((y-1.600)/.008)**2)
                            morph.data[i].co.y+=.0031*hollow
                            morph.data[i].co.z+=.0012*hollow
                        continue
                    if shape.startswith('OuterBrow'):
                        if (x<0)==shape.endswith('L'):
                            f=math.exp(-((abs(x)-.043)/.016)**2-((y-1.687)/.014)**2)
                            morph.data[i].co.z+=.0058*f*height/1.81
                        continue
                    if shape=='LowerLip':
                        f=math.exp(-((y-1.588)/.0051)**2-(x/.019)**4)
                        morph.data[i].co.z+=.0023*f
                        morph.data[i].co.y-=.0025*f
                        continue
                    if shape=='NoseLift':
                        f=math.exp(-((abs(x)-.016)/.012)**2-((y-1.623)/.013)**2)
                        morph.data[i].co.z+=.0031*f
                        morph.data[i].co.x+=math.copysign(.0018*f,x)
                        continue
                    if shape.startswith('Blink'):
                        if shape!='Blink' and (x<0)!=shape.endswith('L'):continue
                        if lead:
                            # Upper lid arcs over the cornea toward the lower rim.
                            e=math.exp(-((abs(x)-.030)/.017)**6-((y-1.666)/.014)**6)
                            step=(y-1.6635)*lid
                            morph.data[i].co.z-=max(-.012,min(.015,step*1.17*e))*(height/1.81)
                            morph.data[i].co.y-=.0024*e*math.exp(-((y-1.67)/.009)**2)
                            continue
                        if abs(y-1.666)<.016 and .010<abs(x)<.050:
                            morph.data[i].co.z-=max(-.014,min(.014,(y-1.664)*lid*math.exp(-((abs(x)-.03)/.016)**4-((y-1.666)/.013)**6)))*(height/1.81)
                    elif shape.startswith('Brow'):
                        if (x<0 if lead else x>0)==(shape=='BrowL'):morph.data[i].co.z+=.006*math.exp(-((y-1.694)/.012)**2-(x/.05)**2)
                    elif abs(x)<.04:
                        strength=math.exp(-((y-1.597)/.020)**2)
                        blend=math.exp(-(x/.033)**4)*height/1.81
                        if shape=='Smile':
                            morph.data[i].co.z+=strength*blend*x*x*15.8
                            morph.data[i].co.x+=strength*blend*x*.14
                        elif shape=='Pout':
                            morph.data[i].co.y-=strength*blend*.005
                            morph.data[i].co.x-=strength*blend*x*.15
                        elif shape=='M':
                            morph.data[i].co.z+=strength*blend*(1.595-y)*.27
                        elif y<1.597:
                            morph.data[i].co.z-=blend*(.012 if shape=='Ah' else .006)*math.exp(-((y-1.581)/.024)**2)
    for frame,angle in [(1,0),(23,.19),(44,.19),(72,0)]:
        for k,factor in [('head',.7),('neck',.3),('eyeL',1.2),('eyeR',1.2)]:
            pose=arm.pose.bones[k];pose.rotation_mode='XYZ'
            pose.rotation_euler[1]=angle*factor
            pose.keyframe_insert(data_path='rotation_euler',frame=frame)
    arm.animation_data.action.name='Listen'
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/blender'/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_attributes=True,export_vertex_color='ACTIVE',export_format='GLB',export_skins=True,export_morph=True,export_animations=True,export_yup=True)
for args in [('Ira',1.32,'garment_kurti_jeans','hair_woman_waves','a13734','b67650',.96),('Zoya',1.36,'garment_kurti_jeans','hair_woman_sleek_bun','196254','a56443',.93),('Neil',1.235,'garment_boy_casual','hair_boy_neat','83b1cf','b57448',.94),('Sen',1.63,'garment_sober_dress','hair_woman_half_up','55314b','ae683d',.98),('Ananya',1.64,'garment_saree','hair_woman_waves','ae6972','b9835b',1.02),
 ('Aarav',1.79,'garment_kurta_pyjama','hair_man_modern','ecdcba','a56443',1.02),
 ('Rohan',1.72,'garment_modern_shirt','hair_man_modern','87a28e','be885b',.987),
 ('Meera',1.6,'garment_saree','hair_woman_sleek_bun','147579','996645',.93),
 ('Devraj',1.68,'garment_sober_jacket','hair_man_sober','1f355c','a7694a',1.01),
 ('Nani',1.57,'garment_saree','hair_woman_sleek_bun','3d447e','c38c68',1.04)]:
    import sys
    if '--brothers' in sys.argv and args[0] not in ['Neil','Rohan']:continue
    if '--children' in sys.argv and args[0] not in ['Ira','Zoya','Neil']:continue
    if '--new-only' in sys.argv and args[0] not in ['Neil','Sen']:continue
    make(*args)
