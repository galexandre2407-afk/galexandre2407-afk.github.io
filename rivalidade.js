// Angee: modo Rivalidade (Supabase). A chave publishable é pública; a proteção é feita pelo RLS.
const SB='https://vuxtxfkuckqeajwkkkad.supabase.co',KEY='sb_publishable_hqSnTHKSR9woHGNVOENFEg_V1Pd2wwh';
let ses=null;try{ses=JSON.parse(localStorage.getItem('angee-sessao'))}catch(e){}
const guarda=s=>{ses=s;try{s?localStorage.setItem('angee-sessao',JSON.stringify(s)):localStorage.removeItem('angee-sessao')}catch(e){}};
async function api(caminho,corpo,denovo){
  const r=await fetch(SB+caminho,{method:corpo?'POST':'GET',headers:{apikey:KEY,'Content-Type':'application/json',...(ses&&{Authorization:'Bearer '+ses.access_token})},body:corpo&&JSON.stringify(corpo)});
  if(r.status===401&&ses&&!denovo){const t=ses.refresh_token;guarda(null);const n=await api('/auth/v1/token?grant_type=refresh_token',{refresh_token:t},true);guarda(n);return api(caminho,corpo,true)}
  const txt=await r.text(),d=txt?JSON.parse(txt):null;
  if(!r.ok)throw new Error(d&&(d.message||d.msg||d.error_description)||'Erro '+r.status);
  return d}
const rpc=(f,a={})=>api('/rest/v1/rpc/'+f,a);
const TACA={Bronze:'🥉',Prata:'🥈',Ouro:'🥇',Platina:'🏆',Diamante:'💎'};
const RARIDADE={Comum:'comum',Raro:'raro','Épico':'epico','Lendário':'lendario'};
let dadosEconomia={carteira:{saldo:0,ganhas:0,gastas:0},pets:[],inventario:[]};
function estiloRivalidade(){if(document.getElementById('angee-rivalidade-css'))return;const st=document.createElement('style');st.id='angee-rivalidade-css';st.textContent=`
#app .rv{color:#282044}#app .rv-top{background:linear-gradient(135deg,#fff4c9,#ffd7e2);border:3px solid #282044;border-radius:24px;padding:16px;box-shadow:0 6px 0 #282044;margin:12px 0}#app .rv-kicker{font-size:12px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#76517e}#app .rv-coins{font-family:'Baloo 2';font-size:32px;line-height:1.1;color:#9a5b00}#app .rv-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0}#app .rv-actions button{margin:0;min-height:58px;background:#fff;border:2px solid #282044;box-shadow:0 4px 0 #282044}#app .rv-actions button:first-child{background:#ffe17a}#app .rv-card{position:relative;overflow:hidden;background:#fff;border:3px solid #282044;border-radius:22px;padding:13px;margin:12px 0;box-shadow:0 5px 0 #282044;animation:rv-pop .28s ease-out}#app .rv-pet{display:flex;align-items:center;gap:13px}#app .rv-avatar{width:88px;height:88px;flex:0 0 88px;display:grid;place-items:center;border:3px solid #282044;border-radius:24px;font-size:49px;background:#fff4c9;box-shadow:inset 0 -6px #00000012}#app .rv-pet h3{font-family:'Baloo 2';font-size:23px;line-height:1;margin:0 0 4px}#app .rv-pet p{font-size:13px;margin:3px 0}#app .rv-tag{display:inline-block;border:2px solid #282044;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:900;background:#fff}#app .rv-price{font-family:'Baloo 2';font-size:22px;color:#925600;margin:8px 0 0}#app .rv-card button{margin-top:9px}#app .rv-owned{background:#d8f6df!important;color:#174d31!important}#app .rv-comum .rv-avatar{background:#e9f3ff}#app .rv-raro .rv-avatar{background:#d9f7ed;box-shadow:inset 0 0 0 4px #5ac6a5}#app .rv-epico{background:linear-gradient(135deg,#fff,#f2e5ff)}#app .rv-epico .rv-avatar{background:#eadcff;box-shadow:inset 0 0 0 4px #a46bdf,0 0 15px #b78ae8}#app .rv-lendario{background:linear-gradient(135deg,#fff7c9,#ffe0a8);border-color:#9c5a12;box-shadow:0 5px 0 #9c5a12}#app .rv-lendario .rv-avatar{background:#ffe08a;box-shadow:inset 0 0 0 4px #e69a22,0 0 18px #ffc34d}#app .rv-section{font-family:'Baloo 2';font-size:25px;margin:18px 0 4px}#app .rv-empty{text-align:center;background:#fff;border:3px dashed #b7a9cf;border-radius:22px;padding:24px;margin:14px 0}#app .rv-history{background:#fff;border-radius:16px;padding:12px;margin:8px 0;border:2px solid #282044}@keyframes rv-pop{0%{transform:scale(.92);opacity:.4}70%{transform:scale(1.03)}100%{transform:scale(1);opacity:1}}@media(max-width:360px){#app .rv-avatar{width:72px;height:72px;flex-basis:72px;font-size:40px}#app .rv-actions{gap:7px}#app .rv-actions button{font-size:14px;padding:9px 5px}}@media(prefers-reduced-motion:reduce){#app .rv-card{animation:none}}
`;document.head.appendChild(st)}
async function carregarEconomia(){const [carteira,pets,inventario]=await Promise.all([rpc('carteira_moedas'),api('/rest/v1/pets_catalogo?select=id,nome,especie,raridade,preco,emoji,descricao&ativo=eq.true&order=preco.asc'),api('/rest/v1/inventario_pets?select=pet_id,comprado_em,equipado&order=comprado_em.desc')]);dadosEconomia={carteira:carteira||{saldo:0,ganhas:0,gastas:0},pets:pets||[],inventario:inventario||[]};return dadosEconomia}
function petCard(p,possui,modo){const rar=RARIDADE[p.raridade]||'comum';return `<article class="rv-card rv-${rar}"><div class="rv-pet"><div class="rv-avatar" aria-label="${esc(p.nome)}">${esc(p.emoji||'🐾')}</div><div><span class="rv-tag">${esc(p.raridade)}</span><h3>${esc(p.nome)}</h3><p>${esc(p.especie)}</p><p>${esc(p.descricao)}</p></div></div>${modo==='loja'?`<div class="rv-price">🪙 ${Number(p.preco).toLocaleString('pt-BR')} moedas</div>`:''}${possui?'<button class="rv-owned" disabled>✓ Já é seu</button>':modo==='loja'?'<button class="go">Adotar este pet</button>':''}</article>`}

