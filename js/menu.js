const botaoMenu = document.getElementById("botaoMenu");
const menuNavegacao = document.getElementById("menuNavegacao");

function alternarMenu(abrir) {
    menuNavegacao.classList.toggle("aberto", abrir);
    botaoMenu.setAttribute("aria-expanded", String(abrir));
    botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    botaoMenu.textContent = abrir ? "✕" : "☰";
}

botaoMenu.addEventListener("click", () => {
    alternarMenu(!menuNavegacao.classList.contains("aberto"));
});

menuNavegacao.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => alternarMenu(false));
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 800) alternarMenu(false);
});
