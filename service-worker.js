// =====================================================
// SERVICE WORKER - IFA NA MESA
// =====================================================

const CACHE_NAME = "ifa-na-mesa-v3";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./receita.html",
    "./sobre.html",
    "./style.css",
    "./script.js",
    "./app.js",
    "./manifest.webmanifest",

    // Ícones corretos em PNG
    "./icons/192px.png",
    "./icons/512px.png"
];
// =====================================================
// INSTALAÇÃO
// =====================================================

self.addEventListener("install", evento => {

    evento.waitUntil(

        (async () => {

            const cache = await caches.open(CACHE_NAME);

            // Salva os arquivos individualmente.
            // Um arquivo ausente não impede os demais de serem salvos.

            await Promise.allSettled(

                ARQUIVOS.map(async arquivo => {

                    const resposta = await fetch(arquivo);

                    if (!resposta.ok) {
                        throw new Error("Erro ao carregar: " + arquivo);
                    }

                    await cache.put(arquivo, resposta);

                })

            );

            await self.skipWaiting();

        })()

    );

});

// =====================================================
// ATIVAÇÃO
// =====================================================

self.addEventListener("activate", evento => {

    evento.waitUntil(

        (async () => {

            const cachesExistentes = await caches.keys();

            await Promise.all(

                cachesExistentes
                    .filter(nome =>
                        nome.startsWith("ifa-na-mesa-") &&
                        nome !== CACHE_NAME
                    )
                    .map(nome => caches.delete(nome))

            );

            await self.clients.claim();

        })()

    );

});

// =====================================================
// BUSCAR PÁGINAS E ARQUIVOS
// =====================================================

async function buscarArquivo(request) {

    const cache = await caches.open(CACHE_NAME);

    try {

        const resposta = await fetch(request);

        if (resposta.ok) {

            await cache.put(request, resposta.clone());

        }

        return resposta;

    } catch (erro) {

        const salvo = await cache.match(
            request,
            { ignoreSearch: true }
        );

        if (salvo) {
            return salvo;
        }

        if (request.mode === "navigate") {

            const inicio = await cache.match("./index.html");

            if (inicio) {
                return inicio;
            }

        }

        return new Response("Você está sem internet.", {
            status: 503,
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            }
        });

    }

}

// =====================================================
// BUSCAR IMAGENS
// =====================================================

async function buscarImagem(request) {

    const cache = await caches.open(CACHE_NAME);

    const imagem = await cache.match(request);

    if (imagem) {
        return imagem;
    }

    try {

        const resposta = await fetch(request);

        if (resposta.ok) {

            await cache.put(request, resposta.clone());

        }

        return resposta;

    } catch (erro) {

        return new Response("", {
            status: 504
        });

    }

}

// =====================================================
// INTERCEPTAR REQUISIÇÕES
// =====================================================

self.addEventListener("fetch", evento => {

    const request = evento.request;

    const url = new URL(request.url);

    if (
        request.method !== "GET" ||
        url.origin !== self.location.origin
    ) {
        return;
    }

    if (request.destination === "image") {

        evento.respondWith(buscarImagem(request));

        return;

    }

    evento.respondWith(buscarArquivo(request));

});