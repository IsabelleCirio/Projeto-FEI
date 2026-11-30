//Uso de IA para usar e entender o supabase (banco de dados) 

//LISTA DE COISAS PARA ACRESCENTAR (NÃO FORAM IMPLEMENTADAS):
// - BOTÃO DE MUDAR O PAINEL PARA NOTURNO OU CLARO
// - ACRESCENTAR FILTRO DE VALOR E AVALIAÇÃO
// - FAZER UMA REGIÃO PARA OS ADMINISTRADORES
// - MODIFICAR O FRETE PARA USAR A API DOS CORREIOS
// - FAZER COM QUE OS BENEFÍCIOS DO PLANO APAREÇAM NA PÁGINA DE CONTA
// - SUBSTITUIR O ALERT DA CONSULTA POR UM POPUP

let produtos = [];
let enderecoAtualId = null;

//Função fetch para acrescentar o header para todas as páginas
//Evita repetição de código
function carregarHeader() {
    fetch("/components/header.html")
        .then(resposta => {
            if (!resposta.ok) {
                throw new Error("Não foi possível carregar o menu");
            }
            return resposta.text();
        })
        .then(html => {
            document.getElementById("header-container").innerHTML = html;
            atualizarAutenticacaoHeader();
            configurarPesquisaProdutos();
        })
        .catch(erro => {console.error(erro);});
}

// Configura o campo de pesquisa do header
function configurarPesquisaProdutos() {
    const campoPesquisa = document.getElementById("pesquisa-produtos");

    if (!campoPesquisa) return;

    // Pesquisa enquanto o usuário digita na loja
    campoPesquisa.addEventListener("input", () => {
        aplicarBuscaProdutos(campoPesquisa.value.trim());
    });
}


// Filtra os cards de produtos exibidos na loja
function aplicarBuscaProdutos(termo) {
    const gradeProdutos = document.querySelector(".grid-produtos");

    if (!gradeProdutos) return;

    const cards = gradeProdutos.querySelectorAll(".card-produto");
    termo = termo.trim().toLowerCase();

    let encontrados = 0;
    cards.forEach(card => {
        const informacoes = card.textContent.toLowerCase();
        const corresponde = informacoes.includes(termo);
        card.hidden = !corresponde;
        if (corresponde) encontrados++;
    });
}

// Função que atualiza o cabeçalho conforme o usuário autenticado. Ou seja, se o usuário não
// estiver autenticado aparecerá os botões de entrar e cadastrar ao invés do nome do usuário
async function atualizarAutenticacaoHeader() {
    const area = document.getElementById("autenticacao-header");

    const {data: { user }, error} = await supabaseClient.auth.getUser();

    if (error) {
        console.error("Erro ao verificar autenticação:", error);
        return;
    }

    // Se não houver usuário logado, mantém Entrar e Cadastrar
    if (!user) {return;}

    // Recupera o nome enviado durante o cadastro
    const nome = user.user_metadata?.nome || user.email;

    area.innerHTML = "";

    const saudacao = document.createElement("span");
    saudacao.textContent = nome;

    const botaoSair = document.createElement("button");
    botaoSair.type = "button";
    botaoSair.className = "secundario";
    botaoSair.textContent = "Sair";

    botaoSair.addEventListener("click", async () => {
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            console.error("Erro ao sair:", error);
            alert("Não foi possível encerrar sua sessão.");
            return;
        }

        window.location.href = "/index.html";
    });

    area.appendChild(saudacao);
    area.appendChild(botaoSair);
}

//Função fetch para acrescentar a sidebar para todas as páginas
//Evita repetição de código
function carregarSidebar() {
    fetch("/components/sidebar.html").then(resposta => {
            if (!resposta.ok) {
                throw new Error("Não foi possível carregar o menu");}
            return resposta.text();
        })
        .then(html => {
            document.getElementById("sidebar-container").innerHTML = html;
            adicionarAtivo()
            logadoSidebar()
        })
        .catch(erro => {
            console.error(erro);
        });
}

async function logadoSidebar() {
    const itensCasoDeslogado = document.querySelectorAll('[data-categoria="off-se-deslogado"]');

    const {data: { session }, error} = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Erro ao verificar sessão:", error);
        return;
    }

    const usuarioLogado = !!session?.user;

    itensCasoDeslogado.forEach(item => {
        item.classList.toggle("escondido", !usuarioLogado);
    });
}

