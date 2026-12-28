// Reduce two captures to rest-pose-independent tracks. Source is Y up,
// centimetre-like units, left +X. The authored game skeleton uses left -X.
// Read positions from the evaluated hierarchy, never the frame-one T pose.
import {readFileSync,writeFileSync} from 'node:fs'
import {AnimationMixer,LoopOnce,Vector3} from 'three'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const clips={}
const notes=[]
for(const [actor,id,marks,blob] of [
 ['Neil','07_01',[52,117,182,247,311],'0e50b7db19c7ea0bf2cd3df942f82642b9b22ebc'],
 ['Rohan','35_01',[6,73,143,211,278],'69a4da6da3f96a7ebfd348c931d0bf576f7ac427']
]){
 const bytes=readFileSync('art/motion/'+id+'.bvh')
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),blob)
 const {skeleton,clip}=new BVHLoader().parse(bytes.toString())
 const root=skeleton.bones[0],mixer=new AnimationMixer(root)
 const action=mixer.clipAction(clip)
 action.setLoop(LoopOnce,1);action.clampWhenFinished=true;action.play()
 function pose(frame){mixer.setTime(frame*.0083333);root.updateMatrixWorld(true)}
 const get=n=>root.getObjectByName(n).getWorldPosition(new Vector3())
 pose(marks[0]);const origin=get('Hips')
 pose(marks.at(-1));const end=get('Hips'),dir=end.clone().sub(origin);dir.y=0;dir.normalize()
 const right=new Vector3(-dir.z,0,dir.x)
 const frames=128,tracks=[]
 for(let i=0;i<=frames;i++){
 const n=Math.min(3,Math.floor(i/32)),f=i/32-n
 pose(marks[n]+f*(marks[n+1]-marks[n]))
 const hip=get('Hips'),base=origin.clone().lerp(end,i/frames)
 const local=n=>{const p=get(n).sub(hip);return new Vector3(p.dot(right),p.y,p.dot(dir))}
 const axis=local('RightArm').sub(local('LeftArm')),trunk=local('Neck')
 const len=local('LeftUpLeg').distanceTo(local('LeftLeg'))+local('LeftLeg').distanceTo(local('LeftFoot'))
 const values=[hip.clone().sub(base).dot(right)/len,(hip.y-base.y)/len,
 -Math.atan2(axis.z,axis.x),Math.atan2(axis.y,axis.x),Math.atan2(trunk.z,trunk.y),-Math.atan2(trunk.x,trunk.y)]
 for(const side of ['Left','Right']){
 const upper=local(side+'ForeArm').sub(local(side+'Arm')),lower=local(side+'Hand').sub(local(side+'ForeArm'))
 const hand=local(side+'FingerBase').sub(local(side+'Hand'))
 const ankle=local(side+'Foot'),knee=local(side+'Leg'),thigh=local(side+'UpLeg')
 const sagittal=v=>Math.atan2(-v.z,-v.y)
 values.push(sagittal(upper),Math.asin(upper.x/upper.length()),upper.angleTo(lower),sagittal(hand)-sagittal(lower),
 ankle.z/len,ankle.y/len,thigh.sub(knee).angleTo(knee.sub(ankle)))
 }
 assert(values.every(Number.isFinite))
 tracks.push(values)
 }
 // Close the two-stride loop. Remove slow drift through the capture volume
 // and filter marker jitter with a symmetric five-sample kernel.
 const rows=tracks.slice(0,-1).map((r,i)=>r.map((x,j)=>x-(tracks[frames][j]-tracks[0][j])*i/frames))
 const smooth=rows.map((r,i)=>r.map((x,j)=>[1,4,6,4,1].reduce((s,k,u)=>s+k*rows[(i+u-2+frames)%frames][j],0)/16))
 const mean=smooth[0].map((_,j)=>smooth.reduce((s,r)=>s+r[j],0)/frames)
 const data=smooth.map(r=>r.map((v,j)=>Math.round(10000*(v-mean[j]))))
 clips[actor]={id,data}
 const span=data[0].map((_,j)=>{const a=data.map(r=>r[j]);return [Math.min(...a),Math.max(...a)]})
 notes.push({actor,id,blob,sha256:createHash('sha256').update(bytes).digest('hex'),marks,mean,span})
 console.log(actor,mean.map(x=>x.toFixed(2)).join(' '),JSON.stringify(span))
}
writeFileSync('src/actors/capture.json',JSON.stringify(clips))
writeFileSync('art/motion/calibration.json',JSON.stringify(notes,null,2))
