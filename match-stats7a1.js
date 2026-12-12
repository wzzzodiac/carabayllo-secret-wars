export function createMatchStatsPanel({ onRematch } = {}) {
  const anchor=document.querySelector('.battle-layout');
  const root=document.createElement('section');
  root.className='panel';
  root.hidden=true;
  root.style.marginTop='16px';
  anchor?.insertAdjacentElement('afterend',root);

  const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
  const number=value=>Number.isFinite(Number(value))?Number(value):0;
  function resultText(room){const r=room?.matchSummary?.result??room?.match?.result;if(!r)return'MATCH COMPLETE';if(r.draw)return'DRAW';if(r.type==='team')return`TEAM ${esc(r.winnerTeam)} WINS`;return`${esc(r.winnerName??'PLAYER')} WINS`;}
  function table(stats){return `<div class="match-stats-scroll"><table class="match-stats-table"><thead><tr class="match-stats-head"><th>PLAYER</th><th>DMG</th><th>K</th><th>A</th><th>TAKEN</th><th>PICKUPS</th><th>SHOTS</th><th>BEST HIT</th></tr></thead><tbody>${stats.map((s,i)=>`<tr class="match-stats-row"><td class="match-stats-player">${i+1}. ${esc(s.name)}</td><td>${number(s.damageDealt)}</td><td>${number(s.kills)}</td><td>${number(s.assists)}</td><td>${number(s.damageReceived)}</td><td>${number(s.pickups)}</td><td>${number(s.shotsFired)}</td><td>${number(s.biggestHit)}</td></tr>`).join('')}</tbody></table></div>`;}
  function feed(events){const recent=[...(events??[])].slice(-7).reverse();return `<div class="match-stats-feed"><div class="section-label">EVENTS</div>${recent.length?recent.map(e=>`<div class="match-stats-event">T${number(e.turn)} · ${esc(e.text)}</div>`).join(''):'<div class="match-stats-empty">No events yet.</div>'}</div>`;}
  function update(room,playerId){
    const show=['started','finished'].includes(room?.status)&&Array.isArray(room?.matchStats);root.hidden=!show;if(!show)return;
    const stats=[...room.matchStats].sort((a,b)=>number(b.damageDealt)-number(a.damageDealt)||number(b.kills)-number(a.kills));
    const me=room.players?.find(p=>p.id===playerId),summary=room.matchSummary;
    const details=summary?`${number(summary.turns)} turns · ${(number(summary.durationMs)/60000).toFixed(1)} min · Top damage ${esc(summary.topDamage?.name??'—')} ${number(summary.topDamage?.value)} · Most used ${esc(summary.mostUsedWeapon?.type??'—').toUpperCase()} ${number(summary.mostUsedWeapon?.uses)}`:'';
    const top=`<div class="match-stats-overview"><div><div class="section-label">MATCH STATS</div><strong>${room.status==='finished'?resultText(room):'LIVE'}</strong>${summary?`<div class="match-stats-summary">${details}</div>`:''}</div>${room.status==='finished'&&me?.isHost?'<div class="match-stats-actions"><button type="button" data-rematch="same">REMATCH · SAME MAP</button><button type="button" data-rematch="random">REMATCH · RANDOM MAP</button></div>':''}</div>`;
    root.innerHTML=top+table(stats)+feed(room.eventFeed);
  }
  root.addEventListener('click',async event=>{const button=event.target.closest?.('[data-rematch]');if(!button)return;button.disabled=true;try{await onRematch?.(button.dataset.rematch==='random');}finally{if(button.isConnected)button.disabled=false;}});
  return Object.freeze({update,destroy(){root.remove();}});
}