// só desenha a resposta se a pessoa ainda estiver esperando nesta tela
async function espera(tarefa){ui('<h2 id="carrega">Carregando...</h2>');const marca=document.getElementById('carrega');
  try{const desenha=await tarefa();if(marca.isConnected)desenha()}
  catch(e){if(marca.isConnected)ui(`<h2>Não deu certo</h2><p>${esc(e.message)}</p>`,[['Tentar de novo',rivalidade,'go'],['Sair da conta',sairConta]])}}
function sairConta(){guarda(null);rivalidade()}
function rivalidade(){volta=()=>home();if(!ses)return entrar();estiloRivalidade();
  espera(async()=>{const perfis=await api('/rest/v1/perfis?select=id,nome,dupla_id'),eu=perfis.find(p=>p.id===ses.user.id);if(!eu)return ()=>pedirNome();if(!eu.dupla_id)return ()=>parear();
    const [duplas,feitos,economia]=await Promise.all([api('/rest/v1/duplas?select=codigo'),api('/rest/v1/conquistas?select=jogador,nivel,trofeu,segundos,moedas&order=feito_em.desc'),carregarEconomia()]);return ()=>painel(eu,perfis,duplas[0].codigo,feitos,economia)})}
function entrar(){ui('<h2>Rivalidade</h2><p>Cada um cria a própria conta.</p><input id="em" type="email" placeholder="E-mail"><input id="se" type="password" placeholder="Senha (6 ou mais)">',
  [['Entrar',()=>conta('/auth/v1/token?grant_type=password'),'go'],['Criar conta',()=>conta('/auth/v1/signup')],['Voltar',()=>home()]])}
function conta(url){const email=document.getElementById('em').value.trim(),password=document.getElementById('se').value;
  if(!email||password.length<6)return fx(0);
  espera(async()=>{const s=await api(url,{email,password});if(s.access_token){guarda(s);return rivalidade}
    return ()=>ui('<h2>Confira seu e-mail</h2><p>Confirme o cadastro pelo link e depois entre.</p>',[['Entrar',entrar,'go']])})}
function pedirNome(){ui('<h2>Seu nome no jogo</h2><input id="no" maxlength="20">',[['Salvar',()=>{const n=document.getElementById('no').value.trim();if(!n)return fx(0);
  espera(async()=>{await rpc('criar_perfil',{p_nome:n});return rivalidade})},'go']])}
