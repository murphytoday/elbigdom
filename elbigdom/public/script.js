'use strict';

// ============ ESTADO GLOBAL ============
let isLogged = false;
let userProfile = 'cliente';
let userName = '';
let userEmail = '';
let userId = null;
let token = localStorage.getItem('token');
let currentAppointment = null;

// ============ CURSOR (mantido) ============
const API_BASE = '/api';
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');
document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top  = e.clientY + 'px';
    setTimeout(() => {
        follower.style.left = e.clientX + 'px';
        follower.style.top  = e.clientY + 'px';
    }, 80);
});
document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => follower.style.transform = 'translate(-50%,-50%) scale(1.8)');
    el.addEventListener('mouseleave', () => follower.style.transform = 'translate(-50%,-50%) scale(1)');
});

// ============ HEADER SCROLL ============
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
});

// ============ TOAST ============
function showToast(msg, isGold = false) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = 'toast' + (isGold ? ' toast-gold' : '');
    void toast.offsetWidth;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3200);
}

// ============ NAVEGAÇÃO SPA ============
function navigate(pageId) {
    document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(pageId);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('data-target') === pageId);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Carrega dados sob demanda
    if (pageId === 'agendamento') carregarBarbeariasSelect();
    if (pageId === 'admin' && isLogged && userProfile === 'admin') carregarDashboardAdmin();
    if (pageId === 'barbeiro' && isLogged && userProfile === 'barbeiro') carregarDashboardBarbeiro();
    if (pageId === 'perfil' && isLogged) carregarPerfil();
    if (pageId === 'servicos') carregarServicos();
    if (pageId === 'pagamento' && currentAppointment) preencherPagamento(currentAppointment);
}

// ============ MOBILE MENU ============
function toggleMobileMenu() {
    document.getElementById('nav-mobile').classList.toggle('open');
}
function closeMobileMenu() {
    document.getElementById('nav-mobile').classList.remove('open');
}

// ============ MODAL ============
function toggleModal(modalId) {
    const m = document.getElementById(modalId);
    m.classList.toggle('active');
    document.body.style.overflow = m.classList.contains('active') ? 'hidden' : '';
}
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
        if (e.target === overlay) {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// ============ FUNÇÕES DE API ============
async function apiFetch(url, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || 'Erro na requisição');
    }
    return data;
}

// ============ AUTENTICAÇÃO ============
async function fazerLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const senha = document.getElementById('login-senha').value.trim();
    const perfil = document.getElementById('login-perfil').value;

    try {
        const data = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha })
        }).then(res => {
            if (!res.ok) return res.json().then(err => { throw new Error(err.error); });
            return res.json();
        });

        token = data.token;
        localStorage.setItem('token', token);
        isLogged = true;
        userId = data.user.id;
        userProfile = data.user.perfil;
        userName = data.user.nome;
        userEmail = data.user.email;

        atualizarUserArea();
        atualizarMenu();
        toggleModal('login-modal');
        showToast('✦ Login efetuado como ' + perfil + '. Bem-vindo!', true);

        if (userProfile === 'admin') navigate('admin');
        else if (userProfile === 'barbeiro') navigate('barbeiro');
        else navigate('home');
    } catch (error) {
        showToast(error.message);
    }
}

async function fazerLogout() {
    token = null;
    localStorage.removeItem('token');
    isLogged = false;
    userProfile = 'cliente';
    userName = '';
    userEmail = '';
    userId = null;
    currentAppointment = null;
    atualizarUserArea();
    atualizarMenu();
    showToast('Você saiu da plataforma.');
    navigate('home');
}

