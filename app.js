// =====================================================
// REGISTRO DO APLICATIVO PWA
// =====================================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registro = await navigator.serviceWorker.register(
                "./service-worker.js",
                {
                    scope: "./"
                }
            );

            console.log("PWA registrada com sucesso!");

            await navigator.serviceWorker.ready;

            console.log("Service Worker está ativo!");

        } catch (erro) {

            console.error("Erro ao registrar PWA:", erro);

        }

    });

}