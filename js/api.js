// "function" cria uma função chamada carregarCartao.
// O parâmetro "cartao" é o elemento HTML de UM cartão (<article class="cartao-pokemon">).
// "async" marca a função como assíncrona: dentro dela podemos usar "await"
// para esperar a internet responder, e ela sempre devolve uma Promise.
async function carregarCartao(cartao) {

  // ---------- 1. Encontrar os elementos que vamos preencher ----------
  // querySelector procura DENTRO do cartão o primeiro elemento com aquela classe.
  // Procurar dentro do "cartao" (e não no document) faz cada cartão mexer
  // só nas próprias partes, sem confundir com os outros cartões da página.
  const id = cartao.querySelector('.numero-id');
  const nome = cartao.querySelector('.pokemon-nome');
  const imagem = cartao.querySelector('.imagem-pokemon');
  const tipo = cartao.querySelector('.tipo-pokemon');
  const altura = cartao.querySelector('.altura-pokemon');
  const peso = cartao.querySelector('.peso-pokemon');

  // ---------- 2. Montar o endereço da API ----------
  // As crases `...` permitem colocar variáveis dentro do texto com ${ }.
  // id.dataset.numero lê o atributo data-numero do HTML (ex.: data-numero="130").
  // encodeURIComponent deixa o valor seguro para uso em uma URL.
  // Resultado final, por exemplo: https://pokeapi.co/api/v2/pokemon/130
  const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(id.dataset.numero)}`;

  // ---------- 3. Tentar buscar os dados ----------
  // try/catch: o código dentro do "try" é executado normalmente.
  // Se der qualquer erro nele, o programa pula para o "catch" em vez de quebrar.
  try { /* verifica se o servidor esta funcionando*/

    // fetch envia o pedido para a API.
    // await faz o código esperar a resposta chegar antes de seguir para a próxima linha.
    const resposta = await fetch(url);

    // resposta.ok é false quando o servidor responde com erro (como 404).
    // O fetch não considera isso um erro sozinho, então verificamos aqui.
    if (!resposta.ok) {
      // "throw" lança um erro de propósito, e o código pula para o catch.
      throw new Error('Pokémon não encontrado.');
    }

    // A resposta chega em formato JSON (texto). O .json() transforma esse texto
    // em um objeto JavaScript, de onde podemos ler pokemon.name, pokemon.id etc.
    // Também precisa de await, porque a conversão leva um tempinho.
    const pokemon = await resposta.json();

    // ---------- 4. Colocar os dados na página ----------

    // textContent troca o texto do elemento. Aqui coloca o número do Pokémon.
    // (O CSS já escreve "ID: " antes, com ::before.)
    id.textContent = `#${pokemon.id}`;

    // Coloca o nome. O CSS deixa a primeira letra maiúscula (capitalize).
    nome.textContent = pokemon.name;

    // pokemon.types é uma lista de tipos, como [água] ou [grama, veneno].
    // .map() percorre a lista e transforma cada tipo em um pedaço de HTML,
    // um <span> com a classe igual ao nome do tipo (o CSS usa essa classe para a cor).
    // .join('') junta todos esses pedaços em um único texto.
    // innerHTML insere esse texto na página como HTML de verdade.
    tipo.innerHTML = pokemon.types
      .map((t) => `<span class="${t.type.name}">${t.type.name}</span>`)
      .join('');

    // A API entrega a altura em decímetros e o peso em hectogramas.
    // Dividir por 10 converte para metros e quilogramas.
    altura.textContent = `${pokemon.height / 10} m`;
    peso.textContent = `${pokemon.weight / 10} kg`;

    // src define o endereço da imagem. Pegamos a arte oficial do Pokémon.
    // Os colchetes ['official-artwork'] são necessários porque o nome tem hífen.
    imagem.src = pokemon.sprites.other['official-artwork'].front_default;

    // alt é o texto alternativo da imagem, lido por leitores de tela.
    imagem.alt = pokemon.name;
<<<<<<< HEAD

  // ---------- 5. Se algo deu errado ----------
  // "erro" guarda o que aconteceu. erro.message é a mensagem, como
  // 'Pokémon não encontrado.' ou um erro de internet.
  } catch (erro) {
    // Mostra a mensagem no lugar do nome, para a pessoa ver que deu problema.
    nome.textContent = erro.message;
  }
}

// ---------- 6. Executar a função em todos os cartões ----------
// querySelectorAll devolve TODOS os elementos com a classe .cartao-pokemon.
// forEach percorre a lista e chama carregarCartao uma vez para cada cartão,
// passando o cartão como parâmetro.
// Como a função é assíncrona, os pedidos à API acontecem ao mesmo tempo.
document.querySelectorAll('.cartao-pokemon').forEach(carregarCartao);
=======
    return true;
  } catch (erro) {
    nome.textContent = erro instanceof Error ? erro.message : 'Erro ao carregar Pokémon.';
    return false;
  }
}

const cartoes = Array.from(document.querySelectorAll('.cartao-pokemon'));
const grade = document.querySelector('.grade-exemplos');
const botaoNovosPokemon = document.querySelector('.botao-novos-pokemon');

if (botaoNovosPokemon) {
  botaoNovosPokemon.disabled = true;
}

const carregamentoInicial = Promise.all(cartoes.map(carregarCartao));

if (grade && botaoNovosPokemon) {
  carregamentoInicial.then(() => {
    botaoNovosPokemon.disabled = false;
  });

  const tipoPokemon = grade.dataset.tipoPokemon;
  const idsExibidos = new Set(
    cartoes.map((cartao) => Number(cartao.querySelector('.numero-id').dataset.numero))
  );

  botaoNovosPokemon.addEventListener('click', async () => {
    botaoNovosPokemon.disabled = true;
    botaoNovosPokemon.textContent = 'Carregando...';

    try {
      const resposta = await fetch(`https://pokeapi.co/api/v2/type/${encodeURIComponent(tipoPokemon)}`);
      if (!resposta.ok) {
        throw new Error('Não foi possível buscar Pokémon desse tipo.');
      }

      const dadosTipo = await resposta.json();
      const candidatos = dadosTipo.pokemon
        .map(({ pokemon }) => Number(pokemon.url.split('/').filter(Boolean).pop()))
        .filter((id) => Number.isInteger(id) && id > 0 && !idsExibidos.has(id));

      for (let indice = candidatos.length - 1; indice > 0; indice -= 1) {
        const indiceAleatorio = Math.floor(Math.random() * (indice + 1));
        [candidatos[indice], candidatos[indiceAleatorio]] =
          [candidatos[indiceAleatorio], candidatos[indice]];
      }

      if (candidatos.length < cartoes.length) {
        throw new Error('Não há mais seis Pokémon novos desse tipo para exibir.');
      }

      const novosIds = candidatos.slice(0, cartoes.length);
      novosIds.forEach((id) => idsExibidos.add(id));

      cartoes.forEach((cartao, indice) => {
        cartao.querySelector('.numero-id').dataset.numero = String(novosIds[indice]);
      });

      const resultados = await Promise.all(cartoes.map(carregarCartao));
      if (resultados.some((carregado) => !carregado)) {
        alert('Alguns Pokémon não puderam ser carregados. Tente novamente.');
      }
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : 'Erro inesperado ao carregar Pokémon.';
      alert(mensagem);
    } finally {
      botaoNovosPokemon.disabled = false;
      botaoNovosPokemon.textContent = 'Carregar outros 6 Pokémon';
    }
  });
}
>>>>>>> ze
