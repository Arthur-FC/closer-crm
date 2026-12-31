
// =============================================
// CLOSER CRM — JAVASCRIPT
// =============================================

const API_URL = "http://127.0.0.1:8000";

// =============================================
// TEMA
// =============================================

function alternarTema() {
    const temaAtual = document.documentElement.getAttribute("data-theme");
    const novoTema = temaAtual === "dark" ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", novoTema);
    localStorage.setItem("closer-tema", novoTema);
}

function carregarTema() {
    const temaSalvo = localStorage.getItem("closer-tema") || "dark";

    document.documentElement.setAttribute("data-theme", temaSalvo);
    atualizarBotaoTema(temaSalvo);
}

function atualizarBotaoTema(tema) {
    const botao = document.getElementById("settings-theme-toggle");

    if (botao) {
        botao.textContent = tema === "dark" ? "Modo escuro" : "Modo claro";
    }
}

// =============================================
// NAVEGAÇÃO
// =============================================

function configurarNavegacao() {
    const links = document.querySelectorAll('.sidebar a[href^="#"]');

    links.forEach((link) => {
        link.addEventListener("click", (evento) => {
            const destino = link.getAttribute("href");
            const secao = document.querySelector(destino);

            if (!secao) return;

            evento.preventDefault();

            secao.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            links.forEach((item) => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });
}

// =============================================
// INDICADORES DO PAINEL
// =============================================

function atualizarIndicadores(empresas) {
    const totalEmpresas = document.getElementById("total-empresas");
    const totalLeads = document.getElementById("total-leads");
    const totalOportunidades = document.getElementById("total-oportunidades");
    const totalConvertidos = document.getElementById("total-convertidos");

    if (totalEmpresas) {
        totalEmpresas.textContent = empresas.length;
    }

    // Esses indicadores serão conectados aos status
    // comerciais quando implementarmos o acompanhamento de leads.
    if (totalLeads) {
        totalLeads.textContent = "0";
    }

    if (totalOportunidades) {
        totalOportunidades.textContent = "0";
    }

    if (totalConvertidos) {
        totalConvertidos.textContent = "0";
    }
}

// =============================================
// COMUNICAÇÃO COM A API
// =============================================

async function buscarEmpresas() {
    try {
        const resposta = await fetch(`${API_URL}/empresas`);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const empresas = await resposta.json();

        atualizarIndicadores(empresas);
        atualizarTabelaEmpresas(empresas);
        atualizarEmpresasRecentes(empresas);

    } catch (erro) {
        console.error("Erro ao buscar empresas:", erro);

        mostrarErroTabela(
            "Não foi possível carregar as empresas. Verifique se a API está ligada."
        );
    }
}

// =============================================
// TABELA DE LEADS
// =============================================

function atualizarTabelaEmpresas(empresas) {
    const tabela = document.getElementById("companies-table");

    if (!tabela) return;

    tabela.replaceChildren();

    if (empresas.length === 0) {
        mostrarMensagemTabela(
            tabela,
            "Sua base de empresas está vazia.",
            6
        );
        return;
    }

    empresas.forEach((empresa) => {
        const linha = document.createElement("tr");

        const dados = [
            empresa.nome || "Não informado",
            empresa.cnpj || "Não informado",
            empresa.segmento || "Não informado",
            `${empresa.cidade || ""} - ${empresa.estado || ""}`,
            empresa.telefone || empresa.whatsapp || "Não informado"
        ];

        dados.forEach((valor) => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        const acoes = document.createElement("td");
        acoes.textContent = "—";
        linha.appendChild(acoes);

        tabela.appendChild(linha);
    });
}

// =============================================
// EMPRESAS RECENTES
// =============================================

function atualizarEmpresasRecentes(empresas) {
    const tabela = document.getElementById("recent-companies");

    if (!tabela) return;

    tabela.replaceChildren();

    if (empresas.length === 0) {
        mostrarMensagemTabela(
            tabela,
            "Nenhuma empresa cadastrada ainda.",
            5
        );
        return;
    }

    empresas.slice(0, 5).forEach((empresa) => {
        const linha = document.createElement("tr");

        const dados = [
            empresa.nome || "Não informado",
            empresa.segmento || "Não informado",
            `${empresa.cidade || ""} - ${empresa.estado || ""}`,
            empresa.telefone || empresa.whatsapp || "Não informado",
            "Novo"
        ];

        dados.forEach((valor) => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        tabela.appendChild(linha);
    });
}

// =============================================
// MENSAGENS DAS TABELAS
// =============================================

function mostrarMensagemTabela(tabela, mensagem, colunas) {
    const linha = document.createElement("tr");
    const celula = document.createElement("td");

    celula.colSpan = colunas;
    celula.className = "table-empty";
    celula.textContent = mensagem;

    linha.appendChild(celula);
    tabela.appendChild(linha);
}

function mostrarErroTabela(mensagem) {
    const tabelaLeads = document.getElementById("companies-table");
    const tabelaRecentes = document.getElementById("recent-companies");

    if (tabelaLeads) {
        tabelaLeads.replaceChildren();
        mostrarMensagemTabela(tabelaLeads, mensagem, 6);
    }

    if (tabelaRecentes) {
        tabelaRecentes.replaceChildren();
        mostrarMensagemTabela(tabelaRecentes, mensagem, 5);
    }
}

// =============================================
// PESQUISA DE EMPRESAS
// =============================================

function configurarPesquisa() {
    const campo = document.getElementById("lead-search");

    if (!campo) return;

    campo.addEventListener("input", async () => {
        try {
            const resposta = await fetch(`${API_URL}/empresas`);

            if (!resposta.ok) {
                throw new Error("Falha ao consultar empresas.");
            }

            const empresas = await resposta.json();

            const termo = campo.value.toLowerCase().trim();

            const filtradas = empresas.filter((empresa) => {
                const texto = [
                    empresa.nome,
                    empresa.cnpj,
                    empresa.segmento,
                    empresa.cidade,
                    empresa.estado,
                    empresa.telefone,
                    empresa.whatsapp
                ].join(" ").toLowerCase();

                return texto.includes(termo);
            });

            atualizarTabelaEmpresas(filtradas);

        } catch (erro) {
            console.error("Erro na pesquisa:", erro);
        }
    });
}

// =============================================
// INICIALIZAÇÃO
// =============================================

document.addEventListener("DOMContentLoaded", () => {
    carregarTema();
    configurarNavegacao();
    configurarPesquisa();
    buscarEmpresas();
});
