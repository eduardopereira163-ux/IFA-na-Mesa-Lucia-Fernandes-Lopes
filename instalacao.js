
/* =========================================
   SISTEMA DE INSTALAÇÃO DO IFA NA MESA
========================================= */

// Guarda o evento de instalação enviado pelo navegador.
let eventoInstalacao = null;

// Seleciona os elementos do aviso.
const aviso = document.getElementById("avisoInstalacao");
const botaoInstalar = document.getElementById("btnInstalar");
const botaoAgoraNao = document.getElementById("btnAgoraNao");

// Verifica se o usuário já dispensou o aviso.
const avisoDispensado =
    localStorage.getItem("avisoInstalacaoDispensado");

// Verifica se o site já está instalado.
function aplicativoInstalado() {

    return window.matchMedia("(display-mode: standalone)").matches
        || window.navigator.standalone === true;

}

// Mostra o aviso de instalação.
function mostrarAviso() {

    if (
        !avisoDispensado &&
        !aplicativoInstalado()
    ) {

        aviso.style.display = "block";

    }

}

// O navegador informa quando a instalação está disponível.
window.addEventListener("beforeinstallprompt", (evento) => {

    // Impede que o navegador mostre o aviso padrão imediatamente.
    evento.preventDefault();

    // Guarda o evento para usar quando clicar em Instalar.
    eventoInstalacao = evento;

    // Mostra nosso aviso personalizado.
    mostrarAviso();

});

// Botão para instalar o aplicativo.
botaoInstalar.addEventListener("click", async () => {

    // Se o navegador não disponibilizou a instalação,
    // não existe janela de instalação para abrir.
    if (!eventoInstalacao) {

        alert(
            "A instalação ainda não está disponível neste navegador. " +
            "Verifique se o site está em HTTPS e se pode ser instalado."
        );

        return;

    }

    // Solicita a instalação ao navegador.
    eventoInstalacao.prompt();

    // Aguarda a escolha do usuário.
    const resultado = await eventoInstalacao.userChoice;

    // Se o usuário aceitou, fecha o aviso.
    if (resultado.outcome === "accepted") {

        aviso.style.display = "none";

    }

    // O evento só pode ser utilizado uma vez.
    eventoInstalacao = null;

});

// Botão para dispensar o aviso.
botaoAgoraNao.addEventListener("click", () => {

    // Esconde o aviso.
    aviso.style.display = "none";

    // Salva a escolha para não mostrar novamente.
    localStorage.setItem(
        "avisoInstalacaoDispensado",
        "true"
    );

});

// Detecta quando o aplicativo foi instalado.
window.addEventListener("appinstalled", () => {

    // Esconde o aviso.
    aviso.style.display = "none";

    // Remove o aviso salvo.
    localStorage.removeItem("avisoInstalacaoDispensado");

});

// Para navegadores que não oferecem o evento de instalação,
// como o Safari do iPhone, não mostra o botão de instalação
// automática. O usuário precisa usar Compartilhar > Adicionar à Tela de Início.
if (!aplicativoInstalado() && !avisoDispensado) {

    // No iPhone, mostra uma orientação específica.
    const ehIphone = /iphone|ipad|ipod/i.test(navigator.userAgent);

    if (ehIphone) {

        mostrarAviso();

        botaoInstalar.addEventListener("click", () => {

            alert(
                "No Safari, toque em Compartilhar e depois em " +
                "'Adicionar à Tela de Início'."
            );

        });

    }

}