//Função para mudar a classe ativo na sidebar
function adicionarAtivo() {
    let linkAtual = window.location.pathname;

    if (linkAtual != "/index.html") {
        let index = document.querySelector(".ativo")
        index.classList.remove("ativo")
        index.classList.add("botoes-nav")
    }

    const linksBotoes = document.querySelectorAll('.sidebarNav div');

    linksBotoes.forEach(botao => {
        const link = botao.querySelector("a")
        const hrefL = link.getAttribute("href");

        if(".." + linkAtual === hrefL || linkAtual === hrefL) {
            botao.classList.add("ativo");
        }
    });
}

//Função para ativar a classe selecionado no filtro de loja
function filtrar() {
    const filtroLoja = document.querySelectorAll("[data-categoria]");

    filtroLoja.forEach(filtro => {
        filtro.addEventListener("click", () => {
            filtroLoja.forEach(filtroRetira => {
                filtroRetira.classList.remove("selecionado");
            })
            filtro.classList.add("selecionado");

            colocarProdutosLoja(filtro.dataset.categoria)     
        })
        colocarProdutosLoja("todos");
    })
}

//função para colocar os produtos do nosso banco de dados do supabase no HTML de loja
//IA usada somente para entender como relacionar filtrar com colocarProdutosLoja
async function colocarProdutosLoja(filtro = "todos") {
    const itensProdutos = document.querySelector(".grid-produtos");

    const {data, error} = await supabaseClient
        .from("produtos")
        .select("*")
        .eq("ativo", true);

    if (error) {
        console.error("Erro ao carregar produtos:", error);
        return;
    }

    produtos = data;

    itensProdutos.innerHTML = "";

    const produtosFiltrados = (filtro == "todos") ? produtos : produtos.filter(produto =>
            produto.categoria.toLowerCase().includes(filtro.toLowerCase()));

    produtosFiltrados.forEach(produto => {
        let artigo = document.createElement("article");
        artigo.className = "card-produto";

        let divFoto = document.createElement("div");
        divFoto.className = "foto-produto";

        let imagemFoto = document.createElement("img");
        imagemFoto.src = produto.imagem_url;
        imagemFoto.alt = produto.foto_alt;

        let divInformacoes = document.createElement("div");
        divInformacoes.className = "informacao-produto";

        let small = document.createElement("small");
        small.textContent = produto.categoria;

        let h4 = document.createElement("h4");
        h4.textContent = produto.nome;

        let divAvaliacao = document.createElement("div");
        divAvaliacao.className = "avaliacao";

        let imgAvaliacao = document.createElement("img");
        imgAvaliacao.src = "../image/star.png";
        imgAvaliacao.alt = "Estrela amarela";

        let bAval = document.createElement("b");
        bAval.textContent = "\n" + produto.avaliacao + "\n";

        let spanAvali = document.createElement("span");
        spanAvali.textContent = "(" + produto.quantidade_vendido + ")";

        let divPreco = document.createElement("div");
        divPreco.className = "preco";

        let bPreco = document.createElement("b");
        bPreco.textContent = "R$ " + produto.preco.toString().replace(".", ",");

        let buttonAdicionar = document.createElement("button");
        buttonAdicionar.className = "botao-adicionar";
        buttonAdicionar.id = produto.nome;

        let imgBotao = document.createElement("img");
        imgBotao.src = "../image/plus.png";
        imgBotao.alt = "Botão adicionar";

        divPreco.appendChild(bPreco);
        buttonAdicionar.appendChild(imgBotao);
        divPreco.appendChild(buttonAdicionar);

        divAvaliacao.appendChild(imgAvaliacao);
        divAvaliacao.appendChild(bAval);
        divAvaliacao.appendChild(spanAvali);

        divInformacoes.appendChild(small);
        divInformacoes.appendChild(h4);
        divInformacoes.appendChild(divAvaliacao);
        divInformacoes.appendChild(divPreco);

        divFoto.appendChild(imagemFoto);

        artigo.appendChild(divFoto);
        artigo.appendChild(divInformacoes);

        itensProdutos.appendChild(artigo);
    });

    adicionarProduto();
    
    const campoPesquisa = document.getElementById("pesquisa-produtos");
    if (campoPesquisa) {
        aplicarBuscaProdutos(campoPesquisa.value);
    }
}

