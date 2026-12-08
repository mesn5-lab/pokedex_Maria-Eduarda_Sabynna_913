/* =====================================================================
   POKÉDEX COM URLs AMIGÁVEIS
   ---------------------------------------------------------------------
   Rotas que o site deve ter:
     #/lista              -> lista dos 151 primeiros pokémons
     #/pokemon/pikachu    -> detalhe de um pokémon (o "slug" é o nome)
     qualquer outra coisa -> página "não encontrada" (404)

   O que JÁ ESTÁ PRONTO (não precisa mexer):
     - Chamadas à API:  buscarListaPokemons() e buscarPokemon(nome)
     - Templates HTML:  criarCard(), htmlDetalhe(), htmlCarregando()...

   O que VOCÊS vão fazer:
     - Tudo que está abaixo de "ZONA DOS ALUNOS", seguindo os TODOs 1 a 8.
   ===================================================================== */

const API = 'https://pokeapi.co/api/v2';
const app = document.getElementById('app');
const cache = {};

/* ---------------------------------------------------------------------
   API (PRONTO)
   --------------------------------------------------------------------- */

// Retorna um array: [{ id, nome, imagem }, ...] com os 151 primeiros pokémons.
async function buscarListaPokemons() {
  if (cache.lista) return cache.lista;

  const resposta = await fetch(`${API}/pokemon?limit=151`);
  if (!resposta.ok) throw new Error('Não foi possível carregar a lista.');
  const dados = await resposta.json();

  cache.lista = dados.results.map((p) => {
    const id = Number(p.url.split('/').filter(Boolean).pop());
    return { id, nome: p.name, imagem: urlImagem(id) };
  });
  return cache.lista;
}

// Recebe o nome (ou o número) e retorna os dados do pokémon.
// Se o pokémon NÃO existir, retorna null (isso é útil para a página 404!).
async function buscarPokemon(nome) {
  const chave = String(nome).toLowerCase();
  if (cache[chave]) return cache[chave];

  const resposta = await fetch(`${API}/pokemon/${encodeURIComponent(chave)}`);
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error('Não foi possível carregar o pokémon.');
  const d = await resposta.json();

  const pokemon = {
    id: d.id,
    nome: d.name,
    imagem: urlImagem(d.id),
    altura: d.height / 10, // metros
    peso: d.weight / 10,   // kg
    tipos: d.types.map((t) => t.type.name),
    stats: d.stats.map((s) => ({ nome: s.stat.name, valor: s.base_stat })),
  };
  cache[chave] = pokemon;
  return pokemon;
}