// Atualiza área do usuário (igual ao original)
function atualizarUserArea() {
    const area = document.getElementById('user-area');
    if (isLogged) {
        const iniciais = userName.substring(0,2).toUpperCase();
        area.innerHTML = `
            <div class="dropdown">
                <button class="dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                    <span class="user-avatar">${iniciais}</span>
                    <span class="user-name">${userName}</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end" style="background:var(--surface);border:1px solid var(--border);">
                    ${userProfile === 'admin' ? `<li><button class="dropdown-item" onclick="navigate('admin');"><i class="bi bi-shield-lock"></i> Admin</button></li>` : ''}
                    ${userProfile === 'barbeiro' ? `<li><button class="dropdown-item" onclick="navigate('barbeiro');"><i class="bi bi-scissors"></i> Dashboard</button></li>` : ''}
                    ${userProfile === 'cliente' ? `<li><button class="dropdown-item" onclick="navigate('perfil');"><i class="bi bi-person"></i> Meu Perfil</button></li>` : ''}
                    ${userProfile === 'cliente' ? `<li><button class="dropdown-item" onclick="navigate('agendamento');"><i class="bi bi-calendar-plus"></i> Novo Agendamento</button></li>` : ''}
                    <li><hr class="dropdown-divider" style="border-color:var(--border);"></li>
                    <li><button class="dropdown-item" onclick="fazerLogout();"><i class="bi bi-box-arrow-right"></i> Sair</button></li>
                </ul>
            </div>
        `;
        const dropdownEl = area.querySelector('.dropdown-toggle');
        if (dropdownEl) new bootstrap.Dropdown(dropdownEl);
    } else {
        area.innerHTML = `<button class="btn-primary" onclick="toggleModal('login-modal')">Entrar</button>`;
    }
}

function atualizarMenu() {
    // Mantém apenas itens base (admin/barbeiro NÃO aparecem no menu principal)
    const baseTargets = ['home','sobre','servicos','agendamento','contato'];
    ['nav-desktop-list', 'mobile-nav-list'].forEach(listId => {
        const list = document.getElementById(listId);
        if (!list) return;
        list.querySelectorAll('li').forEach(li => {
            const btn = li.querySelector('.nav-link');
            if (btn) {
                const target = btn.getAttribute('data-target');
                if (!baseTargets.includes(target)) li.remove();
            }
        });
    });
}

// ============ PERFIL DO CLIENTE ============
async function carregarPerfil() {
    if (!isLogged) return;
    try {
        const perfil = await apiFetch('/auth/perfil');
        document.getElementById('perfil-nome').value = perfil.nome || '';
        document.getElementById('perfil-email').value = perfil.email || '';
        document.getElementById('perfil-telefone').value = perfil.telefone || '';
        if (perfil.foto) document.getElementById('profile-avatar-img').src = perfil.foto;

        // Carrega comentários do cliente (opcional)
        const comentarios = await apiFetch(`/comments/cliente/${userId}`).catch(() => []);
        renderComentarios(comentarios);

        // Carrega agendamentos
        const agendamentos = await apiFetch('/appointments');
        renderAgendamentos(agendamentos);
    } catch (error) {
        showToast('Erro ao carregar perfil.');
    }
}

async function salvarPerfil() {
    if (!isLogged) {
        showToast('Faça login como cliente para salvar o perfil.');
        return;
    }
    const nome = document.getElementById('perfil-nome').value.trim();
    const email = document.getElementById('perfil-email').value.trim();
    const telefone = document.getElementById('perfil-telefone').value.trim();
    try {
        await apiFetch('/auth/perfil', {
            method: 'PUT',
            body: JSON.stringify({ nome, email, telefone })
        });
        showToast('Perfil atualizado com sucesso!', true);
    } catch (error) {
        showToast('Erro ao salvar perfil: ' + error.message);
    }
}

async function alterarSenha() {
    // Implementar modal de alteração de senha (omitido por brevidade)
    showToast('Funcionalidade em desenvolvimento.');
}