//Função para adicionar nome de usuario na página inicial (index)
//Ele verifica se há um usuário logado ou não e coloca o texto na 
//página principal
async function adicionaNome() {
    const elemento = document.getElementById("nome");
    
    const { data: { user }, error: erroUsuario } =
        await supabaseClient.auth.getUser();
    if (erroUsuario || !user) {
        elemento.textContent = "Olá, comprador";
        return;
    }

    const {data: usuario, error} = await supabaseClient
            .from("usuarios")
            .select("nome")
            .eq("id", user.id)
            .single();

    if(error) {
        console.error("Usuário não encontrado")
        return;
    }

    elemento.textContent = "Olá, " + usuario.nome;
}

//Função para quando clicar no botão de carrinho ir para a página carrinho
//Não usei o addeventlistener por conta do fetch
function irCarrinho() {
    window.location.href = "../paginas/carrinho.html";
}


// Função para adicionar produto ao carrinho no Supabase
function adicionarProduto() {
    const botoesAdicionar = document.querySelectorAll(".botao-adicionar");

    botoesAdicionar.forEach(botao => {
        botao.addEventListener("click", async () => {
            const produtoEncontrado = produtos.find(
                produto => produto.nome === botao.id
            );
            if (!produtoEncontrado) {
                console.error("Produto não encontrado.");
                return;
            }
            // Verifica o usuário autenticado
            const {data: {user}, error: erroUsuario } = await supabaseClient.auth.getUser();
            if (erroUsuario || !user) {
                alert("Entre na sua conta para adicionar produtos ao carrinho.");
                window.location.href = "login.html";
                return;
            }

            // Verifica se o produto já está no carrinho
            const {data: itemExistente, error: erroConsulta } =
                await supabaseClient
                    .from("itens_carrinho")
                    .select("quantidade")
                    .eq("usuario_id", user.id)
                    .eq("produto_id", produtoEncontrado.id)
                    .maybeSingle();
            if (erroConsulta) {
                console.error("Erro ao consultar carrinho:", erroConsulta);
                return;
            }

            let resultado;
            if (itemExistente) {
                // Aumenta a quantidade caso o produto já exista
                resultado = await supabaseClient
                    .from("itens_carrinho")
                    .update({
                        quantidade: itemExistente.quantidade + 1,
                        atualizado_em: new Date().toISOString()
                    })
                    .eq("usuario_id", user.id)
                    .eq("produto_id", produtoEncontrado.id);
            } else {
                // Cadastra o produto no carrinho
                resultado = await supabaseClient
                    .from("itens_carrinho")
                    .insert({
                        usuario_id: user.id,
                        produto_id: produtoEncontrado.id,
                        quantidade: 1
                    });
            }

            if (resultado.error) {
                console.error("Erro ao adicionar produto:", resultado.error);
                alert("Não foi possível adicionar o produto ao carrinho.");
                return;
            }
        });
    });
}

