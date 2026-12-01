/* AI phrase provider for the Tinkerton companion.
 * Thin, dependency-free client for any OpenAI-compatible /chat/completions endpoint:
 *   - Ollama:      http://<host>:11434/v1  (model e.g. "llama3.2:3b")
 *   - Cloudflare:  your Workers-AI proxy   (model e.g. "@cf/meta/llama-3.2-3b-instruct")
 * The overlay calls phrase() and uses the result for a speech event. If the call
 * fails or times out, it resolves null so the caller falls back to canned phrases.
 */
(function(root){'use strict';
const DEFAULTS={
  enabled:false,
  endpoint:'http://192.168.16.13:8787/v1',
  model:'@cf/meta/llama-3.2-3b-instruct',
  key:'',
  persona:'a hype, loyal meme-coin streamer companion',
  maxWords:18,
  refreshSec:30,
  timeoutMs:8000
};
function clean(text){
  return String(text||'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,140);
}
function pickGesture(words){
  const w=words.toLowerCase();
  if(/fire|fired|up|hype|moon|pump|gains|win/.test(w))return 'point';
  if(/crowd|fam|community|love|friend|greet|hello|welcome/.test(w))return 'crowd';
  if(/thank|bless|pride|hero|respect/.test(w))return 'salute';
  return 'neutral';
}
async function phrase(cfg, context){
  const c=Object.assign({},DEFAULTS,cfg||{});
  if(!c.enabled||!c.endpoint)return null;
  const sys=`You are ${c.persona||'a stream companion'}. Reply with ONE short line (${c.maxWords||18} words max). No quotes, no hashtags, no emoji. Just the line.`;
  const ctx=(context&&typeof context==='string'&&context.trim())?`\nContext: ${context.trim()}\n`:``;
  const user=`Give one short stream line now.${ctx}`;
  const body={model:c.model,messages:[{role:'system',content:sys},{role:'user',content:user}],stream:false,max_tokens:120,temperature:0.9,stop:null};
  const headers={'Content-Type':'application/json','Accept':'application/json'};
  if(c.key)headers['Authorization']='Bearer '+c.key;
  const ctl=('AbortController'in globalThis)?new AbortController():null;
  const to=ctl?setTimeout(()=>ctl.abort(),c.timeoutMs||8000):null;
  let ok=false,out=null;
  try{
    const url=c.endpoint.replace(/\/+$/,'')+'/chat/completions';
    const r=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:ctl?ctl.signal:undefined});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const j=await r.json();
    const raw=(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)||'';
    out=clean(raw);
    if(!out)out=clean((j.choices&&j.choices[0]&&j.choices[0].text)||'');
    ok=!!out;
    if(out)return {text:out,gesture:pickGesture(out)};
  }catch(e){/* fall through */}
  finally{ if(to)clearTimeout(to); }
  return null;
}
root.CompanionAI={DEFAULTS,phrase,pickGesture,clean};
})(globalThis);
