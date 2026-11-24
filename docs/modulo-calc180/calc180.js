// ===== CALCULADORA RAPIDA 180 DIAS =====
// Copiado do VTO v4.5. Conta os dias entre a data escolhida e hoje,
// contra o limite de 180 dias. Semaforo:
// >60 restantes = verde, 31-60 = laranja, <=30 = vermelho, estourou = vermelho cheio.
//
// PONTO DE ENCAIXE (opcional): o app que receber o modulo pode definir
//   window.calc180DataSugerida = function() { return { data: Date, origem: 'texto' } ou null; };
// Se existir, a folha abre ja preenchida com essa data. A data digitada sempre vence.
// (No VTO isso vinha de getMatriculaAtiva() + getDiaZero().)
function calc180ParaIso(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function abrirCalc180() {
    const overlay = document.getElementById('calc180Overlay');
    const folha = document.getElementById('calc180Folha');
    overlay.style.display = 'block';
    requestAnimationFrame(function() { overlay.classList.add('aberto'); folha.classList.add('aberta'); });
    // Preenche com a data sugerida pelo app, se houver. A data manual sempre vence.
    const sug = typeof window.calc180DataSugerida === 'function' ? window.calc180DataSugerida() : null;
    const nota = document.getElementById('calc180Nota');
    const campo = document.getElementById('calc180Data');
    if (sug && sug.data instanceof Date && !isNaN(sug.data)) {
        campo.value = calc180ParaIso(sug.data);
        nota.textContent = 'Preenchido com ' + (sug.origem || 'a data do registro') + ' — pode trocar a data à vontade.';
        nota.style.display = 'block';
    } else {
        nota.style.display = 'none';
    }
    // Nao deixa escolher data futura no calendario
    campo.max = calc180ParaIso(new Date());
    calc180Atualizar();
    setTimeout(function() { campo.focus(); }, 430);
}
function fecharCalc180() {
    const overlay = document.getElementById('calc180Overlay');
    const folha = document.getElementById('calc180Folha');
    overlay.classList.remove('aberto');
    folha.classList.remove('aberta');
    setTimeout(function() { overlay.style.display = 'none'; }, 220);
    document.getElementById('calc180Fab').focus();
}
function calc180AnimarNumero(el, para) {
    // Odometro: o numero sobe/desce em 380ms com freio suave (easeOutCubic)
    const de = parseInt(el.textContent, 10) || 0;
    if (el._anim) { cancelAnimationFrame(el._anim); el._anim = null; }
    const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (de === para || reduz) { el.textContent = para; return; }
    const t0 = { v: null };
    const dur = 380;
    function passo(ts) {
        if (!t0.v) t0.v = ts;
        const p = Math.min((ts - t0.v) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(de + (para - de) * ease);
        if (p < 1) el._anim = requestAnimationFrame(passo); else el._anim = null;
    }
    el._anim = requestAnimationFrame(passo);
}
function calc180Atualizar() {
    const iso = document.getElementById('calc180Data').value; // input date ja entrega AAAA-MM-DD
    const painel = document.getElementById('calc180Painel');
    const vazio = document.getElementById('calc180Vazio');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
        painel.style.display = 'none';
        vazio.textContent = 'Escolha a data para ver a contagem.';
        vazio.style.display = 'block';
        return;
    }
    const inicio = new Date(iso + 'T12:00:00');
    const passados = Math.round((new Date() - inicio) / (1000 * 60 * 60 * 24));
    if (passados < 0) {
        painel.style.display = 'none';
        vazio.textContent = 'Essa data é no futuro — escolha hoje ou uma data passada.';
        vazio.style.display = 'block';
        return;
    }
    const restantes = Math.max(0, 180 - passados);
    let faixa, msg;
    if (passados >= 180) {
        faixa = 'estourado';
        const excedido = passados - 180;
        msg = excedido === 0 ? '⚠ Prazo de 180 dias expira HOJE' : '⚠ Prazo de 180 dias expirado há ' + excedido + (excedido === 1 ? ' dia' : ' dias');
    } else if (restantes > 60) {
        faixa = 'ok';
        msg = 'Dentro do prazo — faltam ' + restantes + ' dias para fechar os 180';
    } else if (restantes > 30) {
        faixa = 'alerta';
        msg = 'Atenção — restam só ' + restantes + ' dias';
    } else {
        faixa = 'critico';
        msg = 'Crítico — ' + (restantes === 1 ? 'último dia' : 'últimos ' + restantes + ' dias') + ' de prazo';
    }
    painel.className = 'calc180-painel ' + faixa;
    painel.style.display = 'block';
    vazio.style.display = 'none';
    calc180AnimarNumero(document.getElementById('calc180Corridos'), passados);
    calc180AnimarNumero(document.getElementById('calc180Restantes'), restantes);
    document.getElementById('calc180Barra').style.width = Math.min(passados / 180 * 100, 100) + '%';
    const msgEl = document.getElementById('calc180Msg');
    if (msgEl.textContent !== msg) {
        msgEl.textContent = msg;
        msgEl.classList.remove('pop'); void msgEl.offsetWidth; msgEl.classList.add('pop');
    }
}
// Esc fecha a folha (listener proprio)
document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    const folha = document.getElementById('calc180Folha');
    if (folha && folha.classList.contains('aberta')) { e.preventDefault(); fecharCalc180(); }
});
// Digitou na mao: a nota "preenchido com..." sai (a data manual vence)
function calc180Digitou() {
    document.getElementById('calc180Nota').style.display = 'none';
    calc180Atualizar();
}
// Anel de descoberta: o botao pulsa 2x. No VTO disparava na 1a abertura
// das abas Fluxo/Matriculas; aqui dispara 1x quando a pagina carrega.
// Chame calc180Pulsar() de novo quando quiser chamar atencao.
function calc180Pulsar() {
    const fab = document.getElementById('calc180Fab');
    if (!fab) return;
    setTimeout(function() {
        fab.classList.add('pulsar');
        setTimeout(function() { fab.classList.remove('pulsar'); }, 2200);
    }, 800);
}
calc180Pulsar();
