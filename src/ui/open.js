// A file URL cannot launch an ES module game with fetched models in Chrome.
if (location.protocol==='file:') {
 const message=document.getElementById('status')
 message.textContent='Open the project folder and double-click “Play in Browser.command”. Leave Terminal open while you play.'
 document.querySelector('progress').hidden=true
 document.title='Start with Play in Browser.command'
} else {
 import('./play.js').catch(error=>{
 document.getElementById('status').textContent='Unable to load the game. Restart Play in Browser.command. '+error.message
 })
}
