
// =============================================
// CLOSER CRM — JAVASCRIPT
// =============================================

const API_URL = "http://127.0.0.1:8000";

let empresasCache = [];
let empresasCaptadas = [];
let empresasSelecionadas = new Set();
let empresaEmEdicaoId = null;

const STATUS_LEADS = [
    "Novo",
    "Em contato",
    "Interessado",
    "Negociação",
    "Convertido",
    "Perdido"
];

// =============================================
// TEMA
// =============================================

function alternarTema() {
    const temaAtual = document.documentElement.getAttribute("data-theme");
    const novoTema = temaAtual === "dark" ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", novoTema);
    localStorage.setItem("closer-tema", novoTema);

    atualizarBotaoTema(novoTema);
}

function carregarTema() {
    const temaSalvo = localStorage.getItem("closer-tema") || "dark";

    document.documentElement.setAttribute("data-theme", temaSalvo);
    atualizarBotaoTema(temaSalvo);
}

function atualizarBotaoTema(tema) {
    const botao = document.getElementById("theme-toggle");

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

            links.forEach((item) => item.classList.remove("active"));
            link.classList.add("active");

            const paginaAtual = document.getElementById("current-page");

            if (paginaAtual) {
                paginaAtual.textContent = link.textContent.trim();
            }
        });
    });

    document.querySelectorAll("[data-section]").forEach((botao) => {
        botao.addEventListener("click", () => {
            const secao = document.getElementById(botao.dataset.section);

            if (secao) {
                secao.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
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

    const leadsAtivos = empresas.filter((empresa) =>
        !["Convertido", "Perdido"].includes(empresa.status || "Novo")
    );

    const oportunidades = empresas.filter((empresa) =>
        ["Interessado", "Negociação"].includes(empresa.status || "Novo")
    );

    const convertidos = empresas.filter((empresa) =>
        empresa.status === "Convertido"
    );

    if (totalEmpresas) totalEmpresas.textContent = empresas.length;
    if (totalLeads) totalLeads.textContent = leadsAtivos.length;
    if (totalOportunidades) totalOportunidades.textContent = oportunidades.length;
    if (totalConvertidos) totalConvertidos.textContent = convertidos.length;
}

// =============================================
// DASHBOARD — LEADS RECENTES
// =============================================

function atualizarLeadsRecentesDashboard(empresas) {
    const container = document.getElementById("dashboard-recent-leads");

    if (!container) return;

    container.replaceChildren();

    if (empresas.length === 0) {
        const vazio = document.createElement("div");
        vazio.className = "empty-state";

        const icone = document.createElement("span");
        icone.className = "empty-icon";
        icone.textContent = "◷";

        const titulo = document.createElement("strong");
        titulo.textContent = "Nenhum lead cadastrado";

        const descricao = document.createElement("p");
        descricao.textContent = "Os leads adicionados aparecerão aqui.";

        vazio.append(icone, titulo, descricao);
        container.appendChild(vazio);

        return;
    }

    empresas.slice(0, 5).forEach((empresa) => {
        const item = document.createElement("div");

        item.style.display = "flex";
        item.style.justifyContent = "space-between";
        item.style.alignItems = "center";
        item.style.gap = "12px";
        item.style.padding = "14px 0";
        item.style.borderBottom =
            "1px solid var(--border-color, rgba(128,128,128,0.15))";

        const informacoes = document.createElement("div");
        informacoes.style.minWidth = "0";

        const nome = document.createElement("strong");
        nome.textContent = empresa.nome || "Empresa sem nome";
        nome.style.display = "block";
        nome.style.overflow = "hidden";
        nome.style.textOverflow = "ellipsis";

        const localizacao = document.createElement("span");
        localizacao.textContent =
            `${empresa.cidade || "Cidade não informada"} - ${empresa.estado || ""}`;

        localizacao.style.display = "block";
        localizacao.style.fontSize = "12px";
        localizacao.style.color = "var(--text-secondary)";

        informacoes.append(nome, localizacao);

        const status = document.createElement("span");
        status.textContent = empresa.status || "Novo";
        status.style.fontSize = "12px";
        status.style.padding = "5px 9px";
        status.style.borderRadius = "6px";
        status.style.background = "var(--bg-hover)";
        status.style.whiteSpace = "nowrap";

        item.append(informacoes, status);

        item.style.cursor = "pointer";
        item.title = "Ver detalhes do lead";

        item.addEventListener("click", () => {
            abrirModalDetalhes(empresa.id);
        });

        container.appendChild(item);
    });
}

// =============================================
// DASHBOARD — FUNIL COMERCIAL
// =============================================

function atualizarFunilComercial(empresas) {
    const container = document.getElementById("dashboard-funnel");

    if (!container) return;

    container.replaceChildren();

    const total = empresas.length;

    if (total === 0) {
        const vazio = document.createElement("div");
        vazio.className = "empty-state";

        const icone = document.createElement("span");
        icone.className = "empty-icon";
        icone.textContent = "◈";

        const titulo = document.createElement("strong");
        titulo.textContent = "Dados insuficientes";

        const descricao = document.createElement("p");
        descricao.textContent =
            "O funil será apresentado quando houver leads cadastrados.";

        vazio.append(icone, titulo, descricao);
        container.appendChild(vazio);

        return;
    }

    const configuracao = [
        { status: "Novo", cor: "#8b5cf6" },
        { status: "Em contato", cor: "#3b82f6" },
        { status: "Interessado", cor: "#06b6d4" },
        { status: "Negociação", cor: "#f59e0b" },
        { status: "Convertido", cor: "#22c55e" },
        { status: "Perdido", cor: "#ef4444" }
    ];

    configuracao.forEach((item) => {
        const quantidade = empresas.filter(
            (empresa) => (empresa.status || "Novo") === item.status
        ).length;

        const percentual = (quantidade / total) * 100;

        const linha = document.createElement("div");
        linha.style.marginBottom = "17px";

        const cabecalho = document.createElement("div");
        cabecalho.style.display = "flex";
        cabecalho.style.justifyContent = "space-between";
        cabecalho.style.gap = "10px";
        cabecalho.style.marginBottom = "7px";
        cabecalho.style.fontSize = "13px";

        const nome = document.createElement("span");
        nome.textContent = item.status;

        const valor = document.createElement("strong");
        valor.textContent =
            `${quantidade} (${percentual.toFixed(1)}%)`;

        cabecalho.append(nome, valor);

        const trilho = document.createElement("div");
        trilho.style.width = "100%";
        trilho.style.height = "8px";
        trilho.style.background = "var(--bg-hover)";
        trilho.style.borderRadius = "20px";
        trilho.style.overflow = "hidden";

        const barra = document.createElement("div");
        barra.style.width = `${percentual}%`;
        barra.style.height = "100%";
        barra.style.background = item.cor;
        barra.style.borderRadius = "20px";
        barra.style.transition = "width 0.3s ease";

        trilho.appendChild(barra);
        linha.append(cabecalho, trilho);

        container.appendChild(linha);
    });

    const rodape = document.createElement("p");
    rodape.textContent = `${total} leads analisados`;
    rodape.style.marginTop = "18px";
    rodape.style.fontSize = "12px";
    rodape.style.color = "var(--text-secondary)";

    container.appendChild(rodape);
}

// =============================================
// DASHBOARD — ATUALIZAÇÃO GERAL
// =============================================

function atualizarDashboard(empresas) {
    atualizarLeadsRecentesDashboard(empresas);
    atualizarFunilComercial(empresas);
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

        empresasCache = empresas;

        atualizarIndicadores(empresas);
        atualizarDashboard(empresas);
        atualizarOpcoesFiltros(empresas);
        aplicarFiltrosLeads();
        atualizarEmpresasRecentes(empresas);
        atualizarSeletorEmpresas(empresas);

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
            "Nenhum lead corresponde aos filtros selecionados.",
            7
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

        // STATUS

        const celulaStatus = document.createElement("td");
        const seletorStatus = document.createElement("select");

        seletorStatus.className = "lead-status-select";

        seletorStatus.setAttribute(
            "aria-label",
            `Status do lead ${empresa.nome || empresa.id}`
        );

        const statusAnterior = empresa.status || "Novo";

        STATUS_LEADS.forEach((status) => {
            const opcao = document.createElement("option");
            opcao.value = status;
            opcao.textContent = status;
            seletorStatus.appendChild(opcao);
        });

        seletorStatus.value = statusAnterior;

        seletorStatus.addEventListener("change", async () => {
            const statusAnteriorAtual = empresa.status || "Novo";
            const novoStatus = seletorStatus.value;

            seletorStatus.disabled = true;

            try {
                const resposta = await fetch(
                    `${API_URL}/empresas/${empresa.id}/status`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ status: novoStatus })
                    }
                );

                const dados = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(
                        dados.detail || "Não foi possível atualizar o status."
                    );
                }

                empresa.status = dados.status;

                atualizarIndicadores(empresasCache);
                atualizarDashboard(empresasCache);
                atualizarEmpresasRecentes(empresasCache);
                aplicarFiltrosLeads();

                seletorStatus.title = "Status atualizado com sucesso";

            } catch (erro) {
                console.error("Erro ao atualizar status:", erro);

                seletorStatus.value = statusAnteriorAtual;

                alert(
                    erro.message ||
                    "Erro ao atualizar o status. Verifique a conexão com a API."
                );

            } finally {
                seletorStatus.disabled = false;
            }
        });

        celulaStatus.appendChild(seletorStatus);
        linha.appendChild(celulaStatus);

        // AÇÕES

        const celulaAcoes = document.createElement("td");
        const containerAcoes = document.createElement("div");

        containerAcoes.className = "lead-actions";

        const botaoDetalhes = document.createElement("button");

        botaoDetalhes.type = "button";
        botaoDetalhes.className = "lead-action-button";
        botaoDetalhes.textContent = "Detalhes";
        botaoDetalhes.title = `Ver detalhes de ${empresa.nome || "empresa"}`;

        botaoDetalhes.addEventListener("click", () => {
            abrirModalDetalhes(empresa.id);
        });

        const botaoEditar = document.createElement("button");

        botaoEditar.type = "button";
        botaoEditar.className = "lead-action-button";
        botaoEditar.textContent = "Editar";
        botaoEditar.title = `Editar ${empresa.nome || "empresa"}`;

        botaoEditar.addEventListener("click", () => {
            abrirModalEdicao(empresa.id);
        });

        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";
        botaoExcluir.className =
            "lead-action-button lead-delete-button";

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.title = `Excluir ${empresa.nome || "empresa"}`;

        botaoExcluir.addEventListener("click", () => {
            excluirEmpresa(empresa.id);
        });

        containerAcoes.appendChild(botaoDetalhes);
        containerAcoes.appendChild(botaoEditar);
        containerAcoes.appendChild(botaoExcluir);

        celulaAcoes.appendChild(containerAcoes);
        linha.appendChild(celulaAcoes);

        tabela.appendChild(linha);
    });
}

