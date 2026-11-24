# Módulo: Calculadora rápida dos 180 dias

Extraído do **VTO Segundo Cérebro v4.5** (`index.html`).
Pronto para colar em outro aplicativo.

---

## 1. O que é

Um botão redondo azul 📅 fica flutuando no canto da tela.

Ao clicar, sobe uma folha retangular de baixo para cima.

Você escolhe a data da 1ª vistoria.

Na hora, sem apertar nada, ela mostra:

- **dias corridos** desde a data;
- **dias que faltam** até os 180;
- uma **barra** que enche;
- uma **mensagem** com a situação.

---

## 2. As regras do semáforo

| Dias que faltam | Cor | Mensagem |
|---|---|---|
| mais de 60 | verde | Dentro do prazo — faltam N dias para fechar os 180 |
| 31 a 60 | laranja | Atenção — restam só N dias |
| 1 a 30 | vermelho claro | Crítico — últimos N dias de prazo |
| 0 ou estourou | vermelho cheio | ⚠ Prazo de 180 dias expira HOJE / expirado há N dias |
| data no futuro | — | Essa data é no futuro — escolha hoje ou uma data passada. |
| campo vazio | — | Escolha a data para ver a contagem. |

Conta **dias corridos** (não úteis).

A conta usa meio-dia (`T12:00:00`) para não errar 1 dia por fuso ou horário de verão.

---

## 3. Os efeitos (o que dá a sensação "satisfatória")

1. **Folha com mola** — sobe com um leve "passa e volta" (`cubic-bezier(.22,1.28,.32,1)`, 0,42 s).
2. **Fundo escurece** suavemente (0,2 s). Clicar no fundo fecha.
3. **Odômetro** — os números rolam do valor antigo até o novo em 0,38 s, freando no final.
4. **Barra elástica** — enche com um pequeno exagero no fim (0,5 s).
5. **Troca de cor** suave entre verde, laranja e vermelho (0,3 s).
6. **"Pop" da mensagem** — quando o texto muda, ele surge crescendo com mola (0,45 s).
7. **Anel de descoberta** — o botão pulsa 2 vezes ao abrir a página.
8. **Botão com mola** — cresce ao passar o mouse, encolhe ao clicar.
9. **Foco automático** no campo de data depois que a folha termina de subir.
10. **Esc** fecha. O foco volta para o botão.
11. **Acessibilidade** — quem pede "menos movimento" no sistema recebe tudo sem animação.

---

## 4. Como instalar (3 passos)

**Passo 1.** Cole o **CSS** (seção 7) dentro do `<style>` do app.

**Passo 2.** Cole o **HTML** (seção 8) no fim do `<body>`, fora de qualquer aba.
Ele é `position: fixed`, então não importa onde fica no meio do HTML.

**Passo 3.** Cole o **JavaScript** (seção 9) num `<script>` **depois** do HTML do passo 2.
O script procura os elementos pelo `id` na hora em que roda.

Pronto. Não precisa de biblioteca, CDN nem internet.

Para testar antes, abra o arquivo `calc180-demo.html` desta pasta no navegador.

---

## 5. Opcional: abrir já preenchida

No VTO, a folha abria com a data da matrícula ativa.

No app novo, defina esta função (antes ou depois do módulo):

```js
window.calc180DataSugerida = function () {
    // devolva null se nao houver data
    return {
        data: new Date('2026-06-01T12:00:00'),
        origem: 'a 1ª vistoria da matrícula 12345678'
    };
};
```

A nota cinza aparece embaixo do campo.

Se a pessoa digitar outra data, a nota some — **a data digitada sempre vence**.

---

## 6. Regras para quem for mexer

- **Prefixo `calc180`** em tudo (classes, ids, funções). Evita conflito com o app novo. Não renomeie.
- **Sem acento** em ids, classes e nomes de função (padrão do VTO).
- **Não salva nada.** Sem `localStorage`, sem servidor, sem `fetch`.
- **z-index:** botão 95, fundo 600, folha 601. Se o app novo tiver modal acima de 600, ajuste.
- **Posição do botão:** `right:20px; bottom:124px`. No VTO ele subia para não cobrir a timeline. Ajuste o `bottom` ao app novo.
- **Mostrar só em certas telas:** no VTO era `display:none` + `body:has(#aba-fluxo.active) .calc180-fab{display:flex}`. Use a mesma ideia com os ids do app novo.
- **Funções globais** (chamadas por `onclick` no HTML): `abrirCalc180`, `fecharCalc180`, `calc180Digitou`. Não transforme em módulo ES sem trocar os `onclick` por `addEventListener`.
- **Se o app exporta o próprio HTML** (como o ZIP do VTO), limpe a folha antes de salvar: fechar, esconder o painel, zerar números, barra e mensagem. O VTO faz isso em `prepararHtmlLimpo()`, passo "3b".

