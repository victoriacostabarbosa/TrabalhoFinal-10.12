async function carregarCartao(cartao) {
  const id = cartao.querySelector('.numero-id');
  const nome = cartao.querySelector('.pokemon-nome');
  const imagem = cartao.querySelector('.imagem-pokemon');
  const tipo = cartao.querySelector('.tipo-pokemon');
  const altura = cartao.querySelector('.altura-pokemon');
  const peso = cartao.querySelector('.peso-pokemon');

  const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(id.dataset.numero)}`;

  try {
    const resposta = await fetch(url);
    if (!resposta.ok) {
      throw new Error('Pokémon não encontrado.');
    }
    const pokemon = await resposta.json();

    id.textContent = `#${pokemon.id}`;
    nome.textContent = pokemon.name;
    tipo.innerHTML = pokemon.types
      .map((t) => `<span class="${t.type.name}">${t.type.name}</span>`)
      .join('');
    altura.textContent = `${pokemon.height / 10} m`;
    peso.textContent = `${pokemon.weight / 10} kg`;
    imagem.src = pokemon.sprites.other['official-artwork'].front_default;
    imagem.alt = pokemon.name;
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