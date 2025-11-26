// ===================================
// Lógica para o WhatsApp
// ===================================

function whatsappLink(number, message) {
    const cleanNumber = number.replace(/\D/g, ''); 
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/55${cleanNumber}?text=${encodedMessage}`;
}

// ===================================
// Lógica de Transição de Tela
// ===================================

/**
 * Aplica um fade-out suave na tela VISÍVEL e executa o callback após a transição.
 * @param {function} callback A função a ser executada após o fade-out.
 */
function fadeScreenOut(callback) {
    // Encontra a tela atualmente VISÍVEL entre as 3 principais.
    const visibleScreen = document.querySelector('#login-screen:not(.oculto), #sector-selection-screen:not(.oculto), #app-container:not(.oculto)');

    if (visibleScreen) {
        visibleScreen.classList.add('fade-out');
    }
    
    // Tempo de espera (0.4s corresponde ao CSS transition-duration)
    setTimeout(() => {
        // Esconde a tela atual
        if (visibleScreen) {
            visibleScreen.classList.add('oculto');
            visibleScreen.classList.remove('fade-out'); 
        }

        // Executa a função que irá MOSTRAR (remover 'oculto') a próxima tela
        if (callback) {
            callback();
        }

    }, 400); 
}


// ===================================
// Lógica de Autenticação e Fluxo de Telas
// ===================================

const USERNAME_VALIDO = "BLIPS";
const PASSWORD_VALIDA = "BLIPS";

function handleLogin(event) {
    event.preventDefault(); 
    
    const username = document.getElementById('username').value.trim().toUpperCase();
    const password = document.getElementById('password').value.trim().toUpperCase();
    const errorEl = document.getElementById('login-error');

    if (username === USERNAME_VALIDO && password === PASSWORD_VALIDA) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.removeItem('currentSector'); 
        errorEl.textContent = '';
        
        // Inicia a transição para a seleção de setor
        fadeScreenOut(renderSectorSelectionContent); 
        
    } else {
        errorEl.textContent = '❌ Usuário ou senha inválidos. Tente ADMIN/ADMIN.';
    }
}

/**
 * Função interna que renderiza o CONTEÚDO da tela de seleção de setor e a MOSTRA.
 */
function renderSectorSelectionContent() {
    
    const sectorScreen = document.getElementById('sector-selection-screen');
    
    // 1. Oculta outras telas
    document.getElementById('login-screen').classList.add('oculto');
    document.getElementById('app-container').classList.add('oculto');
    
    // 2. Preenche o conteúdo do seletor (incluindo o container)
    // NOTE: Foi adicionado um parâmetro 'this' no onclick para permitir o destaque do card selecionado
    sectorScreen.innerHTML = `
        <div class="card login-container">
            <h2>Selecione sua Área 🎯</h2>
            
            <div class="sector-grid">
                
                <div class="sector-card" onclick="selectSector('vendas', this)">
                    <span class="icon">💰</span>
                    <h3>VENDAS</h3>
                </div>

                <div class="sector-card" onclick="selectSector('documentacao', this)">
                    <span class="icon">📑</span>
                    <h3>DOCUMENTAÇÃO</h3>
                </div>

                <div class="sector-card" onclick="selectSector('onboarding_instalacao', this)">
                    <span class="icon">🚀</span>
                    <h3>ONBOARDING / INSTALAÇÃO</h3>
                </div>
                
                <div class="sector-card" onclick="selectSector('ongoing', this)">
                    <span class="icon">🔄</span>
                    <h3>ONGOING (Pós-Venda)</h3>
                </div>
                
                <div class="sector-card" onclick="selectSector('sac', this)">
                    <span class="icon">📞</span>
                    <h3>SAC (Atendimento)</h3>
                </div>
                
            </div>
            <button class="card-btn active" onclick="handleLogout()">Sair do Acesso</button>
        </div>
    `;
    
    // 3. Mostra a tela de seleção
    sectorScreen.classList.remove('oculto');
}

/**
 * Função pública para forçar a renderização da tela de seleção (usada para voltar).
 */
function renderSectorSelection() {
    fadeScreenOut(renderSectorSelectionContent);
}


function selectSector(sector, element) {
    localStorage.setItem('currentSector', sector);
    
    // Adiciona a classe ativa ANTES da transição de tela
    if (element) {
        // Remove a classe de todos os cards
        document.querySelectorAll('.sector-card').forEach(card => card.classList.remove('active-sector'));
        // Adiciona a classe no card clicado (Dark Mode ativo: Laranja)
        element.classList.add('active-sector'); 
    }
    
    // Transição suave para a tela do aplicativo
    fadeScreenOut(() => {
        document.getElementById('sector-selection-screen').classList.add('oculto');
        
        const appContainer = document.getElementById('app-container');
        appContainer.classList.remove('oculto');
        loadMenu(sector);
        
        // Remove a classe ativa APÓS o fade, para garantir que o estado inicial ao voltar esteja limpo
        if (element) {
            element.classList.remove('active-sector');
        }
    });
}

function handleLogout() {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('currentSector');

    // Transição suave para a tela de login
    fadeScreenOut(() => {
        document.getElementById('app-container').classList.add('oculto');
        document.getElementById('sector-selection-screen').classList.add('oculto');
        
        document.getElementById('login-screen').classList.remove('oculto');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    });

}

/**
 * Carrega o menu específico do setor e o conteúdo inicial.
 */
function loadMenu(sector) {
    const menuEl = document.getElementById('menu-area-content');
    const sidebarTitle = document.querySelector('.sidebar h2');
    const conteudo = document.getElementById("conteudo");
    
    const sectorConfigs = {
        'onboarding_instalacao': {
            title: "FAQ INSTALAÇÃO",
            menu: `
                <a class="menu-item" onclick="loadContent('colaboradores', this)">👥 Colaboradores</a>
                <a class="menu-item" onclick="loadContent('pré_despacho', this)">🚚 Pré Despacho</a>
                <a class="menu-item" onclick="loadContent('maquina_chegou', this)">📦 Máquina Chegou</a>
                <a class="menu-item" onclick="loadContent('conclusao', this)">🏆 Conclusão</a>
                <a class="menu-item" onclick="loadContent('links_uteis', this)">🔗 Links Úteis</a>
                <a class="menu-item" onclick="loadContent('dicas', this)">💡 Dicas</a>
            `,
            initialContent: 'maquina_chegou'
        },
        'vendas': { title: "FAQ VENDAS", menu: '<li>Guia Vendas (Em Construção)</li>', initialContent: 'em_construcao' },
        'documentacao': { title: "FAQ DOCUMENTAÇÃO", menu: '<li>Guia Documentação (Em Construção)</li>', initialContent: 'em_construcao' },
        'ongoing': { title: "FAQ ONGOING", menu: '<li>Guia Ongoing (Em Construção)</li>', initialContent: 'em_construcao' },
        'sac': { title: "FAQ SAC", menu: '<li>Guia SAC (Em Construção)</li>', initialContent: 'em_construcao' }
    };
    
    const config = sectorConfigs[sector];

    if (config) {
        sidebarTitle.textContent = config.title;
        
        const backButton = `
            <a href="#" class="menu-item" onclick="renderSectorSelection()">
                ⬅️ Voltar ao Seletor
            </a>
            <ul style="list-style: none; padding: 0; margin: 0;">
                ${config.menu}
            </ul>
        `;
        menuEl.innerHTML = backButton;
        
        if (config.initialContent === 'em_construcao') {
            conteudo.innerHTML = `
                <h2>🚧 ${config.title}</h2>
                <div class="card card-alerta-erro">
                    <h3>Ops! Calma lá...</h3>
                    <p style="font-size: 1.1em; font-weight: 600; color: #f0f0f0;">Este guia está "em construção"! Por favor, **volte ao seletor** e escolha sua área. 😉</p>
                </div>
            `;
        } else {
            // Seleciona e ativa o item de menu inicial
            const initialItem = document.querySelector(`[onclick="loadContent('${config.initialContent}', this)"]`);
            if (initialItem) {
                 loadContent(config.initialContent, initialItem);
            }
        }
    } else {
        sidebarTitle.textContent = "Área Não Definida";
        menuEl.innerHTML = '';
        conteudo.innerHTML = `
            <h2>ERRO</h2>
            <div class="card card-alerta-erro">
                <p>Setor não configurado. Por favor, faça logout e tente novamente.</p>
            </div>
        `;
    }
}


/**
 * Verifica o estado da sessão ao carregar a página.
 */
window.onload = function() {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    const currentSector = localStorage.getItem('currentSector');
    
    // Esconde todas as telas para garantir que o fluxo comece do zero
    document.getElementById('login-screen').classList.add('oculto');
    document.getElementById('sector-selection-screen').classList.add('oculto');
    document.getElementById('app-container').classList.add('oculto');
    
    if (isAuthenticated && currentSector) {
        document.getElementById('app-container').classList.remove('oculto');
        loadMenu(currentSector);
    } else if (isAuthenticated) {
        renderSectorSelectionContent();
    } else {
        document.getElementById('login-screen').classList.remove('oculto');
    }
    
};


// ===================================
// Lógica para o Fluxo de Decisão (Sim/Não) 
// OBS: Adaptada para aceitar strings como 'atender' ou 'testes'
// ===================================
function nextFlow(questionId, answer, element = null) {
    
    const questionContainer = element ? element.closest('.card') : null;
    const arrowElement = document.getElementById('flow-arrow-' + questionId);

    // Oculta todos os fluxos relacionados à questionId
    document.querySelectorAll('[id^="flow-' + questionId + '-"]').forEach(flow => {
        flow.classList.add('oculto');
    });
    
    // Remove o 'active' de todos os botões da pergunta
    if (questionContainer) {
        questionContainer.querySelectorAll('.botoes-fluxo .card-btn').forEach(btn => {
            btn.classList.remove('active');
        });
    }

    if (arrowElement) {
        arrowElement.classList.add('oculto');
    }

    if (answer === 'atender' || answer === 'testes') {
        const flowToShow = document.getElementById('flow-' + questionId + '-' + answer);
        if (flowToShow) {
            flowToShow.classList.remove('oculto');
            
            // Mostra a seta se houver conteúdo visível
            if (arrowElement && flowToShow.querySelector('.card')) {
                arrowElement.classList.remove('oculto');
            }
        }
        if (element) {
            element.classList.add('active'); 
        }
    } 
    // Caso de resetar o fluxo (resposta não prevista ou re-clique)
    if (answer === 'reset' && questionContainer) {
        questionContainer.querySelectorAll('.botoes-fluxo .card-btn').forEach(btn => {
            btn.classList.remove('active');
        });
    }
}


// ===================================
// Lógica para abrir/fechar categorias de Máquinas
// ===================================
function toggleMachineMenu(category, buttonElement) {
    const el = document.getElementById(category);

    if (!el) return;

    // Fecha todos os outros menus (da mesma categoria pai)
    const parentContainer = buttonElement.closest('.hierarquia'); 
    
    if (parentContainer) {
        parentContainer.querySelectorAll('.maquina-menu').forEach(menu => {
            if (menu.id !== category && !menu.classList.contains('oculto')) {
                menu.classList.add('oculto');
            }
        });
        
        // Desativa o botão de todos os outros menus
        parentContainer.querySelectorAll('.card-btn.category-btn').forEach(btn => {
            if (btn !== buttonElement && btn.classList.contains('active')) {
                btn.classList.remove('active');
            }
        });
    }
    
    // Alterna a visibilidade do menu clicado
    el.classList.toggle('oculto');
    
    // Alterna o estado 'active' do botão clicado
    if (buttonElement) {
        buttonElement.classList.toggle('active', !el.classList.contains('oculto'));
    }
}


// ===================================
// Lógica para carregar o conteúdo na área principal 
// ===================================

function loadContent(section, element) {

    // Remove a classe 'active' de todos os itens de menu e botões de passo a passo
    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove("active"));
    document.querySelectorAll('.btn-passo-a-passo').forEach(i => i.classList.remove("active"));
    
    // Remove a classe 'active' dos botões de modelo de máquina
    document.querySelectorAll('.maquina-menu button').forEach(i => i.classList.remove("active"));


    // Adiciona a classe 'active' ao item clicado (seja item de menu, botão de passo a passo ou modelo de máquina)
    if (element) {
        element.classList.add("active");
    }

    const conteudo = document.getElementById("conteudo");

    // =================================
    // Se a aba for COLABORADORES (Hierarquia)
    // =================================
    if (section === "colaboradores") {
        conteudo.innerHTML = `
            <h2>👥 Colaboradores</h2>
            <p>Contatos e hierarquia para resolução de problemas e dúvidas específicas.</p>

            <div class="hierarquia">

                <button class="card-btn" id="btn-diretor" onclick="toggleNivel('diretor', this, true)">
                    Diretor de Operações - Fernando Motta
                </button>

                <div id="diretor" class="nivel oculto">

                    <button class="card-btn sub" onclick="toggleNivel('tecnico', this)">Gerente dos Técnicos — Marcelo Ramos</button>
                    <div id="tecnico" class="nivel oculto">
                        <div class="card-mini">
                            <h3>BackOffice</h3>
                            <p><h4>Kathiúcia: <a class="contato-rapido" href="${whatsappLink('34998285621', 'Olá Kathiúcia, preciso de ajuda com um pagamento/peça remanejada.')}" target="_blank">📞 (34) 9 9828-5621</a></h4></p>
                            <p>Responsável por fazer o pagamento dos técnicos, acompanhar envio de peça de máquinas remanejadas e autoriza a troca de técnicos responsáveis pela instalação.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('logistica', this)">Gerente de Logística — Thiago Machado</button>
                    <div id="logistica" class="nivel oculto">
                        <div class="card-mini">
                            <p><h4>Thiago Machado: <a class="contato-rapido" href="${whatsappLink('34996439323', 'Olá Thiago, preciso de auxílio com checklist/fases pré despacho.')}" target="_blank">📞 (34) 9 9643-9323</a></h4></p>
                            <p>Responsável por checklist de envio e fases pré despacho.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('estoque', this)">Supervisor de Estoque — Fabiano Carvalho (BOI)</button>
                    <div id="estoque" class="nivel oculto">
                        <div class="card-mini">
                            <p><h4>Fabiano Carvalho: <a class="contato-rapido" href="${whatsappLink('34999067831', 'Olá Fabiano, preciso de auxílio urgente com um despacho/estoque.')}" target="_blank">📞 (34) 9 9906-7831</a></h4></p>
                            <p>Responsável pelo estoque e despacho via sedex.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('cs', this)">Customer Services — Mayara Resende (Supervisores abaixo)</button>
                    <div id="cs" class="nivel oculto">
                        <div class="card-time">
                            <h3>Supervisor SAC — Bruno Moura</h3>
                            <p>Colaboradores: Responsáveis por resolver RA (Reclame Aqui).</p>
                            <ul>
                                <li>Camilla Souza</li><li>Matheus Silva</li><li>Zarrara Alves</li>
                                <li>Waliane Mendes</li><li>Rayane Cristina</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisor Ongoing — Vinícius Leal</h3>
                            <p>Colaboradores: Responsáveis por resolverem problemas e acompanhar o sucesso do cliente pós instalação.</p>
                            <ul>
                                <li>Lucas Santos</li><li>Thiago Garcia</li><li>Suhyene Nina Alves</li>
                                <li>Rafael Gomes</li><li>José Vieira</li><li>Sabrina Mendonça</li>
                                <li>Mariane Brito</li><li>Wesley (Retenção)</li><li>Mychelle Rosa (Retenção)</li>
                                <li>Rayanne Duarte Brasil (Retenção)</li><li>Thayanne Tomé (Retenção)</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisor Suporte ao Cliente — Hebert Cardoso</h3>
                            <p>Colaboradores: Focais que auxiliam em problemas técnicos durante e pós instalação.</p>
                            <ul>
                                <li>Izabela Aparecida</li><li>Diogo Soares</li><li>Paulo Ferreira</li>          
                            </ul>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('operacao', this)">Operação — Mariane Carvalho (Supervisores abaixo)</button>
                    <div id="operacao" class="nivel oculto">
                        <div class="card-time">
                            <h3>Supervisora Instalação/CV — Débora</h3>
                            <p>Analistas:</p>
                            <ul>
                                <li>Natalia Akemi </li><li>Guilherme França</li><li>Tulio de Paula</li><li>Rubia </li>
                                <li>Marilia </li><li>Jheyme</li><li>Gabrielle</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisora Instalação/Estética,Fitness e food — Paula</h3>
                            <p>Analistas:</p>
                            <ul>
                                <li>João Victor</li><li>Gustavo Magoso</li><li>Hugo</li><li>Cecilia</li><li>Taís</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisor Documentação — Gabriel</h3>
                            <p>Analistas: Responsáveis por fazer a formalização da venda através das documentações, garantia de checklist e que o pagameto estejam liberados para a máquina ser enviada.</p>
                            <ul>
                                <li>Suzana</li><li>Sabrina</li><li>Ayna</li><li>Thiago</li>
                                <li>Gustavo franco</li><li>Pedro</li><li>João Teixeira</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // =================================
    // SEÇÃO: PRÉ DESPACHO 
    // =================================
    if (section === "pré_despacho") {
        conteudo.innerHTML = `
            <h2>🚚 Pré Despacho</h2>
            <p>Fases e Status do pedido antes da máquina ser entregue ao cliente.</p>

            <div class="hierarquia">

                <button class="card-btn" id="btn-fases-despacho" onclick="toggleNivel('fases_despacho', this, true)">
                    Fases e Checklist
                </button>

                <div id="fases_despacho" class="nivel oculto">
                    <button class="card-btn sub" onclick="toggleNivel('neuronio', this)">1. Aguardando Neurônio</button>
                    <div id="neuronio" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Aguardando Neurônio</h3>
                            <p><strong>Descrição:</strong> A máquina está aguardando a configuração inicial e o link com o sistema Blips.</p>
                            <p><strong>Ação:</strong> Não há intervenção manual. Processo de **preparação técnica**.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('vincular_ativo', this)">2. Aguardando Vincular Ativo</button>
                    <div id="vincular_ativo" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Aguardando Vincular Ativo</h3>
                            <p><strong>Descrição:</strong> O número de série da máquina (ativo) está sendo associado à conta do cliente no sistema.</p>
                            <p><strong>Ação:</strong> Confirmação do time de logística/estoque.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('checklist', this)">3. Checklist de Envio</button>
                    <div id="checklist" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Checklist de Envio</h3>
                            <p><strong>Descrição:</strong> Verificação final de todos os itens e documentos necessários antes de a máquina sair do estoque.</p>
                            <p><strong>Itens:</strong> Máquina correta, acessórios, contrato, pagamento liberado.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('remessa', this)">4. Remessa</button>
                    <div id="remessa" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Remessa</h3>
                            <p><strong>Descrição:</strong> O documento fiscal é gerado, e o pedido é transferido para a transportadora.</p>
                            <p><strong>Ação:</strong> Acompanhar o código de rastreio e prazo de entrega.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('despacho', this)">5. Despacho</button>
                    <div id="despacho" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Despacho</h3>
                            <p><strong>Descrição:</strong> Máquina foi liberada e está fisicamente em trânsito para o endereço do cliente.</p>
                            <p><strong>Ação:</strong> Monitoramento ativo do transporte.</p>
                        </div>
                    </div>

                </div>
            </div>
        `;
        return;
    }
    
    // =================================
    // SEÇÃO: MÁQUINA CHEGOU
    // =================================
    if (section === "maquina_chegou") {
        conteudo.innerHTML = `
            <h2>📦 Máquina Chegou</h2>
            <p>Selecione a abordagem desejada após o recebimento da máquina no local de instalação.</p>
            
            <div class="hierarquia" id="maquina-chegou-flow">
                
                <div class="card" id="q1-fluxo-principal">
                    <h3>Qual a sua próxima ação?</h3>
                    <div class="botoes-fluxo">
                        <button class="card-btn" onclick="nextFlow('q1', 'atender', this)">🧑‍💻 Como Atender?</button>
                        <button class="card-btn" onclick="nextFlow('q1', 'testes', this)">🛠️ Iniciando Testes</button>
                    </div>
                </div>

                <div id="flow-arrow-q1" class="flow-arrow oculto">
                    <p>➡️ Próxima Etapa</p>
                </div>

                <div id="flow-q1-atender" class="card-alerta-sucesso oculto" style="color: #f0f0f0;">
                    <h3>🧑‍💻 Conteúdo: Como Atender o Cliente</h3>
                    <div class="card card-mini">
                        <p>Aqui você adicionará informações sobre a **abordagem inicial ao cliente**, checklists de conferência de suprimentos (itens que vieram na caixa), confirmação de agendamento, etc.</p>
                        <p>Exemplo: Verificação da documentação e termo de instalação.</p>
                    </div>
                    <button class="card-btn sub" onclick="nextFlow('q1', 'reset', document.getElementById('q1-fluxo-principal').querySelector('[onclick*=\'atender\']'))">Voltar ao Fluxo Principal</button>
                </div>

                <div id="flow-q1-testes" class="card-alerta-sucesso oculto" style="color: #f0f0f0;">
                    <h3>🛠️ Seleção do Modelo de Máquina para Teste</h3>
                    
                    <p>Selecione a categoria e o modelo da máquina que será instalado para visualizar o checklist de testes.</p>
                    
                    <button class="card-btn category-btn" onclick="toggleMachineMenu('cv_machines', this)">
                        🖼️ COMUNICAÇÃO VISUAL
                    </button>
                    <div id="cv_machines" class="maquina-menu nivel oculto">
                        <button class="card-btn sub" onclick="loadContent('teste_i1600_i3200', this)">Plotter de Impressão i1600/i3200 Ecossolvente</button>
                        <button class="card-btn sub" onclick="loadContent('teste_xp600', this)">Plotter de Impressão XP600</button>
                        <button class="card-btn sub" onclick="loadContent('teste_servo', this)">Plotter de recorte SERVO</button>
                        <button class="card-btn sub" onclick="loadContent('teste_passo', this)">Plotter de recorte PASSO</button>
                        <button class="card-btn sub" onclick="loadContent('teste_cnc_10060', this)">CNC 10060</button>
                        <button class="card-btn sub" onclick="loadContent('teste_cnc_6040', this)">CNC 6040</button>
                        <button class="card-btn sub" onclick="loadContent('teste_cnc_4040', this)">CNC 4040</button>
                        <button class="card-btn sub" onclick="loadContent('teste_fiber_desktop', this)">Fiber Desktop</button>
                        <button class="card-btn sub" onclick="loadContent('teste_fiber_50w', this)">Fiber 50W</button>
                        <button class="card-btn sub" onclick="loadContent('teste_fiber_30w', this)">Fiber 30W</button>
                        <button class="card-btn sub" onclick="loadContent('teste_fiber_5w_uv', this)">Fiber 5w (UV)</button>
                        <button class="card-btn sub" onclick="loadContent('teste_flatbed', this)">FLATBED</button>
                        <button class="card-btn sub" onclick="loadContent('teste_dtf_uv', this)">DTF UV</button>
                    </div>

                    <button class="card-btn category-btn" onclick="toggleMachineMenu('cc_machines', this)">
                        🏗️ CONSTRUÇÃO CIVIL
                    </button>
                    <div id="cc_machines" class="maquina-menu nivel oculto">
                        <button class="card-btn sub" onclick="loadContent('teste_miniescavadeira', this)">MiniEscavadeira Vuze</button>
                    </div>

                    <button class="card-btn category-btn" onclick="toggleMachineMenu('cf_machines', this)">
                        🧵 CONFECÇÃO
                    </button>
                    <div id="cf_machines" class="maquina-menu nivel oculto">
                        <button class="card-btn sub" onclick="loadContent('teste_sublimatica', this)">Plotter de impressão Sublimática</button>
                        <button class="card-btn sub" onclick="loadContent('teste_dtf_textil', this)">DTF Têxtil</button>
                    </div>
                </div>
            </div>
        `;
        return;
    }
    
    // =================================
    // OUTRAS PÁGINAS (FIM)
    // =================================
    const pages = {
        conclusao: `
            <h2>🏆 Conclusão</h2>
            <div class="card"><p>Informações e checklist de encerramento da instalação.</p></div>
        `,
        // ... (links_uteis, dicas, e todos os passo_ID mantidos)
        links_uteis: `
            <h2>🔗 Links Úteis</h2>
            <p>Acesso rápido aos sistemas e documentos de apoio essenciais.</p>

            <div class="card">
                <h3>Recursos Humanos (RH)</h3>
                <ul>
                    <li>
                        <a href="https://app.tangerino.com.br/" class="contato-rapido link-principal" target="_blank">
                            Solides (Ver e Bater Folha de Ponto)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_tangerino', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                    <li>
                        <a href="https://sqabrasil.app.questorpublico.com.br/Authorize/LogOn?ReturnUrl=%2fcliente%2fpainel" class="contato-rapido link-principal" target="_blank">
                            Sistema Questor (Ver Holerite)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_questor', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                </ul>
            </div>

            <div class="card">
                <h3>Sistemas de Comunicação e CRM</h3>
                <ul>
                    <li>
                        <a href="https://app.blips.com.br" class="contato-rapido link-principal" target="_blank">
                            Plataforma BLIPS (Acessar informação do cliente)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_blips', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                    <li>
                        <a href="https://desk.hyperflow.global/auth" class="contato-rapido link-principal" target="_blank">
                            Hyper Flow (Falar com o cliente)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_hyperflow', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                    <li>
                        <a href="https://blips.bitrix24.com.br/vibe/" class="contato-rapido link-principal" target="_blank">
                            Bitrix (Acompanhar cards e tarefas)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_bitrix', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                </ul>
            </div>
            
            <div class="card">
                <h3>Treinamento e Conhecimento</h3>
                <ul>
                    <li>
                        <a href="https://cursos.blips.com.br/" class="contato-rapido link-principal" target="_blank">
                            Blips Educa (Treinamento sobre todas as máquinas)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_cursos', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                </ul>
            </div>

            <div class="card">
                <h3>Sistemas TomTicket (Chamados)</h3>
                <ul>
                    <li>
                        <a href="https://ideal.tomticket.com/helpdesk" class="contato-rapido link-principal" target="_blank">
                            TomTicket Helpdesk (Abrir novo chamado de suporte)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_tomticket_helpdesk', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                    <li>
                        <a href="https://console.tomticket.com/dashboard/" class="contato-rapido link-principal" target="_blank">
                            TomTicket Console (Acompanhar chamados abertos pelo suporte)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_tomticket_console', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                </ul>
            </div>

            <div class="card">
                <h3>Monitoramento, Inventário e Garantias</h3>
                <ul>
                    <li>
                        <a href="https://flow.blips.com.br" class="contato-rapido link-principal" target="_blank">
                            Flow (Acompanhar Garantias das Máquinas)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_flow', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                    <li>
                        <a href="https://lookerstudio.google.com/u/0/reporting/a1b5494b-8ed0-49a4-b378-75f7c71814ee/page/p_90j0v40s6c" class="contato-rapido link-principal" target="_blank">
                            Painel Neurônio (Verificar Créditos)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_neuronio', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                    <li>
                        <a href="https://docs.google.com/spreadsheets/d/1FJxNu7LyiPDvEbQZ7ofjQMVt7Muxn1cDs4KktKdmu7c/edit?pli=1&gid=1713699446#gid=1713699446" class="contato-rapido link-principal" target="_blank">
                            Máquinas em Manutenção (Planilha Google Sheets)
                        </a>
                        <button class="btn-passo-a-passo" onclick="loadContent('passo_manutencao', this)">
                            ❓ Ver Passo a Passo
                        </button>
                    </li>
                </ul>
                <div class="card-mini">
                    <h4>Contato Salvador</h4>
                    <p>
                        <a href="tel:+551231973176" class="contato-rapido">
                            📞 +55 12 3197-3176
                        </a>
                    </p>
                    <p>Verificar situação do ativo (bloqueios, créditos, pendências financeiras etc)</p>
                </div>
            </div>
        `,
        dicas: `
            <h2>💡 Dicas</h2>
            <div class="card"><p>Dicas gerais de instalação, segurança e atendimento ao cliente.</p></div>
        `,
        
        // =================================
        // CONTEÚDOS DE TESTE DE MÁQUINA (A SEREM PREENCHIDOS)
        // =================================
        
        // Exemplo de como ficará o conteúdo de teste de máquina
        teste_i1600_i3200: `
            <h2>🛠️ Checklist: Plotter i1600/i3200 Ecossolvente</h2>
            <div class="card">
                <h3>Teste 1: Nível de Tinta</h3>
                <p>Verificar se todos os dampers estão cheios e se o sistema de bulk ink está pressurizado.</p>
                
            </div>
            <div class="card">
                <h3>Teste 2: Alinhamento de Cabeças</h3>
                <p>Imprimir o teste de nozzle para checar a qualidade e o alinhamento das cabeças de impressão.</p>
                
            </div>
            <button class="card-btn active" onclick="loadContent('maquina_chegou', this)">
                ⬅️ Voltar à Seleção de Máquinas
            </button>
        `,
        // Adicionar placeholders para os demais modelos
        teste_xp600: `
            <h2>🛠️ Checklist: Plotter XP600</h2>
            <div class="card"><p>Conteúdo de teste para a Plotter XP600 a ser adicionado.</p></div>
            <button class="card-btn active" onclick="loadContent('maquina_chegou', this)">
                ⬅️ Voltar à Seleção de Máquinas
            </button>
        `,
        teste_servo: `
            <h2>🛠️ Checklist: Plotter de recorte SERVO</h2>
            <div class="card"><p>Conteúdo de teste para Plotter de recorte SERVO a ser adicionado.</p></div>
            <button class="card-btn active" onclick="loadContent('maquina_chegou', this)">
                ⬅️ Voltar à Seleção de Máquinas
            </button>
        `,
        // ... (Adicionar todos os outros 15 modelos aqui)
        
        // Manuais de Passo a Passo (mantidos)
        passo_tangerino: `
            <h2>📖 Passo a Passo: Bater Ponto (Tangerino)</h2>
            <div class="card">
                <h3>Passo 1: Acessar e Logar</h3>
                <p>Abra o app ou clique no link do Tangerino. Use seu **CPF** e **senha** cadastrados.</p>
                
            </div>
            <div class="card">
                <h3>Passo 2: Registrar o Ponto</h3>
                <p>Na tela principal, clique no botão central grande escrito **"BATER PONTO"**. O sistema usará a geolocalização para confirmar sua presença.</p>
                
            </div>
            <div class="card card-alerta-erro">
                <h4>⚠️ Atenção!</h4>
                <p>Certifique-se de estar **dentro do local de trabalho cadastrado** para que o ponto seja registrado com sucesso.</p>
            </div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_questor: `
            <h2>📖 Passo a Passo: Ver Holerite (Questor)</h2>
            <div class="card">
                <h3>Passo 1: Entrar no Questor</h3>
                <p>Acesse o link do Questor e utilize seu **CPF** e a **senha** fornecida pelo RH.</p>
                
            </div>
            <div class="card">
                <h3>Passo 2: Navegar até Holerites</h3>
                <p>Após logar, procure no menu lateral a opção **"Cliente > Painel"** e, em seguida, navegue até a seção de **Holerites** ou **Comprovantes de Pagamento** para baixar o arquivo.</p>
                
            </div>
             <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_blips: `
            <h2>📖 Passo a Passo: Plataforma BLIPS</h2>
            <div class="card"><p>Instruções para acessar e utilizar o BLIPS para informações do cliente. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_hyperflow: `
            <h2>📖 Passo a Passo: Hyper Flow (Falar com o cliente)</h2>
            <div class="card"><p>Instruções para iniciar conversas e gerenciar o fluxo de comunicação via Hyper Flow. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_bitrix: `
            <h2>📖 Passo a Passo: Bitrix (Cards e Tarefas)</h2>
            <div class="card"><p>Instruções para acompanhar cards, atualizar tarefas e gerenciar o pipeline no Bitrix. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_cursos: `
            <h2>📖 Passo a Passo: Plataforma de Cursos</h2>
            <div class="card"><p>Instruções para acessar e navegar pelos treinamentos das máquinas na plataforma de cursos. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_tomticket_helpdesk: `
            <h2>📖 Passo a Passo: Abrir Chamado (TomTicket Helpdesk)</h2>
            <div class="card"><p>Instruções detalhadas sobre como preencher o formulário e abrir um novo chamado de suporte no TomTicket. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_tomticket_console: `
            <h2>📖 Passo a Passo: Acompanhar Chamados (TomTicket Console)</h2>
            <div class="card"><p>Instruções sobre como logar no console e visualizar o status dos chamados já abertos. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_flow: `
            <h2>📖 Passo a Passo: Acompanhar Garantias (Flow)</h2>
            <div class="card"><p>Instruções sobre como pesquisar e verificar o status da garantia das máquinas na plataforma Flow. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_neuronio: `
            <h2>📖 Passo a Passo: Painel Neurônio</h2>
            <div class="card"><p>Instruções sobre como usar o Painel Neurônio para verificar os créditos e o status de faturamento das máquinas. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
        passo_manutencao: `
            <h2>📖 Passo a Passo: Planilha de Manutenção</h2>
            <div class="card"><p>Instruções sobre como encontrar e atualizar informações de máquinas em manutenção na planilha Google Sheets. (Conteúdo a ser adicionado)</p></div>
            <button class="card-btn active" onclick="loadContent('links_uteis', this)">
                ⬅️ Voltar aos Links Úteis
            </button>
        `,
    };

    // Caso o modelo clicado ainda não tenha conteúdo, mostrar um placeholder
    if (section.startsWith('teste_') && !pages[section]) {
        conteudo.innerHTML = `
            <h2>🛠️ Checklist: Conteúdo em Construção</h2>
<div class="card card-alerta-erro">
	                <h3 style="color: #FF5252;">🚧 Conteúdo Não Disponível</h3>
	                <p style="color: #f0f0f0;">O checklist para o modelo <strong>${section.replace('teste_', '').toUpperCase().replace(/_/g, ' ')}</strong> ainda está sendo preparado.</p>
	                <p style="color: #f0f0f0;">Por favor, utilize os manuais disponíveis ou entre em contato com o suporte.</p>
	            </div>
            <button class="card-btn active" onclick="loadContent('maquina_chegou', this)">
                ⬅️ Voltar à Seleção de Máquinas
            </button>
        `;
        return;
    }


    conteudo.innerHTML = pages[section] || "<p>Erro ao carregar conteúdo.</p>";
}


// ===================================
// Lógica para abrir/fechar os níveis da hierarquia - MANTIDA
// ===================================
function toggleNivel(id, buttonElement = null, isDirector = false) {
    const el = document.getElementById(id);
    
    if (!el) return;
    
    if (buttonElement && !isDirector) {
        
        const parentNivel = buttonElement.closest('.nivel');
        
        if (parentNivel) {
            parentNivel.querySelectorAll('.nivel').forEach(nivel => {
                if (nivel.id !== id && !nivel.classList.contains('oculto')) {
                    nivel.classList.add('oculto');
                }
            });
            
            parentNivel.querySelectorAll('.card-btn.sub').forEach(btn => {
                if (btn !== buttonElement && btn.classList.contains('active')) {
                    btn.classList.remove('active');
                }
            });
        }
    }
    
    el.classList.toggle('oculto');
    
    if (buttonElement && buttonElement.classList.contains('card-btn')) {
        buttonElement.classList.toggle('active', !el.classList.contains('oculto'));
    }
}