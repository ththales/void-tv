// Login da página inicial (EJS): valida os campos e autentica na API própria
// (POST /api/auth/login). A sessão é guardada com a mesma chave usada pelo React,
// então quem entra aqui também fica logado no catálogo (/app/).
const CHAVE_SESSAO = "voidtv.auth";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("floatingInput");
const passwordInput = document.getElementById("floatingPassword");
const loginError = document.getElementById("loginError");
const botao = loginForm.querySelector("button[type=submit]");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    loginError.textContent = "";

    if (email === "" || password === "") {
        loginError.textContent = "Preencha o e-mail e a senha.";
        return;
    }

    if (!emailInput.checkValidity()) {
        loginError.textContent = "Digite um endereço de e-mail válido.";
        return;
    }

    if (password.length < 6) {
        loginError.textContent = "A senha deve possuir pelo menos 6 caracteres.";
        return;
    }

    botao.disabled = true;
    try {
        const resp = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha: password })
        });
        const dados = await resp.json().catch(() => null);

        if (!resp.ok) {
            loginError.textContent = dados?.erro || "Não foi possível entrar. Tente novamente.";
            return;
        }

        localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ token: dados.token, usuario: dados.usuario }));
        window.location.href = "/home";
    } catch {
        loginError.textContent = "Não foi possível conectar ao servidor.";
    } finally {
        botao.disabled = false;
    }
});
