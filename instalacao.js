
/* =========================================
   SISTEMA DE INSTALAÇÃO DO IFA NA MESA
========================================= */

// Guarda o evento de instalação enviado pelo navegador.
let eventoInstalacao = null;

// Localiza os elementos do aviso no HTML.
const aviso = document.getElementById("avisoInstalacao");
const botaoInstalar = document.getElementById("btnInstalar");
const botaoAgoraNao = document.getElementById("btnAgoraNao");

// Verifica se o dispositivo é um celular ou tablet.
function dispositivoMovel() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}
// TESTE: permite mostrar o aviso novamente.
localStorage.removeItem("avisoInstalacaoDispensado");

let avisoDispensado = null;

// Identifica se o site já está instalado.
function aplicativoInstalado() {
    return window.matchMedia("(display-mode: standalone)").matches ||
           window.navigator.standalone === true;
}

// Mostra o aviso somente em dispositivos móveis.
function mostrarAviso() {

    // Não mostra no computador.
    if (!dispositivoMovel()) {
        aviso.style.display = "none";
        return;
    }

    // Não mostra se já foi dispensado ou instalado.
    if (!avisoDispensado && !aplicativoInstalado()) {
        aviso.style.display = "block";
    }
}
// O navegador informa quando a instalação automática está disponível.
window.addEventListener("beforeinstallprompt", (evento) => {
    evento.preventDefault();

    // Guarda o evento para usar quando clicar no botão.
    eventoInstalacao = evento;

    mostrarAviso();
});

// Verifica se o HTML já terminou de carregar.
if (document.readyState === "loading") {

    // Se ainda estiver carregando, espera o HTML ficar pronto.
    document.addEventListener("DOMContentLoaded", mostrarAviso);

} else {

    // Se já terminou, mostra o aviso imediatamente.
    mostrarAviso();

}

// Botão INSTALAR.
botaoInstalar.addEventListener("click", async () => {

    // Se o navegador permitir a instalação automática.
    if (eventoInstalacao) {

        eventoInstalacao.prompt();

        const resultado = await eventoInstalacao.userChoice;

        if (resultado.outcome === "accepted") {
            aviso.style.display = "none";
        }

        eventoInstalacao = null;
        return;
    }

    // Instruções para iPhone e iPad.
    const ehApple = /iphone|ipad|ipod/i.test(navigator.userAgent);

    if (ehApple) {
        alert(
            "Para instalar no iPhone:\n\n" +
            "1. Abra o site pelo Safari.\n" +
            "2. Toque em Compartilhar.\n" +
            "3. Escolha Adicionar à Tela de Início."
        );
    } else {
        // Instruções para navegadores sem instalação automática disponível.
        alert(
            "Para instalar o IFA na Mesa:\n\n" +
            "1. Abra o menu do navegador.\n" +
            "2. Procure por 'Instalar aplicativo' ou " +
            "'Adicionar à tela inicial'.\n" +
            "3. Siga as instruções."
        );
    }
});

// Botão AGORA NÃO.
botaoAgoraNao.addEventListener("click", () => {

    aviso.style.display = "none";

    // Guarda a escolha para não mostrar novamente.
    localStorage.setItem("avisoInstalacaoDispensado", "true");

    avisoDispensado = true;
});

// Detecta quando o aplicativo foi instalado.
window.addEventListener("appinstalled", () => {

    aviso.style.display = "none";

    localStorage.removeItem("avisoInstalacaoDispensado");

    avisoDispensado = null;
});
