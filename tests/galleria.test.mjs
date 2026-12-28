import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,decode} from '../src/game/save.js'
import {outing,buy,serve,order,marketBag,shoot,rack,settle,physics,rail} from '../src/activities/galleria.js'
import {advanceDay,routine} from '../src/actors/household.js'
import {house,need} from '../src/actors/home.js'

const reload=s=>decode(JSON.stringify(s))
function complete(r){
 while(r.moving)physics(r)
 assert(r.frame<1200)
 for(const c of r.coins)if(!c.out)assert(Math.max(Math.abs(c.x),Math.abs(c.y))+c.r<rail+.0001)
 return r
}
test('three original stories change the next school day and survive a reload',()=>{
 const s=fresh()
 for(const [i,name] of ['Ira','Neil','Zoya'].entries()){
 const o=outing(s);assert(buy(s,i));assert(!buy(s,(i+1)%3))
 assert(!o.gift.open);advanceDay(s);assert(o.gift.open)
 const loaded=reload(s);loaded.tick=360*100
 assert.match(routine(loaded,name,false)[1],[/banyan/,/second boat/,/tamarind/][i])
 assert.equal(loaded.journal.notebook[name].recent[0].key,s.day+'|book-reply')
 assert(!buy(loaded,i));assert.equal(outing(loaded).balance,360+i*60)
 }
 for(let i=0;i<5;i++)advanceDay(s)
 assert.equal(outing(s).balance,600)
 assert.deepEqual(outing(s).stamps,['Books'])
})
test('orders, wrong combinations, hunger, pantry stock and morning reset',()=>{
 const s=fresh(),o=outing(s),before=need(s,'Nani').appetite
 o.mix=[1,2,3];assert.match(serve(s),/No charge/);assert.equal(o.balance,300)
 o.mix=order(s).slice(1);assert(serve(s));assert(!serve(s))
 assert(need(s,'Nani').appetite<before)
 assert(marketBag(s));assert(marketBag(s));assert(!marketBag(s))
 assert.equal(house(s).stock,8);assert.equal(o.balance,150)
 advanceDay(s);assert.equal(order(s)[0],'Ira');assert(!o.served)
 assert.equal(outing(reload(s)).balance,300)
})
test('striker momentum and pocket result are identical across an in-motion save',()=>{
 const s=fresh(),r=outing(s).round=rack()
 assert(shoot(r,-.25,2,66));assert(!shoot(r,0,0,66))
 for(let i=0;i<48;i++)physics(r)
 const replay=outing(reload(s)).round
 assert.deepEqual(complete(r),complete(replay))
 assert.equal(r.score,1);assert.equal(r.coins[7].out,true)
 r.coins[0].vx=100
 assert.throws(()=>reload(s),/Galleria/)
})
test('six shots, one daily prize and one permanent postcard',()=>{
 const s=fresh(),o=outing(s)
 buy(s,1);o.mix=order(s).slice(1);serve(s)
 for(let i=0;i<2;i++){
 const r=o.round=rack()
 for(let j=0;j<6;j++){assert(shoot(r,-.25,2,66));complete(r)}
 assert(r.done);assert(!shoot(r,0,0,60))
 settle(s);settle(s);assert.equal(o.balance,190)
 }
 assert(o.postcard);assert.equal(o.stamps.length,3)
 assert.equal(reload(s).journal.album.length,1)
})
