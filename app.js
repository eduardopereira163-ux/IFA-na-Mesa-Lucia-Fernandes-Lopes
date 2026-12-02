// =====================================================
// app.js - IFA na Mesa
// Registra o Service Worker para habilitar a PWA.
// =====================================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registro = await navigator.serviceWorker.register(
                "./service-worker.js",
                { scope: "./" }
            );

            console.log(
                "IFA na Mesa: Service Worker registrado com sucesso.",
                registro.scope
            );

        } catch (erro) {

            console.error(
                "Não foi possível registrar o Service Worker:",
                erro
            );

        }

    });

} else {

    console.warn(
        "Este navegador não oferece suporte a Service Workers."
    );

}