function parear(){ui('<h2>Formar a dupla</h2><p>Um gera o código. O outro digita. O vínculo é permanente.</p><input id="cd" maxlength="8" placeholder="Código da dupla">',
  [['Gerar meu código',()=>espera(async()=>{await rpc('criar_dupla');return rivalidade}),'go'],
   ['Entrar com o código',()=>{const c=document.getElementById('cd').value.trim();if(c.length!==8)return fx(0);espera(async()=>{await rpc('entrar_dupla',{p_codigo:c});return rivalidade})}],['Sair da conta',sairConta]])}
function painel(eu,perfis,codigo,feitos,economia=dadosEconomia){estiloRivalidade();const nome=id=>esc((perfis.find(p=>p.id===id)||{}).nome||'?');
 const linha=p=>{const f=feitos.filter(x=>x.jogador===p.id),media=f.length?Math.round(f.reduce((s,x)=>s+x.segundos,0)/f.length):0;return `<div class="box"><b>${esc(p.nome)}</b><br>Níveis: ${f.length} · Moedas conquistadas: ${f.reduce((s,x)=>s+x.moedas,0)} · Média: ${media}s<br>${f.map(x=>TACA[x.trofeu]||'').join('')}</div>`};const saldo=Number(economia.carteira.saldo||0);
 ui(`<section class="rv"><div class="rv-top"><div class="rv-kicker">Sua carteira</div><div class="rv-coins">🪙 ${saldo.toLocaleString('pt-BR')}</div><div>Moedas disponíveis para gastar</div><small>Ganhos: ${Number(economia.carteira.ganhas||0)} · Gastos: ${Number(economia.carteira.gastas||0)}</small></div><h2>🏆 Rivalidade</h2>${perfis.length<2?`<div class="box">Mande este código para seu par:<div class="big">${esc(codigo)}</div></div>`:''}<div class="rv-actions"><button id="rv-jogar">🎯 Jogar próximo nível</button><button id="rv-loja">🛍️ Loja de pets</button><button id="rv-colecao">🐾 Minha coleção</button><button id="rv-atualizar">↻ Atualizar placar</button></div><h3 class="rv-section">Placar da dupla</h3>${perfis.map(linha).join('')}<h3 class="rv-section">Atividade recente</h3>${feitos.length?feitos.slice(0,5).map(x=>`<div class="rv-history">${TACA[x.trofeu]||'🏅'} ${nome(x.jogador)} concluiu o nível ${x.nivel}</div>`).join(''):'<p>Ainda não há conquistas. O placar está tão vazio que dá para ouvir o eco.</p>'}</section>`,[]);
 document.getElementById('rv-jogar').onclick=abrirNivel;document.getElementById('rv-loja').onclick=lojaPets;document.getElementById('rv-colecao').onclick=colecaoPets;document.getElementById('rv-atualizar').onclick=rivalidade}
function lojaPets(){volta=rivalidade;estiloRivalidade();espera(async()=>{const e=await carregarEconomia();return ()=>desenharLoja(e)})}
function desenharLoja(e){const saldo=Number(e.carteira.saldo||0),ids=new Set(e.inventario.map(x=>x.pet_id));const html=e.pets.map(p=>petCard(p,ids.has(p.id),'loja')).join('');
 ui(`<section class="rv"><div class="rv-top"><div class="rv-kicker">Loja de criaturas</div><div class="rv-coins">🪙 ${saldo.toLocaleString('pt-BR')}</div><small>Seu saldo disponível</small></div><h2>🛍️ Loja de pets</h2><p>Escolha seu próximo companheiro. Cada compra é individual e descontada da sua carteira.</p>${html||'<div class="rv-empty">Nenhum pet disponível no catálogo.</div>'}</section>`,[['← Rivalidade',rivalidade],['Minha coleção 🐾',colecaoPets]]);
 const cards=[...document.querySelectorAll('#app .rv-card')];cards.forEach((card,i)=>{const p=e.pets[i];if(!p||ids.has(p.id))return;const b=card.querySelector('button');if(!b)return;if(saldo<Number(p.preco)){b.textContent='Moedas insuficientes';b.disabled=true;return}b.onclick=()=>comprarPet(p.id)})}
