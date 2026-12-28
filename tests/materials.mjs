import assert from 'node:assert/strict'
// See evidence/material-migration.txt. The nine new finishes are generated
// locally. Every compressed material used by this revision must still load.
export async function materials(p){
 await p.waitForFunction(()=>window.lake,null,{timeout:110000})
 // A drained partial queue can report ready while more fetches are in flight.
 await p.evaluate(()=>lake.city.compressedTexturesReady)
 await p.waitForFunction(()=>{const stats=lake.city.compressedTextures.getStats()
 return stats.state==='ready'&&!stats.pending&&stats.adopted===60},null,{timeout:60000})
 const {adopted,pending,synthMaps,synthOrm,avatar,foliage,skipped,errors}=await p.evaluate(()=>lake.city.compressedTextures.getStats())
 assert.deepEqual({adopted,pending,synthMaps,synthOrm,avatar,foliage,skipped,errors},
 {adopted:60,pending:0,synthMaps:29,synthOrm:22,avatar:2,foliage:7,skipped:{notBaked:9},errors:[]})
}