### Diferenças em relação ao original do VTO (só 4, todas de encaixe)

| No VTO | Aqui | Por quê |
|---|---|---|
| `getMatriculaAtiva()` + `getDiaZero()` | `window.calc180DataSugerida()` | O app novo não tem matrículas |
| Botão só nas abas Fluxo/Matrículas | Botão sempre visível | Não existem essas abas |
| Pulso na 1ª abertura dessas abas (`MutationObserver`) | Pulso ao carregar (`calc180Pulsar()`) | Idem |
| Campo estilizado pela classe global `.campo` | Classe própria `.calc180-campo` | Não depender do CSS do VTO |

Cálculo, textos, cores, tempos e curvas de animação: **idênticos**.

### Se o destino for Google Planilhas

Planilha não roda HTML solto na célula.

Use **Extensões → Apps Script**, crie um arquivo HTML com o `calc180-demo.html` inteiro e abra com:

```js
function abrirCalc180() {
  SpreadsheetApp.getUi().showModelessDialog(
    HtmlService.createHtmlOutputFromFile('calc180').setWidth(420).setHeight(520),
    'Prazo dos 180 dias');
}
```

Dentro do diálogo, o botão flutuante é dispensável: chame `abrirCalc180()` direto no fim do script.

---

## 7. CSS

```css
/* ===== CALCULADORA RAPIDA 180 DIAS (botao flutuante + folha) ===== */
/* Copiado do VTO v4.5. Unica mudanca: o botao fica visivel sempre
   (no VTO ele so aparecia nas abas Fluxo e Matriculas) e o campo de
   data ganhou estilo proprio (no VTO vinha da classe global .campo). */
.calc180-fab{display:flex;position:fixed;right:20px;bottom:124px;z-index:95;width:56px;height:56px;border-radius:50%;border:none;background:#007bff;color:white;font-size:1.5rem;cursor:pointer;box-shadow:0 4px 14px rgba(0,123,255,.4);transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .2s;align-items:center;justify-content:center;font-family:inherit;line-height:1}
.calc180-fab:hover{transform:scale(1.08);box-shadow:0 6px 20px rgba(0,123,255,.5)}
.calc180-fab:active{transform:scale(.9)}
.calc180-fab.pulsar::after{content:'';position:absolute;inset:-6px;border-radius:50%;border:3px solid rgba(0,123,255,.55);animation:calc180Anel 1s ease-out 2}
@keyframes calc180Anel{from{transform:scale(.85);opacity:1}to{transform:scale(1.5);opacity:0}}
.calc180-overlay{display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.35);z-index:600;opacity:0;transition:opacity .2s ease}
.calc180-overlay.aberto{opacity:1}
.calc180-folha{position:fixed;left:50%;bottom:0;transform:translate(-50%,110%);width:100%;max-width:380px;background:white;border-radius:20px 20px 0 0;box-shadow:0 -8px 40px rgba(0,0,0,.25);z-index:601;padding:12px 20px 26px;transition:transform .42s cubic-bezier(.22,1.28,.32,1);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;box-sizing:border-box}
.calc180-folha *{box-sizing:border-box}
.calc180-folha.aberta{transform:translate(-50%,0)}
.calc180-folha::before{content:'';display:block;width:40px;height:4px;border-radius:2px;background:#dee2e6;margin:0 auto 12px}
.calc180-topo{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.calc180-titulo{font-size:1rem;font-weight:700;color:#343a40}
.calc180-fechar{border:none;background:#f8f9fa;color:#6c757d;width:32px;height:32px;border-radius:50%;font-size:1rem;cursor:pointer;transition:all .2s;font-family:inherit;line-height:1}
.calc180-fechar:hover{background:#e9ecef;color:#343a40;transform:scale(1.1)}
.calc180-campo label{display:block;font-size:.9rem;font-weight:600;color:#495057;margin-bottom:6px}
.calc180-campo input{width:100%;padding:12px 14px;font-size:1rem;border:2px solid #dee2e6;border-radius:8px;outline:none;transition:border-color .2s;font-family:inherit}
.calc180-campo input:focus{border-color:#007bff}
.calc180-nota{font-size:.75rem;color:#6c757d;margin-top:6px;line-height:1.4}
.calc180-vazio{font-size:.85rem;color:#adb5bd;padding:18px 0;text-align:center}
.calc180-painel{margin-top:14px;border-radius:14px;padding:16px;text-align:center;border:2px solid #e9ecef;background:#f8f9fa;transition:background .3s,border-color .3s}
.calc180-painel.ok{background:#eafaf1;border-color:#28a745}
.calc180-painel.alerta{background:#fff3cd;border-color:#fd7e14}
.calc180-painel.critico{background:#f8d7da;border-color:#dc3545}
.calc180-painel.estourado{background:#dc3545;border-color:#b02a37}
.calc180-numeros{display:flex;justify-content:center;gap:32px;margin-bottom:10px}
.calc180-num{font-size:2rem;font-weight:800;line-height:1;display:block;transition:color .3s}
.calc180-rotulo{font-size:.62rem;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:#6c757d;display:block;margin-top:4px}
.calc180-painel.ok .calc180-num{color:#28a745}
.calc180-painel.alerta .calc180-num{color:#fd7e14}
.calc180-painel.critico .calc180-num{color:#dc3545}
.calc180-painel.estourado .calc180-num,.calc180-painel.estourado .calc180-rotulo{color:white}
.calc180-barra-trilho{height:8px;border-radius:4px;background:rgba(0,0,0,.08);overflow:hidden;margin:6px 0 10px}
.calc180-barra{height:100%;border-radius:4px;width:0;background:#28a745;transition:width .5s cubic-bezier(.22,1.2,.32,1),background .3s}
.calc180-painel.alerta .calc180-barra{background:#fd7e14}
.calc180-painel.critico .calc180-barra{background:#dc3545}
.calc180-painel.estourado .calc180-barra{background:white}
.calc180-msg{font-size:.88rem;font-weight:700;line-height:1.4}
.calc180-painel.ok .calc180-msg{color:#155724}
.calc180-painel.alerta .calc180-msg{color:#856404}
.calc180-painel.critico .calc180-msg{color:#721c24}
.calc180-painel.estourado .calc180-msg{color:white}
.calc180-msg.pop{animation:calc180Pop .45s cubic-bezier(.34,1.56,.64,1)}
@keyframes calc180Pop{0%{transform:scale(.7);opacity:0}100%{transform:scale(1);opacity:1}}
@media (prefers-reduced-motion: reduce){.calc180-folha,.calc180-overlay,.calc180-fab,.calc180-barra{transition:none}.calc180-fab.pulsar::after{animation:none;display:none}.calc180-msg.pop{animation:none}}
```