function urlImagem(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

/* ---------------------------------------------------------------------
   TEMPLATES HTML (PRONTO)
   --------------------------------------------------------------------- */

function htmlCarregando() {
  return `<p class="aviso">Carregando...</p>`;
}

function htmlAviso(mensagem) {
  return `<p class="aviso">${mensagem}</p>`;
}

function htmlErro(mensagem) {
  return `<p class="aviso erro">${mensagem}</p>`;
}

// Um card da lista. O parâmetro "link" é o href que o card deve ter.
function criarCard(pokemon, link) {
  return `
    <li>
      <a class="card" href="${link}">
        <img src="${pokemon.imagem}" alt="" loading="lazy">
        <span class="numero">#${String(pokemon.id).padStart(3, '0')}</span>
        <span class="nome">${pokemon.nome}</span>
      </a>
    </li>`;
}

// A página de detalhe. O parâmetro "linkVoltar" é o href do botão voltar.
function htmlDetalhe(pokemon, linkVoltar) {
  const tipos = pokemon.tipos
    .map((t) => `<li class="tipo tipo-${t}">${t}</li>`)
    .join('');

  const stats = pokemon.stats
    .map((s) => `
      <span class="rotulo">${s.nome}</span>
      <div class="barra"><span style="width:${Math.min(s.valor / 255 * 100, 100)}%"></span></div>
      <span>${s.valor}</span>`)
    .join('');

  return `
    <a class="voltar" href="${linkVoltar}">Voltar para a lista</a>
    <article class="detalhe">
      <img src="${pokemon.imagem}" alt="${pokemon.nome}">
      <div>
        <span class="numero">#${String(pokemon.id).padStart(3, '0')}</span>
        <h1>${pokemon.nome}</h1>
        <ul class="tipos">${tipos}</ul>
        <dl class="medidas">
          <div><dt>Altura</dt><dd>${pokemon.altura} m</dd></div>
          <div><dt>Peso</dt><dd>${pokemon.peso} kg</dd></div>
        </dl>
        <div class="stats">${stats}</div>
      </div>
    </article>`;
}

/* =====================================================================
   ======================  ZONA DOS ALUNOS  ============================
   ===================================================================== */

/* ---------------------------------------------------------------------
   TODO 1 — Ler a rota atual
   ---------------------------------------------------------------------
   Complete a função para transformar o hash da URL em um array.

     URL                          location.hash         segmentos
     index.html#/lista            "#/lista"             ["lista"]
     index.html#/pokemon/pikachu  "#/pokemon/pikachu"   ["pokemon", "pikachu"]
     index.html                   ""                    []

   Passos sugeridos:
     a) pegue location.hash
     b) remova o "#/" do começo  (dica: .replace('#/', ''))
     c) separe por "/"           (dica: .split('/'))
     d) remova itens vazios      (dica: .filter(Boolean))
   Teste com console.log(obterRota()) no DevTools (F12).
   --------------------------------------------------------------------- */
function obterRota() {
  // TODO 1: escreva seu código aqui

  const segmentos = location.hash
      .replace('#/', '')
      .split('/')
      .filter(Boolean);

  return { segmentos}; 
}

/* ---------------------------------------------------------------------
   TODO 2 e 3 — O roteador
   ---------------------------------------------------------------------
   O roteador olha a URL e decide qual "página" mostrar.
   --------------------------------------------------------------------- */
async function roteador() {
  const { segmentos } = obterRota();

  // TODO 2: rota padrão.
  //   Se segmentos estiver vazio (ninguém digitou rota), redirecione
  //   para "#/lista" mudando location.hash e depois use "return".

  if(segmentos.length === 0){
    location.hash = '#/lista';
    return; // o hashchange vai chamar o roteador de novo, já com a rota preenchida
  }
  
    // TODO 3: escolher a página.
  //   const [pagina, parametro] = segmentos;
  //   - se pagina === 'lista'   -> await renderizarLista()
  //   - se pagina === 'pokemon' -> await renderizarDetalhe(parametro)
  //   - qualquer outra coisa    -> renderizarNaoEncontrado()
  //   Dica: use um switch ou if/else.
  //   Chame também atualizarMenu(pagina) (TODO 8).

  const[pagina,parametro] = segmentos;
  atualizarMenu(pagina);

  switch(pagina){
    case 'lista': await renderizarLista(); break;
    case 'pokemon': await renderizarDetalhe(parametro); break;
    default: renderizarNaoEncontrado(); break;
  }

}

/* ---------------------------------------------------------------------
   TODO 4 — Ligar o roteador aos eventos do navegador
   ---------------------------------------------------------------------
   O roteador precisa rodar em dois momentos:
     a) quando a página abre (evento "load")
     b) quando o hash da URL muda (evento "hashchange")

   Use window.addEventListener(...) para os dois eventos.
   Sem isso, clicar nos links não muda nada na tela!
   --------------------------------------------------------------------- */

// TODO 4: escreva seus addEventListener aqui
window.addEventListener('load', roteador);
window.addEventListener('hashchange', roteador);


/* ---------------------------------------------------------------------
   TODO 5 — Página: lista de pokémons
   ---------------------------------------------------------------------
   a) Mostre htmlCarregando() em app.innerHTML.
   b) Busque os dados com: const pokemons = await buscarListaPokemons();
   c) Para cada pokémon, gere um card com criarCard(pokemon, link).
      O link deve ser a URL amigável do detalhe:
          "#/pokemon/" + pokemon.nome       ->  #/pokemon/bulbasaur
   d) Monte tudo dentro de:
          <h1>Pokémons</h1>
          <ul class="grade"> ...cards... </ul>
      (dica: pokemons.map(...).join(''))
   e) Envolva em try/catch. No catch, mostre htmlErro(erro.message).
   --------------------------------------------------------------------- */
async function renderizarLista() {
  // TODO 5: escreva seu código aqui

  app.innerHTML = htmlCarregando(); //mostra carregamento

  try{ //testar e ver se tem algum erro
    const pokemons = await buscarListaPokemons(); //esperar o tempo de carregamento
    const cards = pokemons
        .map((pokemon) => //pega cada pokemon e transforma em um card html
            criarCard(pokemon, '#/pokemon/' + pokemon.nome) //link de cada um
        )
        .join(''); //junta tudo em um texto só

    app.innerHTML = ` 
        <h1>Pokémons</h1>
        <ul class="grade">
          ${cards}
        </ul>`; //troca o carregamento pelo card pronto
  } catch (erro) { //mostra o erro em vez de quebrar a pagina
    app.innerHTML = htmlErro(erro.message);
  }
}

/* ---------------------------------------------------------------------
   TODO 6 — Página: detalhe do pokémon
   ---------------------------------------------------------------------
   Recebe o "slug" da URL (ex.: "pikachu").

   a) Se não houver slug, chame renderizarNaoEncontrado() e dê return.
   b) Mostre htmlCarregando().
   c) const pokemon = await buscarPokemon(slug);
   d) Se pokemon for null (não existe), chame renderizarNaoEncontrado().
   e) Senão, mostre htmlDetalhe(pokemon, '#/lista') em app.innerHTML.
   f) Envolva em try/catch e mostre htmlErro(...) se der erro de rede.
   --------------------------------------------------------------------- */
async function renderizarDetalhe(slug) {
  // TODO 6: escreva seu código aqui

  if(!slug){ //nome que veio da URL
    renderizarNaoEncontrado();
    return;
  }

  app.innerHTML = htmlCarregando(); 

  try{
    const pokemon = await buscarPokemon(slug); //busca os dados do pokemon na api

    if(pokemon === null){
        renderizarNaoEncontrado();
        return; //não existe
    }

    app.innerHTML = htmlDetalhe(pokemon, '#/lista'); //mostra a lista se deu tudo certo
  } catch (erro){
    app.innerHTML = htmlErro(erro.message);
  }
}

/* ---------------------------------------------------------------------
   TODO 7 — Página 404
   ---------------------------------------------------------------------
   Mostre uma mensagem clara de que a página não existe e um link
   para voltar à lista. Exemplo de conteúdo:
       <h1>Página não encontrada</h1>
       <p>A rota <code>...</code> não existe. <a href="#/lista">Voltar</a></p>
   Dica: location.hash tem a rota que o usuário tentou acessar.
   --------------------------------------------------------------------- */
function renderizarNaoEncontrado() {
  // TODO 7: escreva seu código aqui

  app.innerHTML = `
    <section class="aviso erro">
      <h1>Página não encontrada</h1>
      <p>
        A rota <code>${location.hash /*coloca o endereço*/}</code> não existe.
      </p> 
      
      <a href="#/lista">Voltar para a lista</a>
    </section>`; //diz que não existe 

}

/* ---------------------------------------------------------------------
   TODO 8 — Destacar o link ativo no menu
   ---------------------------------------------------------------------
   Recebe o nome da página atual ("lista", "pokemon", ...).

   Percorra os links do menu (document.querySelectorAll('.menu a'))
   e use classList.toggle('ativo', condicao) para marcar somente aquele
   cujo link.dataset.pagina seja igual à página atual.
   --------------------------------------------------------------------- */
function atualizarMenu(pagina) {
  // TODO 8: escreva seu código aqui

  const links = document.querySelectorAll('.menu a'); //pega todos os links do menu

  links.forEach((link) => {
    link.classList.toggle( //verdadeiro: adiciona; falso: remove
        'ativo',
        link.dataset.pagina === pagina //lê o do html, compara com a página atual
    );
  });
}

/* ---------------------------------------------------------------------
   DESAFIOS (só depois de terminar os TODOs 1 a 8)
   ---------------------------------------------------------------------
   A) Mude document.title em cada página (ex.: "Pikachu - Pokédex").
   B) Aceite também o número na URL: #/pokemon/25 deve abrir o Pikachu.
      (A API já aceita número, o que muda no seu código?)
   C) No detalhe, crie links "anterior" e "próximo" (#/pokemon/<id±1>).
   D) Crie a rota #/tipo/fire que lista só os pokémons daquele tipo.
   --------------------------------------------------------------------- */
