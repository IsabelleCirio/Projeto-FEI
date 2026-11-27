//Uso de ia para usar a API localStorage para armazenar os 
// produtos do carrinho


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
        })
        .catch(erro => {
            console.error(erro);
        });
}

//Função fetch para acrescentar a sidebar para todas as páginas
//Evita repetição de código
function carregarSidebar() {
    fetch("/components/sidebar.html").then(resposta => {
            if (!resposta.ok) {
                throw new Error("Não foi possível carregar o menu");
            }

            return resposta.text();
        })
        .then(html => {
            document.getElementById("sidebar-container").innerHTML = html;
            adicionarAtivo()
        })
        .catch(erro => {
            console.error(erro);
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

//função para colocar os produtos do nosso array-objeto no HTML de loja
//IA usada somente para entender como relacionar filtrar com colocarProdutosLoja
async function colocarProdutosLoja(filtro = "todos") {
    const resposta = await fetch("../data/produtos.json")

    const dados = await resposta.json();

    console.log(dados)

    const itensProdutos = document.querySelector(".grid-produtos");

    itensProdutos.innerHTML = "";

    const produtosFiltrados = (filtro == "todos") ? dados : dados.filter(produto => produto.tipo.toLowerCase().includes(filtro))

    produtosFiltrados.forEach(produto => {
        let artigo = document.createElement("article");
        artigo.className = "card-produto" 

        let divFoto = document.createElement("div");
        divFoto.className = "foto-produto";

        let imagemFoto = document.createElement("img");
        imagemFoto.src = produto.foto
        imagemFoto.alt = produto.fotoAlt
        
        let divInformacoes = document.createElement("div");
        divInformacoes.className = "informacao-produto"

        let small = document.createElement("small")
        small.textContent = produto.tipo

        let h4 = document.createElement("h4")
        h4.textContent = produto.nome

        let divAvaliacao = document.createElement("div")
        divAvaliacao.className = "avaliacao"

        let imgAvaliacao = document.createElement("img")
        imgAvaliacao.src = "../image/star.png"
        imgAvaliacao.alt = "Estrela amarela"

        let bAval = document.createElement("b")
        bAval.textContent = "\n" + produto.avaliacao + "\n"

        let spanAvali = document.createElement("span")
        spanAvali.textContent = "(" + produto.quantidadeVendido + ")"

        let divPreco = document.createElement("div")
        divPreco.className = "preco"

        let bPreco = document.createElement("b")
        bPreco.textContent = "R$ " + (produto.preco).toString().replace(".", ",")

        let buttonAdicionar = document.createElement("button")
        buttonAdicionar.className = "botao-adicionar"
        buttonAdicionar.id = produto.nome;

        let imgBotao = document.createElement("img")
        imgBotao.src = "../image/plus.png"
        imgBotao.alt = "Botão adicionar"


        divPreco.appendChild(bPreco)
        buttonAdicionar.appendChild(imgBotao)
        divPreco.appendChild(buttonAdicionar)
        
        divAvaliacao.appendChild(imgAvaliacao)
        divAvaliacao.appendChild(bAval)
        divAvaliacao.appendChild(spanAvali)

        divInformacoes.appendChild(small)
        divInformacoes.appendChild(h4)
        divInformacoes.appendChild(divAvaliacao)
        divInformacoes.appendChild(divPreco)

        divFoto.appendChild(imagemFoto)

        artigo.appendChild(divFoto)
        artigo.appendChild(divInformacoes)
        
        itensProdutos.appendChild(artigo)
    })
}

//Função para adicionar nome de usuario na página inicial (index)
function adicionaNome() {
    const elemento = document.getElementById("nome");
    elemento.textContent += ", " + usuario.nome;
}

//Função para quando clicar no botão de carrinho ir para a página carrinho
function irCarrinho() {
    window.location.href = "../paginas/carrinho.html";
}

//Função para adicionar produto no carrinho 
function adicionarProduto() {
    const botoesAdicionar = document.querySelectorAll(".botao-adicionar")

    botoesAdicionar.forEach(botao => {
        botao.addEventListener("click", () => {
            usuario = JSON.parse(localStorage.getItem("usuario"))
            const produtoEncontrado = produtos.find(produto => produto.nome === botao.id);

            if(produtoEncontrado) {
                (usuario.carrinho).push(produtoEncontrado)
                localStorage.setItem("usuario", JSON.stringify(usuario))
            }
        })
    });
    
}

//uso do localStorage para adicionar os produtos dentro do carrinho
function adicionarProdutoCarrinho() {
    usuario = JSON.parse(localStorage.getItem("usuario"))
    console.log(usuario.carrinho)
    const divLista = document.querySelector(".lista-carrinho")


    if ((usuario.carrinho).length == 0) {
        divLista.innerHTML = "<p>Seu carrinho está vazio.</p>";
    } else {
        (usuario.carrinho).forEach(produto => {
            
            const divItemCarrinho = document.createElement("div")
            divItemCarrinho.className = "item-carrinho"

            const divFotoCarrinho = document.createElement("div")
            divFotoCarrinho.className = "foto-carrinho"

            const imgCarrinho = document.createElement("img")
            imgCarrinho.src = produto.foto
            imgCarrinho.alt = produto.fotoAlt

            const nomeCarrinho = document.createElement("div")
            nomeCarrinho.className = "nome-carrinho"

            const smallCar = document.createElement("small")
            smallCar.textContent = produto.tipo
            const bCar = document.createElement("b")
            bCar.textContent = produto.nome
            const buttonRemove = document.createElement("button")
            buttonRemove.textContent = "Remover"

            const divQntdCarrinho = document.createElement("div")
            divQntdCarrinho.className = "quantidade-carrinho"

            const botaoAdic = document.createElement("button")
            const imgAdic = document.createElement("img")
            imgAdic.src = "../image/plus1.png"
            imgAdic.alt = "Adicionar"

            const bQuanti = document.createElement("b")
            bQuanti.textContent = "1"

            const botaoRem = document.createElement("button")
            const imgRem = document.createElement("img")
            imgRem.src = "../image/minus-sign.png"
            imgRem.alt = "Retirar"

            const valorStrong = document.createElement("strong")
            valorStrong.textContent = produto.preco

            divFotoCarrinho.appendChild(imgCarrinho)

            nomeCarrinho.appendChild(smallCar)
            nomeCarrinho.appendChild(bCar)
            nomeCarrinho.appendChild(buttonRemove)

            botaoAdic.appendChild(imgAdic)
            botaoRem.appendChild(imgRem)

            divQntdCarrinho.appendChild(botaoAdic)
            divQntdCarrinho.appendChild(bQuanti)
            divQntdCarrinho.appendChild(botaoRem)

            divItemCarrinho.appendChild(divFotoCarrinho)
            divItemCarrinho.appendChild(nomeCarrinho)
            divItemCarrinho.appendChild(divQntdCarrinho)
            divItemCarrinho.appendChild(valorStrong)

            divLista.appendChild(divItemCarrinho)
        })
    }
}

//Função para mostrar a quantidade de itens no carrinho do usuario
//NÃO FINALIZADO
function mostrarQuantidadeCarrinho(produto) {
    const produtoExiste = (usuario.carrinho).find(produto => produto.nome === (usuario.carrinho).nome)
    let qntLista;

    if(produtoExiste) {
        quantidade += 1;
    } else {
        quantidade = 0;
    }
}

//Mostra as informações da conta na página conta
async function mostrarInformacoesConta() {
    const resposta = await fetch("../data/usuario.json")

    const dados = await resposta.json();

    const nomePlano = document.getElementById("planoNome")
    nomePlano.textContent = dados.plano.nome

    const valorPlano = document.getElementById("valorPlano")
    valorPlano.textContent = "R$ " + (dados.plano.preço)

    const animaisNome = document.getElementById("animais")
    let textoPets = "";
    let qntdPets = dados.pets.length
    
    dados.pets.forEach((animal, index) => {
        if (index === qntdPets - 2) {
            textoPets += animal.nome + " e "
        } else if (index === qntdPets - 1) {
            textoPets += animal.nome
        } else {
            textoPets += animal.nome + ", "
        }
    })
    animaisNome.textContent = "Cuidado completo para " + textoPets

    const inputNome = document.getElementById("inputNome")
    inputNome.value = dados.nome

    const inputEmail = document.getElementById("inputEmail")
    inputEmail.value = dados.email

    const inputTelefone = document.getElementById("inputTelefone")
    inputTelefone.value = dados.telefone
}


let etapaAtual = 1;

const totalEtapas = 3;

// Controla a exibição das etapas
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


// Atualiza os indicadores Pet, Data e Detalhes
function atualizarPercurso() {

    const indicadores = document.querySelectorAll(".percurso > span");

    indicadores.forEach((indicador, index) => {

        const numero = index + 1;

        indicador.classList.toggle("feito", numero <= etapaAtual);
        indicador.classList.toggle("atual", numero === etapaAtual);

    });
}


// Avançar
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

        pet: document.querySelector(
            'input[name="pet"]:checked'
        ).value,

        data: document.getElementById("dataConsulta").value,

        horario: document.getElementById("horarioConsulta").value,

        servico: document.getElementById("servicoConsulta").value,

        prazoRetirada: document.getElementById("prazoRetirada").value,

        observacoes: document.getElementById("observacoesConsulta").value

    };

    console.log("Agendamento realizado:", agendamento);

    alert("Agendamento preenchido com sucesso!");

}
