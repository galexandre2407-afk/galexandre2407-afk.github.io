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
// só desenha a resposta se a pessoa ainda estiver esperando nesta tela
async function espera(tarefa){ui('<h2 id="carrega">Carregando...</h2>');const marca=document.getElementById('carrega');
  try{const desenha=await tarefa();if(marca.isConnected)desenha()}
  catch(e){if(marca.isConnected)ui(`<h2>Não deu certo</h2><p>${esc(e.message)}</p>`,[['Tentar de novo',rivalidade,'go'],['Sair da conta',sairConta]])}}
function sairConta(){guarda(null);rivalidade()}
function rivalidade(){volta=()=>home();if(!ses)return entrar();
  espera(async()=>{
    const perfis=await api('/rest/v1/perfis?select=id,nome,dupla_id'),eu=perfis.find(p=>p.id===ses.user.id);
    if(!eu)return ()=>pedirNome();
    if(!eu.dupla_id)return ()=>parear();
    const [duplas,feitos]=await Promise.all([api('/rest/v1/duplas?select=codigo'),api('/rest/v1/conquistas?select=jogador,nivel,trofeu,segundos,moedas&order=feito_em.desc')]);
    return ()=>painel(eu,perfis,duplas[0].codigo,feitos)})}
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
function painel(eu,perfis,codigo,feitos){
  const nome=id=>esc((perfis.find(p=>p.id===id)||{}).nome||'?');
  const linha=p=>{const f=feitos.filter(x=>x.jogador===p.id),media=f.length?Math.round(f.reduce((s,x)=>s+x.segundos,0)/f.length):0;
    return `<div class="box"><b>${esc(p.nome)}</b><br>Níveis: ${f.length} · Moedas: ${f.reduce((s,x)=>s+x.moedas,0)} · Média: ${media}s<br>${f.map(x=>TACA[x.trofeu]||'').join('')}</div>`};
  ui(`<h2>Rivalidade</h2>${perfis.length<2?`<div class="box">Mande este código para seu par:<div class="big">${esc(codigo)}</div></div>`:''}${perfis.map(linha).join('')}<p>${feitos.slice(0,5).map(x=>`${TACA[x.trofeu]||''} ${nome(x.jogador)} concluiu o nível ${x.nivel}`).join('<br>')}</p>`,
    [['▶ Jogar meu próximo nível',abrirNivel,'go'],['Atualizar',rivalidade],['Sair da conta',sairConta],['Voltar',()=>home()]])}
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
home();
