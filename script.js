import { database } from "./firebase.js";
import {
    ref,
    push,
    set,
    get
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// =====================================
// CONFIGURAÇÃO
// =====================================

const LIMITE_VAGAS = 200;

// =====================================
// ELEMENTOS
// =====================================

const campoCPF = document.getElementById("cpf");
const campoTelefone = document.getElementById("telefone");
const form = document.getElementById("formInscricao");

// =====================================
// MÁSCARA CPF
// =====================================

if (campoCPF) {
    campoCPF.addEventListener("input", () => {
        let valor = campoCPF.value.replace(/\D/g, "");

        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

        campoCPF.value = valor;
    });
}

// =====================================
// MÁSCARA TELEFONE
// =====================================

if (campoTelefone) {
    campoTelefone.addEventListener("input", () => {
        let valor = campoTelefone.value.replace(/\D/g, "");

        valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");
        valor = valor.replace(/(\d{5})(\d)/, "$1-$2");

        campoTelefone.value = valor;
    });
}

// =====================================
// VALIDAR CPF
// =====================================

function validarCPF(cpf) {

    cpf = cpf.replace(/\D/g, "");

    if (cpf.length !== 11) return false;

    if (/^(\d)\1+$/.test(cpf)) return false;

    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += Number(cpf.charAt(i)) * (10 - i);
    }

    let resto = (soma * 10) % 11;

    if (resto === 10 || resto === 11) resto = 0;

    if (resto !== Number(cpf.charAt(9))) return false;

    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += Number(cpf.charAt(i)) * (11 - i);
    }

    let resto2 = (soma * 10) % 11;

    if (resto2 === 10 || resto2 === 11) resto2 = 0;

    return resto2 === Number(cpf.charAt(10));
}

// =====================================
// MODAL DE SUCESSO
// =====================================

function exibirModalSucesso() {

    const backdrop = document.createElement("div");

    backdrop.style.cssText = `
        position:fixed;
        top:0;
        left:0;
        width:100vw;
        height:100vh;
        background:rgba(0,0,0,.85);
        backdrop-filter:blur(8px);
        display:flex;
        align-items:center;
        justify-content:center;
        z-index:99999;
    `;

    const caixa = document.createElement("div");

    caixa.style.cssText = `
        background:#fff;
        padding:40px 30px;
        border-radius:22px;
        max-width:420px;
        width:90%;
        text-align:center;
        box-shadow:0 20px 50px rgba(0,0,0,.4);
        font-family:Poppins,sans-serif;
    `;

    caixa.innerHTML = `
        <div style="color:#27ae60;font-weight:700;letter-spacing:2px;font-size:.85rem;margin-bottom:18px;">
            TUDO PRONTO!
        </div>

        <h2 style="margin:0;color:#111;">Inscrição Confirmada!</h2>

        <p style="margin:20px 0 30px;line-height:1.6;color:#555;">
            Sua inscrição na
            <strong>1ª Corrida de Verão de Icoaraci</strong>
            foi realizada com sucesso.<br><br>

            Esperamos você no dia
            <strong>02 de Agosto de 2026</strong>,
            às <strong>6h</strong>,
            na Travessa do Cruzeiro.
        </p>

        <button id="fecharModal" style="
            width:100%;
            padding:14px;
            border:none;
            border-radius:12px;
            background:#111;
            color:#fff;
            font-weight:600;
            cursor:pointer;">
            OK, Entendido
        </button>
    `;

    backdrop.appendChild(caixa);
    document.body.appendChild(backdrop);

    document.getElementById("fecharModal").onclick = () => {
        window.location.reload();
    };
}

// =====================================
// MODAL ESGOTADO
// =====================================

function exibirModalEsgotado() {

    const backdrop = document.createElement("div");

    backdrop.style.cssText = `
        position:fixed;
        top:0;
        left:0;
        width:100vw;
        height:100vh;
        background:rgba(0,0,0,.85);
        backdrop-filter:blur(8px);
        display:flex;
        align-items:center;
        justify-content:center;
        z-index:99999;
    `;

    const caixa = document.createElement("div");

    caixa.style.cssText = `
        background:#fff;
        padding:40px 30px;
        border-radius:22px;
        max-width:420px;
        width:90%;
        text-align:center;
        box-shadow:0 20px 50px rgba(0,0,0,.4);
        font-family:Poppins,sans-serif;
    `;

    caixa.innerHTML = `
        <div style="color:#e74c3c;font-weight:700;letter-spacing:2px;font-size:.85rem;margin-bottom:18px;">
            INSCRIÇÕES ENCERRADAS
        </div>

        <h2 style="margin:0;color:#111;">Vagas Esgotadas</h2>

        <p style="margin:20px 0 30px;line-height:1.6;color:#555;">
            As <strong>200 vagas</strong> da
            <strong>1ª Corrida de Verão de Icoaraci</strong>
            já foram preenchidas.<br><br>

            Agradecemos o seu interesse e esperamos você na próxima edição.
        </p>

        <button id="fecharEsgotado" style="
            width:100%;
            padding:14px;
            border:none;
            border-radius:12px;
            background:#111;
            color:#fff;
            font-weight:600;
            cursor:pointer;">
            Entendido
        </button>
    `;

    backdrop.appendChild(caixa);
    document.body.appendChild(backdrop);

    document.getElementById("fecharEsgotado").onclick = () => {
        backdrop.remove();
    };
}

// =====================================
// ENVIO
// =====================================

if (form) {

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const cpf = campoCPF.value.trim();
        const rg = document.getElementById("rg").value.trim();
        const email = document.getElementById("email").value.trim();
        const telefone = campoTelefone.value.trim();
        const idade = parseInt(document.getElementById("idade").value);
        const sexo = document.getElementById("sexo").value;
        const aceite = document.getElementById("aceite").checked;

        // Validações
        if (!nome) return alert("Informe seu nome.");

        if (!validarCPF(cpf)) return alert("CPF inválido.");

        if (!rg) return alert("Informe o RG.");

        if (!email.includes("@")) return alert("Informe um e-mail válido.");

        if (telefone.length < 14) return alert("Informe um WhatsApp válido.");

        if (isNaN(idade) || idade < 13) {
            return alert("A idade mínima para participar é de 13 anos.");
        }

        if (!sexo) return alert("Selecione o sexo.");

        if (!aceite) {
            return alert("Você precisa aceitar o Termo de Responsabilidade.");
        }

        const atleta = {
            nome,
            cpf,
            rg,
            email,
            telefone,
            idade,
            sexo,
            dataInscricao: new Date().toLocaleString("pt-BR")
        };

        try {

    // Verifica quantas inscrições já existem
    const inscricoesRef = ref(database, "inscricoes");
    const snapshot = await get(inscricoesRef);

    let totalInscritos = 0;

    if (snapshot.exists()) {
        totalInscritos = Object.keys(snapshot.val()).length;
    }

    // Bloqueia quando atingir 200
    if (totalInscritos >= LIMITE_VAGAS) {
        exibirModalEsgotado();
        return;
    }

    // Salva a inscrição
    const novaInscricao = push(inscricoesRef);

    atleta.idInscricao = novaInscricao.key;

    await set(novaInscricao, atleta);

    form.reset();

    exibirModalSucesso();

} catch (erro) {

    console.error(erro);

    alert("Erro ao salvar a inscrição. Tente novamente.");

}

    });

}