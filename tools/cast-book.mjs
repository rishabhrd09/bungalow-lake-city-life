import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const json=p=>JSON.parse(fs.readFileSync(p)),build=json('dist/web/build.json').id
const names=['Neil','Rohan','Ananya','Ira','Zoya','Aarav','Sen','Devraj','Meera','Nani']
const root='evidence/'
fs.mkdirSync(root+'earlier',{recursive:true})
for(const name of names)for(const view of ['face','attire']){
 const file=view+'-'+name+'.jpg'
 if(fs.existsSync('tmp/old-'+file))fs.copyFileSync('tmp/old-'+file,root+'earlier/'+file)
 assert(fs.existsSync(root+'earlier/'+file))
 for(const p of ['web','mac']){
 assert.equal(json(root+p+'/cast.json').build,build)
 assert(fs.existsSync(root+p+'/'+file))
 }
}
function sheet(set,width,n,file){
 execFileSync('magick',['montage','-font','/System/Library/Fonts/Helvetica.ttc',...set,'-tile',n+'x','-geometry',width+'x+2+2','-background','#132c2b','-quality','94',root+file+'.jpg'])
}
const paths=(group,who,view='face')=>who.map(id=>root+group+'/'+view+'-'+id+'.jpg')
sheet(paths('web',names),360,5,'cast')
sheet(paths('mac',names,'attire'),310,5,'clothing')
sheet(['earlier','web'].flatMap(g=>paths(g,['Neil','Rohan','Ananya','Sen'])),310,4,'before-after')
sheet([0,1,2].map(i=>'tmp/portrait'+i+'.jpg'),482,3,'faces')
fs.writeFileSync(root+'people.html',fs.readFileSync('tools/people.html','utf8').replace('BUILD_ID',build))
const more=['Neil-daily','Neil-festival','Aarav-daily','Aarav-weekday','Zoya-festival','Rohan-festival','Devraj-festival','Sen-school']
for(const target of ['web','mac'])for(const file of more)assert(fs.existsSync(root+target+'/wear-'+file+'.jpg'))
sheet(more.map(file=>root+'web/wear-'+file+'.jpg'),264,4,'wardrobe')
console.log('Verified 76 stills in the cast book for',build)