// Carrega os produtos do carrinho diretamente do Supabase
async function adicionarProdutoCarrinho() {
    const divLista = document.querySelector(".lista-carrinho");

    divLista.innerHTML = "<p>Carregando carrinho...</p>";

    // Identifica o usuário conectado
    const {data: {user}, error: erroSessao } = await supabaseClient.auth.getUser();

    if (!user) {
        divLista.innerHTML = `
            <p>Você precisa entrar na sua conta para visualizar o carrinho.</p>`;
        return;
    }   
    
    if (erroSessao) {
        console.error("Erro ao identificar usuário:", erroUsuario);
        divLista.textContent = "Não foi possível carregar sua conta.";
        return;
    }

    // Busca os produtos associados ao usuário
    const {data: itens, error} = await supabaseClient
        .from("itens_carrinho")
        .select(`
            quantidade,
            produto:produtos (
                id,
                nome,
                preco,
                imagem_url,
                categoria,
                foto_alt
            )
        `)
        .eq("usuario_id", user.id);

    if (error) {
        console.error("Erro ao carregar carrinho:", error);
        divLista.textContent = "Erro ao carregar os produtos.";
        return;
    }

    divLista.innerHTML = "";

    // Formatação dos valores em reais
    const formatarPreco = valor =>
        Number(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    // Atualiza o resumo do pedido
    function atualizarResumo(subtotal, quantidadeTotal) {
        const valores = document.querySelectorAll(".sumario > div > b");

        const entrega = subtotal > 0 ? 12.90 : 0;

        valores[0].textContent = formatarPreco(subtotal);
        valores[1].textContent = formatarPreco(entrega);
        valores[2].textContent = formatarPreco(subtotal + entrega);

        document.getElementById("numero-carrinho").textContent =
            `${quantidadeTotal} produto(s) no carrinho`;
    }

    // Verifica se o carrinho está vazio
    if (itens.length === 0) {
        divLista.innerHTML = "<p>Seu carrinho está vazio.</p>";
        atualizarResumo(0, 0);
        return;
    }

    let subtotal = 0;
    let quantidadeTotal = 0;

    // Atualiza a quantidade de um produto no banco
    async function alterarQuantidade(produtoId, novaQuantidade) {
        const { error } = await supabaseClient
            .from("itens_carrinho")
            .update({
                quantidade: novaQuantidade,
                atualizado_em: new Date().toISOString()
            })
            .eq("usuario_id", user.id)
            .eq("produto_id", produtoId);

        if (error) {
            console.error("Erro ao atualizar quantidade:", error);
            alert("Não foi possível atualizar a quantidade.");
            return;
        }

        await adicionarProdutoCarrinho();
    }

    // Remove um produto do banco
    async function removerProduto(produtoId) {

        const { error } = await supabaseClient
            .from("itens_carrinho")
            .delete()
            .eq("usuario_id", user.id)
            .eq("produto_id", produtoId);

        if (error) {
            console.error("Erro ao remover produto:", error);
            alert("Não foi possível remover o produto.");
            return;
        }

        await adicionarProdutoCarrinho();
    }

    // Monta os produtos na página
    itens.forEach(item => {
        const produto = item.produto;
        const quantidade = Number(item.quantidade);
        const preco = Number(produto.preco);
        const totalItem = preco * quantidade;

        subtotal += totalItem;
        quantidadeTotal += quantidade;

        const divItemCarrinho = document.createElement("div");
        divItemCarrinho.className = "item-carrinho";

        const divFotoCarrinho = document.createElement("div");
        divFotoCarrinho.className = "foto-carrinho";

        const imgCarrinho = document.createElement("img");
        imgCarrinho.src = produto.imagem_url;
        imgCarrinho.alt = produto.foto_alt || produto.nome;

        const nomeCarrinho = document.createElement("div");
        nomeCarrinho.className = "nome-carrinho";

        const smallCar = document.createElement("small");
        smallCar.textContent = produto.categoria;

        const bCar = document.createElement("b");
        bCar.textContent = produto.nome;

        const buttonRemove = document.createElement("button");
        buttonRemove.type = "button";
        buttonRemove.textContent = "Remover";

        buttonRemove.addEventListener("click", () => {
            removerProduto(produto.id);
        });

        const divQntdCarrinho = document.createElement("div");
        divQntdCarrinho.className = "quantidade-carrinho";

        const botaoAdic = document.createElement("button");
        botaoAdic.type = "button";

        const imgAdic = document.createElement("img");
        imgAdic.src = "../image/plus1.png";
        imgAdic.alt = "Adicionar";

        const bQuanti = document.createElement("b");
        bQuanti.textContent = quantidade;

        const botaoRem = document.createElement("button");
        botaoRem.type = "button";
        botaoRem.disabled = quantidade <= 1;

        const imgRem = document.createElement("img");
        imgRem.src = "../image/minus-sign.png";
        imgRem.alt = "Retirar";

        botaoAdic.addEventListener("click", () => {
            alterarQuantidade(produto.id, quantidade + 1);
        });

        botaoRem.addEventListener("click", () => {
            if (quantidade > 1) {
                alterarQuantidade(produto.id, quantidade - 1);
            }
        });

        const valorStrong = document.createElement("strong");
        valorStrong.textContent = formatarPreco(totalItem);

        divFotoCarrinho.appendChild(imgCarrinho);

        nomeCarrinho.appendChild(smallCar);
        nomeCarrinho.appendChild(bCar);
        nomeCarrinho.appendChild(buttonRemove);

        botaoAdic.appendChild(imgAdic);
        botaoRem.appendChild(imgRem);

        divQntdCarrinho.appendChild(botaoAdic);
        divQntdCarrinho.appendChild(bQuanti);
        divQntdCarrinho.appendChild(botaoRem);

        divItemCarrinho.appendChild(divFotoCarrinho);
        divItemCarrinho.appendChild(nomeCarrinho);
        divItemCarrinho.appendChild(divQntdCarrinho);
        divItemCarrinho.appendChild(valorStrong);

        divLista.appendChild(divItemCarrinho);
    });

    atualizarResumo(subtotal, quantidadeTotal);
}

// Função que carrega as informações da conta do usuário autenticado no Supabase na página
//conta
async function mostrarInformacoesConta() {
    // Verifica se há usuário autenticado
    const { data: { user }, error: erroUsuario } = await supabaseClient.auth.getUser();

    if (erroUsuario) {
        console.error("Erro ao identificar usuário:", erroUsuario);
        return;
    }

    if (!user) {
        alert("Você precisa entrar na sua conta.");
        window.location.href = "../login.html";
        return;
    }

    // Busca os dados do perfil na tabela usuarios
    const { data: dados, error } = await supabaseClient
        .from("usuarios")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

    if (error) {
        console.error("Erro ao carregar informações do usuário:", error);
        return;
    }

    const inputNome = document.getElementById("inputNome");
    inputNome.value = dados.nome;

    const inputEmail = document.getElementById("inputEmail");
    inputEmail.value = user.email;

    const inputTelefone = document.getElementById("inputTelefone");
    inputTelefone.value = dados.telefone;

    // Busca a assinatura ativa do usuário
    const { data: assinatura, error: erroAssinatura } = await supabaseClient
        .from("assinaturas")
        .select(`
            preco_contratado,
            plano:planos (
                nome,
                preco
            )
        `)
        .eq("usuario_id", user.id)
        .eq("status", "ativa")
        .order("inicio_em", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (erroAssinatura) {
        console.error("Erro ao buscar assinatura:", erroAssinatura);
        return;
    }

    const nomePlano = document.getElementById("planoNome");
    const valorPlano = document.getElementById("valorPlano");
    // Exibe as informações do plano
    if (assinatura) {
        nomePlano.textContent = assinatura.plano.nome;

        valorPlano.textContent = Number(
            assinatura.preco_contratado
        ).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    } else {
        nomePlano.textContent = "Nenhum plano contratado";
        valorPlano.textContent = "—";
    }

    const animaisNome = document.getElementById("animais");
    animaisNome.textContent = dados.pets_nomes
        ? `Cuidado completo para ${dados.pets_nomes}`
        : "Nenhum pet cadastrado";
}


let etapaAtual = 1;

const totalEtapas = 3;

// Função que controla a exibição das etapas
function mostrarEtapa(numero) {
    document.querySelectorAll(".etapa").forEach(etapa => {
        etapa.hidden = true;
        etapa.classList.remove("ativa");
    });

    const proxima = document.getElementById(`etapa${numero}`);

    proxima.hidden = false;
    proxima.classList.add("ativa");

    etapaAtual = numero;

    atualizarPercurso();
}


//Função para atualizar os indicadores Pet, Data e Detalhes
function atualizarPercurso() {
    const indicadores = document.querySelectorAll(".percurso > span");

    indicadores.forEach((indicador, index) => {
        const numero = index + 1;

        indicador.classList.toggle("feito", numero <= etapaAtual);
        indicador.classList.toggle("atual", numero === etapaAtual);

    });
}

// Função para avançar no form de consulta
function proximaEtapa() {
    // Verifica se um pet foi selecionado
    if (etapaAtual === 1) {

        const petSelecionado = document.querySelector(
            'input[name="pet"]:checked'
        );

        if (!petSelecionado) {
            alert("Selecione um animal para continuar.");
            return;
        }
    }

    // Verifica se a data foi preenchida
    if (etapaAtual === 2) {

        const data = document.getElementById("dataConsulta").value;

        if (!data) {
            alert("Selecione uma data para a consulta.");
            return;
        }

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        const dataEscolhida = new Date(data + "T00:00:00");

        if (dataEscolhida < hoje) {
            alert("Escolha uma data válida.");
            return;
        }
    }

    if (etapaAtual < totalEtapas) {
        mostrarEtapa(etapaAtual + 1);
    }
}


// Voltar
function voltarEtapa() {
    if (etapaAtual > 1) {
        mostrarEtapa(etapaAtual - 1);
    }
}


// Finalizar agendamento
function finalizarAgendamento() {
    const agendamento = {

        pet: document.querySelector('input[name="pet"]:checked').value,

        data: document.getElementById("dataConsulta").value,

        horario: document.getElementById("horarioConsulta").value,

        servico: document.getElementById("servicoConsulta").value,

        prazoRetirada: document.getElementById("prazoRetirada").value,

        observacoes: document.getElementById("observacoesConsulta").value

    };

    console.log("Agendamento realizado:", agendamento);

    alert("Agendamento preenchido com sucesso!");

}

// Busca os produtos ativos no Supabase e adapta os nomes das colunas
// para manter compatibilidade com o restante do código do projeto.
async function carregarProdutosLoja() {
    const gradeProdutos = document.querySelector(".grid-produtos");

    if (!gradeProdutos) return;

    gradeProdutos.textContent = "Carregando produtos...";

    if (typeof supabaseClient === "undefined") {
        console.error("Supabase não foi carregado. Confira os scripts da página loja.html.");
        gradeProdutos.textContent = "Não foi possível conectar ao banco de dados.";
        return;
    }

    const { data, error } = await supabaseClient
        .from("produtos")
        .select("*")
        .eq("ativo", true)
        .order("id", { ascending: true });

    if (error) {
        console.error("Erro ao carregar produtos do Supabase:", error);
        gradeProdutos.textContent = "Não foi possível carregar os produtos. Tente novamente.";
        return;
    }

    // Mantém os nomes antigos usados no carrinho: tipo, foto, fotoAlt e quantidadeVendido.
    produtos = (data ?? []).map(produto => ({
        ...produto,
        tipo: produto.categoria ?? "",
        foto: produto.imagem_url ?? "",
        fotoAlt: produto.foto_alt ?? `Imagem de ${produto.nome}`,
        quantidadeVendido: produto.quantidade_vendido ?? 0
    }));

    colocarProdutosLoja("todos");
    adicionarProduto();
}

// Busca endereço automaticamente pelo CEP
function configurarBuscaCep() {

    const campoCep = document.getElementById("cep");
    const mensagem = document.getElementById("mensagemEndereco");

    if (!campoCep) return;

    campoCep.addEventListener("blur", async () => {
        const cep = campoCep.value.replace(/\D/g, "");

        if (cep.length === 0) return;
        if (cep.length !== 8) {
            mensagem.textContent = "Digite um CEP válido com 8 números.";
            return;
        }

        mensagem.textContent = "Buscando endereço...";

        try {
            const resposta = await fetch(
                `https://viacep.com.br/ws/${cep}/json/`
            );
            if (!resposta.ok) {
                throw new Error("Falha na consulta do CEP.");
            }

            const endereco = await resposta.json();
            if (endereco.erro) {
                mensagem.textContent = "CEP não encontrado.";
                return;
            }

            // Preenche os campos do formulário
            document.getElementById("logradouro").value = endereco.logradouro || "";

            document.getElementById("bairro").value =endereco.bairro || "";

            document.getElementById("cidade").value = endereco.localidade || "";

            document.getElementById("estado").value = endereco.uf || "";

            mensagem.textContent = "Endereço encontrado!";
        } catch (erro) {
            console.error("Erro na busca do CEP:", erro);
            mensagem.textContent = "Não foi possível consultar o CEP. Tente novamente.";
        }
    });
}

// Salvar endereço no Supabase
function configurarFormularioEndereco() {
    const formulario = document.getElementById("formEndereco");

    if (!formulario) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const mensagem = document.getElementById("mensagemEndereco");
        const botao = formulario.querySelector("button[type='submit']");

        botao.disabled = true;
        mensagem.textContent = "Salvando endereço...";

        try {
            const { data: { user }, error: erroUsuario } = await supabaseClient.auth.getUser();

            if (erroUsuario || !user) {
                mensagem.textContent = "Entre na sua conta para salvar um endereço.";
                return;
            }

            // Recupera os dados do formulário
            const endereco = {
                usuario_id: user.id,
                destinatario: document.getElementById("destinatario").value.trim(),
                cep: document.getElementById("cep").value.replace(/\D/g, ""),
                logradouro: document.getElementById("logradouro").value.trim(),
                numero: document.getElementById("numero").value.trim(),
                complemento: document.getElementById("complemento").value.trim() || null,
                bairro: document.getElementById("bairro").value.trim(),
                cidade: document.getElementById("cidade").value.trim(),
                estado: document.getElementById("estado").value.trim().toUpperCase(),
                principal: false
            };

            const definirPrincipal = document.getElementById("enderecoPrincipal").checked;
            endereco.principal = definirPrincipal;
            
            if (endereco.cep.length !== 8) {
                mensagem.textContent = "Digite um CEP válido.";
                return;
            }

            // Insere o endereço
            // Verifica se estamos cadastrando ou atualizando
            const enderecoExistente = enderecoAtualId !== null;

            // Se o endereço for principal, desmarca os outros
            if (definirPrincipal) {
                let consultaPrincipal = supabaseClient
                    .from("enderecos")
                    .update({ principal: false })
                    .eq("usuario_id", user.id)
                    .eq("principal", true);

                // Não desmarca o próprio endereço que está sendo atualizado
                if (enderecoExistente) {
                    consultaPrincipal = consultaPrincipal.neq(
                        "id",
                        enderecoAtualId
                    );
                }

                const {error: erroPrincipalAnterior} = await consultaPrincipal;

                if (erroPrincipalAnterior) {
                    console.error("Erro ao atualizar endereço principal:", erroPrincipalAnterior);
                    mensagem.textContent = "Não foi possível atualizar o endereço principal.";
                    return;
                }
            }

            // Atualiza o endereço existente
            if (enderecoExistente) {
                const {error} = await supabaseClient
                    .from("enderecos")
                    .update(endereco)
                    .eq("id", enderecoAtualId)
                    .eq("usuario_id", user.id);

                if (error) {
                    console.error("Erro ao atualizar endereço:", error);
                    mensagem.textContent = "Não foi possível atualizar o endereço.";
                    return;
                }
                mensagem.textContent = "Endereço atualizado com sucesso!";

            } else {
                // Cadastra um endereço novo
                const {data: novoEndereco, error} = await supabaseClient
                    .from("enderecos")
                    .insert(endereco)
                    .select("id")
                    .single();

                if (error) {
                    console.error("Erro ao cadastrar endereço:", error);
                    mensagem.textContent = "Não foi possível cadastrar o endereço.";
                    return;
                }

                // Guarda o ID do novo endereço
                enderecoAtualId = novoEndereco.id;
                mensagem.textContent = "Endereço cadastrado com sucesso!";
            }

            // Atualiza o texto do botão
            botao.textContent = "Atualizar endereço";

        } catch (erro) {

            console.error("Erro inesperado:", erro);
            mensagem.textContent = "Ocorreu um erro ao salvar o endereço.";

        } finally {
            botao.disabled = false;
        }
    });
}