function comprarPet(id){espera(async()=>{const compra=await rpc('comprar_pet',{p_pet_id:id});const e=await carregarEconomia();return ()=>{fx(1);festa();desenharLoja(e);const aviso=document.createElement('div');aviso.className='rv-history';aviso.textContent=`🎉 ${compra.nome} agora faz parte da sua coleção!`;const topo=app.querySelector('.rv-top');if(topo)topo.after(aviso)}})}
function colecaoPets(){volta=rivalidade;estiloRivalidade();espera(async()=>{const e=await carregarEconomia();return ()=>desenharColecao(e)})}
function desenharColecao(e){const ids=new Set(e.inventario.map(x=>x.pet_id)),meus=e.pets.filter(p=>ids.has(p.id));ui(`<section class="rv"><div class="rv-top"><div class="rv-kicker">Seu álbum de criaturas</div><div class="rv-coins">🐾 ${meus.length} / ${e.pets.length}</div><small>Pets desbloqueados</small></div><h2>Minha coleção</h2>${meus.length?meus.map(p=>petCard(p,true,'colecao')).join(''):'<div class="rv-empty"><div style="font-size:48px">🥚</div><h3>Sua coleção está começando!</h3><p>Visite a loja e adote seu primeiro companheiro.</p></div>'}</section>`,[['← Rivalidade',rivalidade],['🛍️ Abrir loja',lojaPets]])}

function abrirNivel(){volta=rivalidade;espera(async()=>{const n=await rpc('ver_nivel');
  if(!n)return ()=>ui('<h2>Você venceu todos os níveis publicados! 🎉</h2>',[['Voltar',rivalidade,'go']]);
  return ()=>pergunta(n,[])})}
function pergunta(n,r){volta=rivalidade;const i=r.length;
  if(i===n.perguntas.length)return enviar(n,r);
  const q=n.perguntas[i];
  ui(`<p>Nível ${n.id} · ${esc(n.categoria)} · ${i+1} de ${n.perguntas.length} · referência ${n.tempo_ref}s</p><h2>${esc(q.p)}</h2>`,q.op.map((o,k)=>[o,()=>pergunta(n,[...r,k+1])]))}
function enviar(n,r){espera(async()=>{const x=await rpc('responder',{p_nivel:n.id,p_respostas:r});
  return ()=>{fx(x.passou);if(!x.passou)return ui(`<h2>Quase! ${x.erros} erros</h2><p>Para passar, erre no máximo 1.</p>`,[['Tentar de novo',abrirNivel,'go'],['Voltar',rivalidade]]);
    festa();ui(`<h1>${TACA[x.trofeu]}</h1><h2>Troféu ${esc(x.trofeu)}</h2><p>${x.segundos}s · +${x.moedas} moedas</p>`,[['Próximo nível',abrirNivel,'go'],['Ver placar',rivalidade]])}})}
const home3=home;home=()=>{home3();const b=document.createElement('button');b.textContent='🏆 Rivalidade';b.onclick=rivalidade;const ref=app.querySelector('button');ref.parentNode.insertBefore(b,ref)};

