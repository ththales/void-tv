// Sessão nas páginas EJS: mostra o nome do usuário logado no menu do avatar e
// faz o "Sair" (limpa a sessão guardada pelo login e volta para a tela de login).
(function () {
    const CHAVE_SESSAO = "voidtv.auth";
    let sessao = null;
    try {
        sessao = JSON.parse(localStorage.getItem(CHAVE_SESSAO));
    } catch {
        sessao = null;
    }

    const nome = document.getElementById("menu-usuario-nome");
    if (nome) {
        nome.textContent = sessao?.usuario ? `Olá, ${sessao.usuario.nome.split(" ")[0]}` : "Visitante";
    }

    const sair = document.getElementById("menu-sair");
    if (sair) {
        if (!sessao) sair.textContent = "Entrar";
        sair.addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.removeItem(CHAVE_SESSAO);
            window.location.href = "/";
        });
    }
})();
