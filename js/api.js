async function carregarCartao(cartao) { /*define uma função que recebe um parâmetro chamado cartao, que é o elemento HTML do cartão.*/
  /*marca a função como assíncrona. Isso permite usar await dentro dela e faz a função sempre devolver uma Promise.*/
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
  } catch (erro) {
    nome.textContent = erro.message;
  }
}

document.querySelectorAll('.cartao-pokemon').forEach(carregarCartao);