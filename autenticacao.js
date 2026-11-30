const formularioCadastro = document.getElementById("formCadastro");

if (formularioCadastro) {
    formularioCadastro.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const nome = document.getElementById("nomeCadastro").value.trim();
        const email = document.getElementById("emailCadastro").value.trim();
        const senha = document.getElementById("senhaCadastro").value;

        const mensagem = document.getElementById("mensagemCadastro");
        const botao = formularioCadastro.querySelector("button[type='submit']");

        mensagem.textContent = "Realizando cadastro...";
        botao.disabled = true;

        const {data, error} = await supabaseClient.auth.signUp({
            email: email,
            password: senha,
            options: {
                data: {
                    nome: nome
                }
            }
        });

        botao.disabled = false;

        if (error) {
            console.error("Erro completo do Supabase:", error);
            mensagem.textContent = "Erro ao cadastrar: " + error.message;
            return;
        }

        mensagem.textContent = "Cadastro realizado! Confira seu e-mail para confirmar sua conta.";

        formularioCadastro.reset();
    });
}

// LOGIN DE USUÁRIO
const formularioLogin = document.getElementById("formLogin");

if (formularioLogin) {
    formularioLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const email = document.getElementById("emailLogin").value.trim();
        const senha = document.getElementById("senhaLogin").value;

        const mensagem = document.getElementById("mensagemLogin");
        const botao = formularioLogin.querySelector("button[type='submit']");

        mensagem.textContent = "Realizando login...";
        botao.disabled = true;

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: senha
        });

        botao.disabled = false;

        if (error) {
            console.error("Erro ao realizar login:", error);
            mensagem.textContent = "E-mail ou senha incorretos.";
            return;
        }

        console.log("Login realizado:", data.user);

        mensagem.textContent = "Login realizado com sucesso!";

        window.location.href = "../index.html";
    });
}