// =============================================
// MODAL DE DETALHES — ABRIR E PREENCHER
// =============================================

function abrirModalDetalhes(id) {
    const empresa = empresasCache.find(
        (item) => String(item.id) === String(id)
    );

    if (!empresa) {
        alert("Não foi possível localizar essa empresa.");
        return;
    }

    const modal = document.getElementById("lead-details-modal");

    if (!modal) return;

    const campos = {
        "detail-lead-nome": empresa.nome,
        "detail-lead-cnpj": empresa.cnpj,
        "detail-lead-segmento": empresa.segmento,
        "detail-lead-cidade": empresa.cidade,
        "detail-lead-estado": empresa.estado,
        "detail-lead-telefone": empresa.telefone,
        "detail-lead-whatsapp": empresa.whatsapp,
        "detail-lead-site": empresa.site,
        "detail-lead-endereco": empresa.endereco,
        "detail-lead-origem": empresa.origem_captacao,
        "detail-lead-status": empresa.status || "Novo"
    };

    Object.entries(campos).forEach(([idCampo, valor]) => {
        const campo = document.getElementById(idCampo);

        if (campo) {
            campo.textContent =
                valor !== null && valor !== undefined && String(valor).trim()
                    ? String(valor)
                    : "Não informado";
        }
    });

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

    document.getElementById("close-lead-details")?.focus();
}