---

## 8. HTML

```html
<!-- CALCULADORA RAPIDA 180 DIAS (botao flutuante + folha) -->
<button type="button" class="calc180-fab" id="calc180Fab" onclick="abrirCalc180()" title="Calculadora rapida dos 180 dias" aria-label="Abrir calculadora dos 180 dias">&#128197;</button>
<div class="calc180-overlay" id="calc180Overlay" onclick="fecharCalc180()"></div>
<div class="calc180-folha" id="calc180Folha" role="dialog" aria-label="Calculadora dos 180 dias">
    <div class="calc180-topo">
        <span class="calc180-titulo">&#128197; Prazo dos 180 dias</span>
        <button type="button" class="calc180-fechar" onclick="fecharCalc180()" title="Fechar (Esc)">&#10005;</button>
    </div>
    <div class="calc180-campo">
        <label for="calc180Data">Data da 1&ordf; vistoria (inicio da contagem):</label>
        <input type="date" id="calc180Data" oninput="calc180Digitou()" onchange="calc180Digitou()">
        <div class="calc180-nota" id="calc180Nota" style="display:none"></div>
    </div>
    <div class="calc180-vazio" id="calc180Vazio">Escolha a data para ver a contagem.</div>
    <div class="calc180-painel" id="calc180Painel" style="display:none">
        <div class="calc180-numeros">
            <div><span class="calc180-num" id="calc180Corridos">0</span><span class="calc180-rotulo">dias corridos</span></div>
            <div><span class="calc180-num" id="calc180Restantes">0</span><span class="calc180-rotulo">dias at&eacute; os 180</span></div>
        </div>
        <div class="calc180-barra-trilho"><div class="calc180-barra" id="calc180Barra"></div></div>
        <div class="calc180-msg" id="calc180Msg"></div>
    </div>
</div>
```

---

## 9. JavaScript

```js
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
```

---

## 10. Checklist de teste no app novo

- [ ] Console (F12) sem erros.
- [ ] Botão 📅 aparece e pulsa 2x ao carregar.
- [ ] Clicar abre a folha com mola; o campo recebe foco.
- [ ] Data de 10 dias atrás → verde, 10 / 170.
- [ ] 140 dias atrás → laranja, 140 / 40.
- [ ] 170 dias atrás → vermelho claro, 170 / 10.
- [ ] 200 dias atrás → vermelho cheio, "expirado há 20 dias".
- [ ] Data futura → aviso cinza, painel some.
- [ ] Esc, clique no fundo e botão ✕ fecham.

Esses 9 itens foram conferidos no `calc180-demo.html` com navegador automatizado em 24/11/2026.