// Carregar endereço cadastrado do usuário
async function carregarEnderecoCadastrado() {
    const mensagem = document.getElementById("mensagemEndereco");

    const {data: {user}, error: erroUsuario} = await supabaseClient.auth.getUser();

    if (erroUsuario || !user) {
        mensagem.textContent = "Entre na sua conta para consultar seus endereços.";
        return;
    }

    // Busca os endereços do usuário. Prioriza o endereço principal e, depois, o mais recente
    const {data: endereco, error} = await supabaseClient
        .from("enderecos")
        .select("*")
        .eq("usuario_id", user.id)
        .order("principal", {ascending: false})
        .order("criado_em", {ascending: false})
        .limit(1)
        .maybeSingle();

    if (error) {
        console.error("Erro ao carregar endereço:", error);
        mensagem.textContent = "Não foi possível carregar seu endereço.";
        return;
    }

    // Verifica se o usuário ainda não possui endereço cadastrado
    if (!endereco) {
        enderecoAtualId = null;
        mensagem.textContent = "Você ainda não possui um endereço cadastrado.";
        return;
    }

    // Guarda o ID para a futura atualização
    enderecoAtualId = endereco.id;
    const botao = document.querySelector("#formEndereco button[type='submit']");

    if (botao) {
        botao.textContent = "Atualizar endereço";
    }

    // Preenche os campos do formulário
    document.getElementById("destinatario").value = endereco.destinatario;
    document.getElementById("cep").value = endereco.cep;
    document.getElementById("logradouro").value = endereco.logradouro;
    document.getElementById("numero").value = endereco.numero;
    document.getElementById("complemento").value = endereco.complemento || "";
    document.getElementById("bairro").value = endereco.bairro;
    document.getElementById("cidade").value = endereco.cidade;
    document.getElementById("estado").value = endereco.estado;
    document.getElementById("enderecoPrincipal").checked = endereco.principal;
}