// Upload de foto (já existente no DOMContentLoaded, manter)
document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('avatar-upload');
    if (input) {
        input.addEventListener('change', async function(e) {
            const file = e.target.files[0];
            if (file) {
                // Enviar para o servidor seria via FormData (aqui apenas simula)
                const reader = new FileReader();
                reader.onload = async function(ev) {
                    document.getElementById('profile-avatar-img').src = ev.target.result;
                    // Atualiza foto no backend
                    await apiFetch('/auth/perfil', {
                        method: 'PUT',
                        body: JSON.stringify({ foto: ev.target.result })
                    }).catch(() => {});
                    showToast('Foto carregada!', true);
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// ============ COMENTÁRIOS ============
function renderComentarios(comentarios) {
    const container = document.getElementById('lista-comentarios');
    if (!container) return;
    if (!comentarios || comentarios.length === 0) {
        container.innerHTML = '<p class="text-muted">Nenhum comentário ainda.</p>';
        return;
    }
    let html = '';
    comentarios.forEach(c => {
        html += `
            <div class="comment-item">
                <span class="comment-author">${c.autor?.nome || 'Anônimo'}</span>
                <span class="comment-date">${new Date(c.created_at).toLocaleDateString()}</span>
                <div class="comment-text">${c.texto}</div>
            </div>
        `;
    });
    container.innerHTML = html;
}

async function adicionarComentario(event) {
    event.preventDefault();
    if (!isLogged || userProfile !== 'cliente') {
        showToast('Faça login como cliente para comentar.');
        return;
    }
    const texto = document.getElementById('novo-comentario').value.trim();
    const barbershopId = document.getElementById('comment-barbershop-id')?.value; // precisa ser passado
    if (!texto || !barbershopId) return;

    try {
        const novo = await apiFetch('/comments', {
            method: 'POST',
            body: JSON.stringify({ barbershop_id: barbershopId, texto, nota: 5 })
        });
        document.getElementById('novo-comentario').value = '';
        showToast('Comentário adicionado!', true);
        carregarPerfil(); // recarrega
    } catch (error) {
        showToast('Erro ao comentar: ' + error.message);
    }
}

// ============ AGENDAMENTOS ============
function renderAgendamentos(agendamentos) {
    const container = document.getElementById('lista-agendamentos');
    if (!container) return;
    if (!agendamentos || agendamentos.length === 0) {
        container.innerHTML = '<p class="text-muted">Nenhum agendamento ainda.</p>';
        return;
    }
    let html = '<ul class="list-group list-group-flush" style="background:transparent;">';
    agendamentos.forEach(a => {
        html += `
            <li class="list-group-item" style="background:transparent;border-color:var(--border-2);color:var(--text);">
                ${a.data} - ${a.barbershop?.nome} - ${a.service?.nome} - <span class="text-${a.status === 'Confirmado' ? 'success' : 'warning'}">${a.status}</span>
            </li>
        `;
    });
    html += '</ul>';
    container.innerHTML = html;
}

async function carregarBarbeariasSelect() {
    try {
        const barbearias = await apiFetch('/barbershops');
        const select = document.getElementById('select-barbearia');
        if (!select) return;
        select.innerHTML = '<option value="">Selecione uma barbearia...</option>';
        barbearias.forEach(b => {
            const opt = document.createElement('option');
            opt.value = b.id;
            opt.textContent = b.nome;
            select.appendChild(opt);
        });
    } catch (error) {
        showToast('Erro ao carregar barbearias.');
    }
}

async function carregarServicosPorBarbearia() {
    const barbId = document.getElementById('select-barbearia').value;
    const selectServ = document.getElementById('select-servico');
    if (!selectServ) return;
    selectServ.innerHTML = '<option value="">Selecione um serviço...</option>';
    if (!barbId) return;
    try {
        const barbearia = await apiFetch(`/barbershops/${barbId}`);
        barbearia.services?.forEach(serv => {
            const opt = document.createElement('option');
            opt.value = serv.id;
            opt.textContent = serv.nome;
            selectServ.appendChild(opt);
        });
    } catch (error) {
        showToast('Erro ao carregar serviços.');
    }
}

async function realizarAgendamento(event) {
    event.preventDefault();
    if (!isLogged) {
        showToast('Por favor, faça login para agendar.');
        setTimeout(() => toggleModal('login-modal'), 600);
        return;
    }
    if (userProfile !== 'cliente') {
        showToast('Apenas clientes podem agendar.');
        return;
    }

    const barbershop_id = document.getElementById('select-barbearia').value;
    const service_id = document.getElementById('select-servico').value;
    const data = document.getElementById('input-data').value;
    const horario = document.getElementById('input-horario').value;

    if (!barbershop_id || !service_id || !data || !horario) {
        showToast('Preencha todos os campos.');
        return;
    }

    try {
        const app = await apiFetch('/appointments', {
            method: 'POST',
            body: JSON.stringify({ barbershop_id, service_id, data, horario })
        });

        currentAppointment = {
            id: app.id,
            barbearia: app.barbershop?.nome,
            servico: app.service?.nome,
            data: app.data,
            horario: app.horario,
            valor: app.valor,
            status: app.status
        };

        showToast('Agendamento confirmado! Redirecionando para pagamento...', true);
        setTimeout(() => {
            navigate('pagamento');
            preencherPagamento(currentAppointment);
        }, 1500);
    } catch (error) {
        showToast('Erro ao agendar: ' + error.message);
    }
}

function preencherAgendamento(nomeBarbearia) {
    // Quando clica no card, pré-seleciona a barbearia no select
    navigate('agendamento');
    setTimeout(async () => {
        await carregarBarbeariasSelect();
        const select = document.getElementById('select-barbearia');
        if (select) {
            for (let opt of select.options) {
                if (opt.text === nomeBarbearia) {
                    select.value = opt.value;
                    carregarServicosPorBarbearia();
                    break;
                }
            }
        }
    }, 200);
}

// ============ PAGAMENTO ============
function preencherPagamento(app) {
    if (!app) return;
    document.getElementById('pag-barbearia').textContent = app.barbearia || '-';
    document.getElementById('pag-servico').textContent = app.servico || '-';
    document.getElementById('pag-data').textContent = app.data || '-';
    document.getElementById('pag-horario').textContent = app.horario || '-';
    document.getElementById('pag-valor').textContent = app.valor ? `R$ ${app.valor}` : '-';
}

function selectPayment(el) {
    document.querySelectorAll('.payment-method-option').forEach(opt => opt.classList.remove('active'));
    el.classList.add('active');
    const tipo = el.querySelector('span')?.textContent.trim() || '';
    document.getElementById('cartao-fields').style.display = tipo === 'Cartão de Crédito' ? 'block' : 'none';
    document.getElementById('boleto-fields').style.display = tipo === 'Boleto Bancário' ? 'block' : 'none';
    document.getElementById('pix-fields').style.display = tipo === 'PIX' ? 'block' : 'none';
}

async function finalizarPagamento() {
    if (!currentAppointment) {
        showToast('Nenhum agendamento em andamento.');
        return;
    }
    try {
        const metodo = document.querySelector('.payment-method-option.active span')?.textContent.trim();
        await apiFetch(`/appointments/${currentAppointment.id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ pagamento_status: 'Pago', pagamento_metodo: metodo })
        });
        showToast('✅ Pagamento realizado com sucesso!', true);
        currentAppointment = null;
        setTimeout(() => navigate('home'), 2000);
    } catch (error) {
        showToast('Erro no pagamento: ' + error.message);
    }
}

// ============ CONTATO ============
async function enviarContato(event) {
    event.preventDefault();
    // Implementar endpoint de contato no backend (opcional)
    showToast('Mensagem enviada! Responderemos em breve.', true);
    event.target.reset();
}

// ============ DASHBOARDS ============
async function carregarDashboardAdmin() {
    try {
        const dash = await apiFetch('/admin/dashboard');
        // Preenche cards com dados reais (omito aqui por brevidade, você pode mapear)
        console.log('Dashboard admin:', dash);
    } catch (error) {
        showToast('Erro ao carregar dashboard.');
    }
}

async function carregarDashboardBarbeiro() {
    try {
        const agendamentos = await apiFetch('/appointments');
        const servicos = await apiFetch('/services');
        console.log('Dashboard barbeiro:', agendamentos, servicos);
        // Preencher cards
    } catch (error) {
        showToast('Erro ao carregar dashboard.');
    }
}

// ============ SERVIÇOS (PÁGINA PÚBLICA) ============
async function carregarServicos() {
    try {
        const servicos = await apiFetch('/services');
        const container = document.querySelector('.services-grid-detailed');
        if (!container) return;
        container.innerHTML = servicos.map(serv => `
            <div class="service-detail-card" data-category="${serv.categoria}">
                <div class="service-detail-image">
                    <img src="${serv.imagem || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80'}" alt="${serv.nome}">
                    <span class="service-detail-badge">${serv.categoria}</span>
                </div>
                <div class="service-detail-content">
                    <h3>${serv.nome} <span class="service-detail-tag">${serv.duracao_minutos} min</span></h3>
                    <p>${serv.descricao}</p>
                    <div class="service-detail-meta">
                        <span><i class="bi bi-clock"></i> ${serv.duracao_minutos} min</span>
                        <span><i class="bi bi-currency-dollar"></i> R$ ${serv.preco}</span>
                    </div>
                    <button class="btn-primary btn-saiba-mais" onclick="preencherAgendamentoComServico('${serv.nome}')">Agendar Agora →</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        showToast('Erro ao carregar serviços.');
    }
}

function preencherAgendamentoComServico(nomeServico) {
    navigate('agendamento');
    setTimeout(() => {
        const selectServ = document.getElementById('select-servico');
        if (selectServ) {
            for (let opt of selectServ.options) {
                if (opt.text === nomeServico) {
                    selectServ.value = opt.value;
                    break;
                }
            }
        }
        document.querySelector('.form-wrap')?.scrollIntoView({ behavior: 'smooth' });
        showToast(`Serviço "${nomeServico}" pré-selecionado!`, true);
    }, 300);
}

// ============ FUNÇÕES PARA OS BOTÕES DA ADMIN ============
function abrirModalBarbearia() {
    showToast('Funcionalidade de adicionar barbearia em desenvolvimento.', true);
}
function abrirModalServico() {
    showToast('Funcionalidade de adicionar serviço em desenvolvimento.', true);
}

// ============ INICIALIZAÇÃO ============
document.addEventListener('DOMContentLoaded', async () => {
    // Tentar restaurar sessão a partir do token
    if (token) {
        try {
            const perfil = await apiFetch('/auth/perfil');
            isLogged = true;
            userId = perfil.id;
            userProfile = perfil.perfil;
            userName = perfil.nome;
            userEmail = perfil.email;
            atualizarUserArea();
            atualizarMenu();
        } catch (error) {
            token = null;
            localStorage.removeItem('token');
            atualizarUserArea();
        }
    } else {
        atualizarUserArea();
    }
    atualizarMenu();

    // Observador da página de pagamento
    const pagObserver = new MutationObserver(() => {
        const pag = document.getElementById('pagamento');
        if (pag && pag.classList.contains('active') && currentAppointment) {
            preencherPagamento(currentAppointment);
        }
    });
    const pagElem = document.getElementById('pagamento');
    if (pagElem) pagObserver.observe(pagElem, { attributes: true, attributeFilter: ['class'] });
});

// ============ FILTRO DE SERVIÇOS (mantido) ============
function filterServices(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === category);
    });
    const cards = document.querySelectorAll('.service-detail-card');
    cards.forEach(card => {
        if (category === 'all') {
            card.classList.remove('hidden');
        } else {
            const cardCat = card.dataset.category;
            if (cardCat && cardCat.includes(category)) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        }
    });
}