// Angee: mascotes ilustrados, equipar e coleção de cartas
const RV_ART={
 pingo:'assets/pingo.webp',biscoito:'assets/biscoito.webp',nuvem:'assets/nuvem.webp',
 toto:'assets/toto.webp',faísca:'assets/faisca.webp',luma:'assets/luma.webp',
 astro:'assets/astro.webp',safira:'assets/safira.webp'
};
const rvArt=id=>RV_ART[id]||'';
const rvImg=(id,nome)=>rvArt(id)?`<img class="rv-art" src="${rvArt(id)}" alt="${esc(nome)}" loading="lazy">`:'🐾';
const rvBaseCarregarEconomia=carregarEconomia;
carregarEconomia=async function(){
 const e=await rvBaseCarregarEconomia();
 try{
  e.cartas=await api('/rest/v1.inventario_cartas?select=id,carta_id,obtida_em,equipada,carta:cartas_catalogo(id,nome,raridade,classe,ataque,defesa,velocidade,descricao,arte)&order=obtida_em.desc'.replace('/rest/v1.','/rest/v1/'));
 }catch(err){e.cartas=[];e.erroCartas=err.message}
 return e;
};
const rvStyleCards=`
#app .rv-art{width:100%;height:100%;object-fit:contain;border-radius:18px}
#app .rv-avatar{overflow:hidden}
#app .rv-equipped{background:#d9f7e7!important;border-color:#23845a!important}
#app .rv-card-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#app .rv-card-item{background:#fff;border:2px solid #282044;border-radius:18px;padding:10px;text-align:center}
#app .rv-card-item img{width:100%;aspect-ratio:1;object-fit:contain;background:#f5efff;border-radius:12px}
#app .rv-card-item h3{font-size:16px;margin:6px 0 2px}
#app .rv-stat{font-size:12px;font-weight:800;color:#684b83}
#app .rv-comum .rv-card-item{border-color:#aeb8c5}
#app .rv-raro .rv-card-item{border-color:#38ad91;box-shadow:0 0 9px #38ad9144}
#app .rv-epico .rv-card-item{border-color:#a46bdf;box-shadow:0 0 12px #a46bdf55}
#app .rv-lendario .rv-card-item{border-color:#e69a22;box-shadow:0 0 16px #ffc34d88}
`;
const rvOldStyle=estiloRivalidade;
estiloRivalidade=function(){rvOldStyle();if(!document.getElementById('angee-rv-art-css')){const st=document.createElement('style');st.id='angee-rv-art-css';st.textContent=rvStyleCards;document.head.appendChild(st)}};
const rvOldPetCard=petCard;
petCard=function(p,possui,modo){
 const rar=RARIDADE[p.raridade]||'comum', equipado=modo==='colecao'&&dadosEconomia.inventario.some(x=>x.pet_id===p.id&&x.equipado);
 return `<article class="rv-card rv-${rar}"><div class="rv-pet"><div class="rv-avatar">${rvImg(p.id,p.nome)}</div><div><span class="rv-tag">${esc(p.raridade)}</span><h3>${esc(p.nome)} ${equipado?'★':''}</h3><p>${esc(p.especie)}</p><p>${esc(p.descricao)}</p></div></div>${modo==='loja'?`<div class="rv-price">🪙 ${Number(p.preco).toLocaleString('pt-BR')} moedas</div>`:''}${equipado?'<button class="rv-equipped" disabled>✓ Equipado</button>':possui&&modo==='colecao'?`<button class="rv-equip" data-pet="${esc(p.id)}">Equipar</button>`:possui?'<button class="rv-owned" disabled>✓ Já é seu</button>':modo==='loja'?'<button class="go">Adotar este pet</button>':''}</article>`;
};
const rvOldColecao=desenharColecao;
desenharColecao=function(e){
 dadosEconomia=e;
 const ids=new Set(e.inventario.map(x=>x.pet_id)),meus=e.pets.filter(p=>ids.has(p.id));
 const ativo=e.inventario.find(x=>x.equipado);
 ui(`<section class="rv"><div class="rv-top"><div class="rv-kicker">Seu companheiro ativo</div><div class="rv-coins">${ativo?esc((e.pets.find(p=>p.id===ativo.pet_id)||{}).nome||'Pet equipado'):'Nenhum pet equipado'}</div><small>${meus.length} pets desbloqueados de ${e.pets.length}</small></div><h2>Minha coleção</h2>${meus.length?meus.map(p=>petCard(p,true,'colecao')).join(''):'<div class="rv-empty">Sua coleção está começando!</div>'}<h3 class="rv-section">Cartas colecionáveis</h3>${rvRenderCartas(e.cartas||[])}</section>`,[['← Rivalidade',rivalidade],['🛍️ Abrir loja',lojaPets]]);
 document.querySelectorAll('#app .rv-equip').forEach(b=>b.onclick=()=>equiparPet(b.dataset.pet));
};
function rvRenderCartas(cartas){
 if(!cartas.length)return '<div class="rv-empty">Nenhuma carta encontrada ainda. O álbum está aguardando suas conquistas.</div>';
 return `<div class="rv-card-grid">${cartas.map(x=>{const c=x.carta||{},r=RARIDADE[c.raridade]||'comum';return `<article class="rv-card-item rv-${r}">${c.arte?`<img src="${esc(c.arte)}" alt="${esc(c.nome)}">`:'<div style="font-size:48px">🃏</div>'}<h3>${esc(c.nome||'Carta')}</h3><span class="rv-tag">${esc(c.raridade||'Comum')}</span><div class="rv-stat">${esc(c.classe||'') } · ATQ ${Number(c.ataque||0)} · DEF ${Number(c.defesa||0)} · VEL ${Number(c.velocidade||0)}</div><p>${esc(c.descricao||'')}</p></article>`}).join('')}</div>`;
}
async function equiparPet(id){
 espera(async()=>{const r=await rpc('equipar_pet',{p_pet_id:id});const e=await carregarEconomia();return ()=>{fx(1);desenharColecao(e);const a=document.createElement('div');a.className='rv-history';a.textContent=`⭐ ${r.nome} agora é seu companheiro ativo!`;document.querySelector('#app .rv-top')?.after(a)}});
}

home();