// =============================================
// MODAL DE DETALHES — FECHAR
// =============================================

function fecharModalDetalhes() {
    const modal = document.getElementById("lead-details-modal");

    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
}

// =============================================
// MODAL DE DETALHES — CONFIGURAR EVENTOS
// =============================================

function configurarModalDetalhes() {
    const modal = document.getElementById("lead-details-modal");

    const botaoFechar = document.getElementById("close-lead-details");
    const botaoFecharRodape = document.getElementById(
        "close-lead-details-footer"
    );

    if (!modal) return;

    botaoFechar?.addEventListener("click", fecharModalDetalhes);

    botaoFecharRodape?.addEventListener(
        "click",
        fecharModalDetalhes
    );

    modal.addEventListener("click", (evento) => {
        if (evento.target === modal) {
            fecharModalDetalhes();
        }
    });

    document.addEventListener("keydown", (evento) => {
        if (
            evento.key === "Escape" &&
            modal.classList.contains("active")
        ) {
            fecharModalDetalhes();
        }
    });
}

// =============================================
// MODAL DE EDIÇÃO — ABRIR E PREENCHER
// =============================================

function abrirModalEdicao(id) {
    const empresa = empresasCache.find(
        (item) => String(item.id) === String(id)
    );

    if (!empresa) {
        alert("Não foi possível localizar essa empresa.");
        return;
    }

    const modal = document.getElementById("lead-edit-modal");
    const formulario = document.getElementById("lead-edit-form");
    const feedback = document.getElementById("lead-modal-feedback");

    if (!modal || !formulario) return;

    empresaEmEdicaoId = empresa.id;

    const campos = {
        "edit-lead-nome": empresa.nome,
        "edit-lead-cnpj": empresa.cnpj,
        "edit-lead-segmento": empresa.segmento,
        "edit-lead-cidade": empresa.cidade,
        "edit-lead-estado": empresa.estado,
        "edit-lead-telefone": empresa.telefone,
        "edit-lead-whatsapp": empresa.whatsapp,
        "edit-lead-site": empresa.site,
        "edit-lead-endereco": empresa.endereco,
        "edit-lead-origem": empresa.origem_captacao
    };

    Object.entries(campos).forEach(([idCampo, valor]) => {
        const campo = document.getElementById(idCampo);

        if (campo) {
            campo.value = valor || "";
        }
    });

    if (feedback) {
        feedback.textContent = "";
        feedback.classList.remove("error");
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

    document.getElementById("edit-lead-nome")?.focus();
}

// =============================================
// MODAL DE EDIÇÃO — FECHAR
// =============================================

function fecharModalEdicao() {
    const modal = document.getElementById("lead-edit-modal");
    const formulario = document.getElementById("lead-edit-form");
    const feedback = document.getElementById("lead-modal-feedback");

    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    if (formulario) {
        formulario.reset();
    }

    if (feedback) {
        feedback.textContent = "";
        feedback.classList.remove("error");
    }

    empresaEmEdicaoId = null;
}

// =============================================
// MODAL DE EDIÇÃO — CONFIGURAR EVENTOS
// =============================================

function configurarModalEdicao() {
    const modal = document.getElementById("lead-edit-modal");
    const formulario = document.getElementById("lead-edit-form");

    const botaoFechar = document.getElementById("close-lead-modal");
    const botaoCancelar = document.getElementById("cancel-lead-edit");

    if (!modal || !formulario) return;

    botaoFechar?.addEventListener("click", fecharModalEdicao);
    botaoCancelar?.addEventListener("click", fecharModalEdicao);

    modal.addEventListener("click", (evento) => {
        if (evento.target === modal) {
            fecharModalEdicao();
        }
    });

    document.addEventListener("keydown", (evento) => {
        if (
            evento.key === "Escape" &&
            modal.classList.contains("active")
        ) {
            fecharModalEdicao();
        }
    });

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (empresaEmEdicaoId === null) return;

        const feedback = document.getElementById("lead-modal-feedback");

        const botaoSalvar = formulario.querySelector(
            'button[type="submit"]'
        );

        const valor = (id) => {
            const campo = document.getElementById(id);
            const texto = campo?.value.trim() || "";

            return texto || null;
        };

        const dadosEmpresa = {
            nome: valor("edit-lead-nome"),
            cnpj: valor("edit-lead-cnpj"),
            segmento: valor("edit-lead-segmento"),
            cidade: valor("edit-lead-cidade"),
            estado: valor("edit-lead-estado")?.toUpperCase() || null,
            telefone: valor("edit-lead-telefone"),
            whatsapp: valor("edit-lead-whatsapp"),
            site: valor("edit-lead-site"),
            endereco: valor("edit-lead-endereco"),
            origem_captacao: valor("edit-lead-origem")
        };

        if (feedback) {
            feedback.textContent = "Salvando alterações...";
            feedback.classList.remove("error");
        }

        if (botaoSalvar) {
            botaoSalvar.disabled = true;
            botaoSalvar.textContent = "Salvando...";
        }

        try {
            const resposta = await fetch(
                `${API_URL}/empresas/${empresaEmEdicaoId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dadosEmpresa)
                }
            );

            const dados = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                throw new Error(
                    dados.detail || "Não foi possível atualizar o lead."
                );
            }

            fecharModalEdicao();

            await buscarEmpresas();

            alert("Lead atualizado com sucesso!");

        } catch (erro) {
            console.error("Erro ao editar lead:", erro);

            if (feedback) {
                feedback.textContent =
                    erro.message || "Erro ao salvar alterações.";

                feedback.classList.add("error");
            }

        } finally {
            if (botaoSalvar) {
                botaoSalvar.disabled = false;
                botaoSalvar.textContent = "Salvar alterações";
            }
        }
    });
}

// =============================================
// EXCLUIR EMPRESA
// =============================================

async function excluirEmpresa(id) {
    const empresa = empresasCache.find(
        (item) => String(item.id) === String(id)
    );

    if (!empresa) {
        alert("Não foi possível localizar essa empresa.");
        return;
    }

    const confirmado = confirm(
        `Tem certeza de que deseja excluir "${empresa.nome}"?\n\n` +
        "Essa ação não poderá ser desfeita."
    );

    if (!confirmado) return;

    try {
        const resposta = await fetch(
            `${API_URL}/empresas/${id}`,
            {
                method: "DELETE"
            }
        );

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(
                dados.detail || "Não foi possível excluir o lead."
            );
        }

        await buscarEmpresas();

        alert("Lead excluído com sucesso!");

    } catch (erro) {
        console.error("Erro ao excluir lead:", erro);

        alert(
            erro.message ||
            "Erro ao excluir o lead. Verifique a conexão com a API."
        );
    }
}

// =============================================
// EMPRESAS RECENTES
// =============================================

function atualizarEmpresasRecentes(empresas) {
    const tabela = document.getElementById("recent-companies");

    if (!tabela) return;

    tabela.replaceChildren();

    if (empresas.length === 0) {
        mostrarMensagemTabela(tabela, "Nenhuma empresa cadastrada ainda.", 6);
        return;
    }

    empresas.slice(0, 5).forEach((empresa) => {
        const linha = document.createElement("tr");

        const dados = [
            empresa.nome || "Não informado",
            empresa.segmento || "Não informado",
            `${empresa.cidade || ""} - ${empresa.estado || ""}`,
            empresa.telefone || empresa.whatsapp || "Não informado",
            empresa.status || "Novo"
        ];

        dados.forEach((valor) => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        const celulaAcoes = document.createElement("td");

        const botaoDetalhes = document.createElement("button");
        botaoDetalhes.type = "button";
        botaoDetalhes.className = "lead-action-button";
        botaoDetalhes.textContent = "Detalhes";

        botaoDetalhes.addEventListener("click", () => {
            abrirModalDetalhes(empresa.id);
        });

        celulaAcoes.appendChild(botaoDetalhes);
        linha.appendChild(celulaAcoes);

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
        mostrarMensagemTabela(tabelaLeads, mensagem, 7);
    }

    if (tabelaRecentes) {
        tabelaRecentes.replaceChildren();
        mostrarMensagemTabela(tabelaRecentes, mensagem, 6);
    }
}

// =============================================
// FILTROS E PESQUISA DE LEADS
// =============================================

function aplicarFiltrosLeads() {
    const pesquisa = document.getElementById("lead-search");
    const filtroStatus = document.getElementById("filter-status");
    const filtroSegmento = document.getElementById("filter-segmento");
    const filtroCidade = document.getElementById("filter-cidade");
    const filtroEstado = document.getElementById("filter-estado");
    const contador = document.getElementById("lead-results-count");

    const termo = normalizarTexto(pesquisa?.value || "");
    const statusSelecionado = filtroStatus?.value || "";
    const segmentoSelecionado = filtroSegmento?.value || "";
    const cidadeSelecionada = filtroCidade?.value || "";
    const estadoSelecionado = filtroEstado?.value || "";

    const filtradas = empresasCache.filter((empresa) => {
        const textoEmpresa = normalizarTexto([
            empresa.nome,
            empresa.cnpj,
            empresa.segmento,
            empresa.cidade,
            empresa.estado,
            empresa.telefone,
            empresa.whatsapp,
            empresa.status
        ].join(" "));

        const status = empresa.status || "Novo";

        const correspondePesquisa = textoEmpresa.includes(termo);

        const correspondeStatus =
            !statusSelecionado || status === statusSelecionado;

        const correspondeSegmento =
            !segmentoSelecionado ||
            normalizarTexto(empresa.segmento) === segmentoSelecionado;

        const correspondeCidade =
            !cidadeSelecionada ||
            normalizarTexto(empresa.cidade) === cidadeSelecionada;

        const correspondeEstado =
            !estadoSelecionado ||
            normalizarTexto(empresa.estado) === estadoSelecionado;

        return (
            correspondePesquisa &&
            correspondeStatus &&
            correspondeSegmento &&
            correspondeCidade &&
            correspondeEstado
        );
    });

    atualizarTabelaEmpresas(filtradas);

    if (contador) {
        contador.textContent =
            `Exibindo ${filtradas.length} de ${empresasCache.length} leads.`;
    }
}

function atualizarOpcoesFiltros(empresas) {
    const filtros = [
        {
            id: "filter-segmento",
            campo: "segmento",
            textoInicial: "Todos os segmentos"
        },
        {
            id: "filter-cidade",
            campo: "cidade",
            textoInicial: "Todas as cidades"
        },
        {
            id: "filter-estado",
            campo: "estado",
            textoInicial: "Todos os estados"
        }
    ];

    filtros.forEach((filtro) => {
        const seletor = document.getElementById(filtro.id);

        if (!seletor) return;

        const valorAnterior = seletor.value;

        const valores = [
            ...new Set(
                empresas
                    .map((empresa) =>
                        String(empresa[filtro.campo] || "").trim()
                    )
                    .filter(Boolean)
            )
        ].sort((a, b) => a.localeCompare(b, "pt-BR"));

        seletor.replaceChildren();

        const opcaoInicial = document.createElement("option");
        opcaoInicial.value = "";
        opcaoInicial.textContent = filtro.textoInicial;
        seletor.appendChild(opcaoInicial);

        valores.forEach((valor) => {
            const opcao = document.createElement("option");

            opcao.value = normalizarTexto(valor);
            opcao.textContent = valor;

            seletor.appendChild(opcao);
        });

        if (valores.some(
            (valor) => normalizarTexto(valor) === valorAnterior
        )) {
            seletor.value = valorAnterior;
        }
    });
}

function configurarPesquisa() {
    const campo = document.getElementById("lead-search");

    if (campo) {
        campo.addEventListener("input", aplicarFiltrosLeads);
    }
}

function configurarFiltrosLeads() {
    const filtros = [
        "filter-status",
        "filter-segmento",
        "filter-cidade",
        "filter-estado"
    ];

    filtros.forEach((id) => {
        const seletor = document.getElementById(id);

        if (seletor) {
            seletor.addEventListener("change", aplicarFiltrosLeads);
        }
    });

    const botaoLimpar = document.getElementById("clear-lead-filters");

    if (botaoLimpar) {
        botaoLimpar.addEventListener("click", () => {
            const pesquisa = document.getElementById("lead-search");

            if (pesquisa) pesquisa.value = "";

            filtros.forEach((id) => {
                const seletor = document.getElementById(id);

                if (seletor) seletor.value = "";
            });

            aplicarFiltrosLeads();
        });
    }
}

// =============================================
// SELETOR DE EMPRESAS PARA A IA
// =============================================

function atualizarSeletorEmpresas(empresas) {
    const seletor = document.getElementById("message-company");

    if (!seletor) return;

    const valorAnterior = seletor.value;

    seletor.replaceChildren();

    const opcaoInicial = document.createElement("option");
    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione uma empresa";

    seletor.appendChild(opcaoInicial);

    empresas.forEach((empresa) => {
        const opcao = document.createElement("option");

        opcao.value = empresa.id;
        opcao.textContent = empresa.nome || "Empresa sem nome";

        seletor.appendChild(opcao);
    });

    if (empresas.some((empresa) => String(empresa.id) === valorAnterior)) {
        seletor.value = valorAnterior;
    }
}

// =============================================
// CAPTAÇÃO — INTERFACE DE RESULTADOS
// =============================================

function prepararAreaResultadosCaptacao() {
    const formulario = document.getElementById("capture-form");

    if (!formulario) return null;

    let area = document.getElementById("capture-results");

    if (!area) {
        area = document.createElement("div");
        area.id = "capture-results";
        area.style.marginTop = "24px";
        formulario.insertAdjacentElement("afterend", area);
    }

    return area;
}

function mostrarFeedbackCaptacao(mensagem, tipo = "info") {
    const area = prepararAreaResultadosCaptacao();

    if (!area) return;

    area.replaceChildren();

    const feedback = document.createElement("p");
    feedback.textContent = mensagem;
    feedback.setAttribute("role", "status");

    if (tipo === "erro") {
        feedback.style.color = "#ef4444";
    }

    area.appendChild(feedback);
}

// =============================================
// CAPTAÇÃO — BUSCAR EMPRESAS
// =============================================

function configurarCaptacao() {
    const formulario = document.getElementById("capture-form");

    if (!formulario) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const campoCidade = formulario.elements.namedItem("cidade");
        const campoEstado = formulario.elements.namedItem("estado");
        const campoSegmento = formulario.elements.namedItem("segmento");
        const campoLimite = formulario.elements.namedItem("limite");

        const cidade = campoCidade.value.trim();
        const estado = campoEstado.value.trim().toUpperCase();
        const segmento = campoSegmento.value.trim();
        const limite = Number(campoLimite.value);

        if (!cidade || !estado) {
            mostrarFeedbackCaptacao(
                "Informe a cidade e o estado para iniciar a captação.",
                "erro"
            );
            return;
        }

        if (!Number.isInteger(limite) || limite < 1 || limite > 500) {
            mostrarFeedbackCaptacao(
                "A quantidade deve estar entre 1 e 500.",
                "erro"
            );
            return;
        }

        const botao = formulario.querySelector('button[type="submit"]');

        botao.disabled = true;
        botao.textContent = "Buscando empresas...";

        empresasCaptadas = [];
        empresasSelecionadas.clear();

        mostrarFeedbackCaptacao(
            "Consultando o OpenStreetMap. Isso pode levar alguns instantes..."
        );

        try {
            const resposta = await fetch(`${API_URL}/captacao/buscar`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    cidade,
                    estado,
                    segmento: segmento || null,
                    limite
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.detail || "Não foi possível realizar a captação."
                );
            }

            empresasCaptadas = dados.empresas || [];

            if (empresasCaptadas.length === 0) {
                mostrarFeedbackCaptacao(
                    "Nenhuma empresa foi encontrada com esses critérios."
                );
                return;
            }

            renderizarResultadosCaptacao();

        } catch (erro) {
            console.error("Erro na captação:", erro);

            mostrarFeedbackCaptacao(
                erro.message ||
                "Erro ao consultar empresas. Verifique a conexão com a API.",
                "erro"
            );

        } finally {
            botao.disabled = false;
            botao.textContent = "Iniciar captação";
        }
    });
}

// =============================================
// CAPTAÇÃO — EXIBIR RESULTADOS
// =============================================

function renderizarResultadosCaptacao() {
    const area = prepararAreaResultadosCaptacao();

    if (!area) return;

    area.replaceChildren();

    const titulo = document.createElement("h3");
    titulo.textContent = "Empresas encontradas";

    const descricao = document.createElement("p");
    descricao.textContent =
        `${empresasCaptadas.length} empresa(s) encontrada(s). Selecione as que deseja importar.`;

    const contador = document.createElement("p");
    contador.id = "capture-selection-count";

    const botaoImportar = document.createElement("button");
    botaoImportar.id = "import-selected-companies";
    botaoImportar.type = "button";
    botaoImportar.className = "primary-button";
    botaoImportar.textContent = "Importar selecionadas";
    botaoImportar.disabled = true;

    botaoImportar.addEventListener("click", importarEmpresasSelecionadas);

    const container = document.createElement("div");
    container.className = "table-container";
    container.style.marginTop = "16px";

    const tabela = document.createElement("table");

    const cabecalho = document.createElement("thead");
    const linhaCabecalho = document.createElement("tr");

    [
        "SELECIONAR",
        "EMPRESA",
        "SEGMENTO",
        "ENDEREÇO",
        "TELEFONE",
        "SITE"
    ].forEach((texto) => {
        const th = document.createElement("th");
        th.textContent = texto;
        linhaCabecalho.appendChild(th);
    });

    cabecalho.appendChild(linhaCabecalho);

    const corpo = document.createElement("tbody");

    empresasCaptadas.forEach((empresa, indice) => {
        const linha = document.createElement("tr");

        const celulaSelecao = document.createElement("td");
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.setAttribute(
            "aria-label",
            `Selecionar ${empresa.nome}`
        );

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                empresasSelecionadas.add(indice);
            } else {
                empresasSelecionadas.delete(indice);
            }

            atualizarContadorCaptacao();
        });

        celulaSelecao.appendChild(checkbox);
        linha.appendChild(celulaSelecao);

        const dados = [
            empresa.nome || "Não informado",
            empresa.segmento || "Não informado",
            empresa.endereco || "Não informado",
            empresa.telefone || "Não informado",
            empresa.site || "Não informado"
        ];

        dados.forEach((valor) => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        corpo.appendChild(linha);
    });

    tabela.appendChild(cabecalho);
    tabela.appendChild(corpo);
    container.appendChild(tabela);

    area.appendChild(titulo);
    area.appendChild(descricao);
    area.appendChild(contador);
    area.appendChild(botaoImportar);
    area.appendChild(container);

    atualizarContadorCaptacao();
}

// =============================================
// CAPTAÇÃO — CONTADOR DE SELEÇÃO
// =============================================

function atualizarContadorCaptacao() {
    const contador = document.getElementById("capture-selection-count");
    const botao = document.getElementById("import-selected-companies");

    const quantidade = empresasSelecionadas.size;

    if (contador) {
        contador.textContent =
            `${quantidade} empresa(s) selecionada(s)`;
    }

    if (botao) {
        botao.disabled = quantidade === 0;
    }
}

// =============================================
// CAPTAÇÃO — IDENTIFICAR DUPLICIDADES
// =============================================

function normalizarTexto(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

function criarIdentificadorEmpresa(empresa) {
    return [
        normalizarTexto(empresa.nome),
        normalizarTexto(empresa.cidade),
        normalizarTexto(empresa.estado)
    ].join("|");
}

// =============================================
// CAPTAÇÃO — IMPORTAR EMPRESAS
// =============================================

async function importarEmpresasSelecionadas() {
    if (empresasSelecionadas.size === 0) {
        mostrarFeedbackCaptacao(
            "Selecione pelo menos uma empresa para importar.",
            "erro"
        );
        return;
    }

    const botao = document.getElementById("import-selected-companies");

    if (!botao) return;

    const selecionadas = Array.from(empresasSelecionadas)
        .map((indice) => empresasCaptadas[indice])
        .filter(Boolean);

    const identificadoresExistentes = new Set(
        empresasCache.map(criarIdentificadorEmpresa)
    );

    let importadas = 0;
    let duplicadas = 0;
    let falhas = 0;

    botao.disabled = true;
    botao.textContent = "Importando empresas...";

    const checkboxes = document.querySelectorAll(
        "#capture-results tbody input[type='checkbox']"
    );

    checkboxes.forEach((checkbox) => {
        checkbox.disabled = true;
    });

    try {
        for (const empresa of selecionadas) {
            const identificador = criarIdentificadorEmpresa(empresa);

            if (identificadoresExistentes.has(identificador)) {
                duplicadas++;
                continue;
            }

            const dadosEmpresa = {
                nome: empresa.nome,
                cnpj: empresa.cnpj || null,
                segmento: empresa.segmento || null,
                cidade: empresa.cidade || null,
                estado: empresa.estado || null,
                telefone: empresa.telefone || null,
                whatsapp: empresa.whatsapp || null,
                site: empresa.site || null,
                endereco: empresa.endereco || null,
                origem_captacao: empresa.origem_captacao || "OpenStreetMap"
            };

            try {
                const resposta = await fetch(`${API_URL}/empresas`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dadosEmpresa)
                });

                if (resposta.status === 409) {
                    duplicadas++;
                    identificadoresExistentes.add(identificador);
                    continue;
                }

                if (!resposta.ok) {
                    const dadosErro = await resposta.json();

                    throw new Error(
                        dadosErro.detail || `Erro HTTP ${resposta.status}`
                    );
                }

                importadas++;
                identificadoresExistentes.add(identificador);

            } catch (erro) {
                console.error(
                    `Erro ao importar ${empresa.nome}:`,
                    erro
                );

                falhas++;
            }
        }

        await buscarEmpresas();

        const area = prepararAreaResultadosCaptacao();

        if (area) {
            area.replaceChildren();

            const titulo = document.createElement("h3");
            titulo.textContent = "Resultado da importação";

            const resumo = document.createElement("p");
            resumo.textContent =
                `${importadas} empresa(s) importada(s), ` +
                `${duplicadas} duplicada(s) ignorada(s) e ` +
                `${falhas} falha(s).`;

            const voltar = document.createElement("button");
            voltar.type = "button";
            voltar.className = "primary-button";
            voltar.textContent = "Voltar aos resultados";

            voltar.addEventListener("click", () => {
                renderizarResultadosCaptacao();
            });

            area.appendChild(titulo);
            area.appendChild(resumo);
            area.appendChild(voltar);
        }

        empresasSelecionadas.clear();

    } finally {
        botao.disabled = false;
        botao.textContent = "Importar selecionadas";
    }
}

// =============================================
// GERAÇÃO DE MENSAGENS COM GEMINI
// =============================================

function configurarGeradorMensagens() {
    const botao = document.getElementById("generate-message-button");
    const seletorEmpresa = document.getElementById("message-company");
    const seletorEstilo = document.getElementById("message-style");
    const campoMensagem = document.getElementById("generated-message");
    const feedback = document.getElementById("message-feedback");

    if (!botao || !seletorEmpresa || !seletorEstilo || !campoMensagem || !feedback) {
        return;
    }

    botao.addEventListener("click", async () => {
        const empresa = empresasCache.find(
            (item) => String(item.id) === seletorEmpresa.value
        );

        if (!empresa) {
            feedback.textContent = "Selecione uma empresa cadastrada.";
            campoMensagem.value = "";
            return;
        }

        if (!empresa.cidade || !empresa.estado) {
            feedback.textContent = "A empresa precisa ter cidade e estado cadastrados.";
            return;
        }

        botao.disabled = true;
        botao.textContent = "Gerando mensagem...";
        campoMensagem.value = "";
        feedback.textContent =
            "A inteligência artificial está preparando sua abordagem.";

        try {
            const resposta = await fetch(`${API_URL}/gemini/gerar-mensagem`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nome: empresa.nome,
                    segmento: empresa.segmento || null,
                    cidade: empresa.cidade,
                    estado: empresa.estado,
                    site: empresa.site || null,
                    estilo: seletorEstilo.value
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.detail || "Não foi possível gerar a mensagem."
                );
            }

            campoMensagem.value = dados.mensagem || "";
            feedback.textContent =
                "Mensagem gerada com sucesso! Revise antes de utilizar.";

        } catch (erro) {
            console.error("Erro ao gerar mensagem:", erro);

            feedback.textContent = erro.message ||
                "Falha ao gerar mensagem. Verifique a conexão com a API.";

        } finally {
            botao.disabled = false;
            botao.textContent = "✧ Gerar mensagem";
        }
    });
}

// =============================================
// COPIAR MENSAGEM
// =============================================

function configurarCopiaMensagem() {
    const botao = document.getElementById("copy-message-button");
    const campoMensagem = document.getElementById("generated-message");
    const feedback = document.getElementById("message-feedback");

    if (!botao || !campoMensagem || !feedback) return;

    botao.addEventListener("click", async () => {
        const mensagem = campoMensagem.value.trim();

        if (!mensagem) {
            feedback.textContent = "Não existe mensagem para copiar.";
            return;
        }

        try {
            await navigator.clipboard.writeText(mensagem);
            feedback.textContent = "Mensagem copiada com sucesso!";

        } catch (erro) {
            console.error("Erro ao copiar mensagem:", erro);
            feedback.textContent = "Não foi possível copiar a mensagem.";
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
    configurarFiltrosLeads();
    configurarCaptacao();

    configurarModalEdicao();
    configurarModalDetalhes();

    configurarGeradorMensagens();
    configurarCopiaMensagem();

    buscarEmpresas();
});
