// =====================================================
// service-worker.js - IFA na Mesa
// =====================================================

// Versão do cache
const CACHE_NAME = "ifa-na-mesa-v2";

// Arquivos essenciais do aplicativo
const ARQUIVOS_INICIAIS = [
    "./",
    "./index.html",
    "./receita.html",
    "./sobre.html",
    "./style.css",
    "./script.js",
    "./app.js",
    "./manifest.webmanifest",

    // Ícones
    "./icons/192px.webp",
    "./icons/512px.webp",
    "./icons/apple-touch-icon.png"
];

// =====================================================
// INSTALAÇÃO
// =====================================================

self.addEventListener("install", (evento) => {

    evento.waitUntil((async () => {

        const cache = await caches.open(CACHE_NAME);

        await cache.addAll(ARQUIVOS_INICIAIS);

        await self.skipWaiting();

    })());

});

// =====================================================
// ATIVAÇÃO
// =====================================================

self.addEventListener("activate", (evento) => {

    evento.waitUntil((async () => {

        const nomesCaches = await caches.keys();

        await Promise.all(

            nomesCaches
                .filter((nome) =>
                    nome.startsWith("ifa-na-mesa-") &&
                    nome !== CACHE_NAME
                )
                .map((nome) => caches.delete(nome))

        );

        await self.clients.claim();

    })());

});

// =====================================================
// PÁGINAS E ARQUIVOS
// =====================================================

async function buscarNaRedeOuCache(request) {

    const cache = await caches.open(CACHE_NAME);

    try {

        const resposta = await fetch(request);

        if (resposta && resposta.ok) {

            await cache.put(request, resposta.clone());

        }

        return resposta;

    } catch (erro) {

        // Procura o arquivo salvo, ignorando parâmetros da URL.
        const arquivoSalvo = await cache.match(
            request,
            { ignoreSearch: true }
        );

        if (arquivoSalvo) {
            return arquivoSalvo;
        }

        // Última alternativa para navegação offline.
        if (request.mode === "navigate") {

            const paginaInicial = await cache.match("./index.html");

            if (paginaInicial) {
                return paginaInicial;
            }

        }

        return new Response(
            "Conteúdo indisponível sem conexão. Conecte-se à internet e tente novamente.",
            {
                status: 503,
                headers: {
                    "Content-Type": "text/plain; charset=utf-8"
                }
            }
        );

    }

}

// =====================================================
// IMAGENS
// =====================================================

async function buscarImagem(request) {

    const cache = await caches.open(CACHE_NAME);

    const imagemSalva = await cache.match(request);

    if (imagemSalva) {
        return imagemSalva;
    }

    try {

        const resposta = await fetch(request);

        if (resposta && resposta.ok) {

            await cache.put(request, resposta.clone());

        }

        return resposta;

    } catch (erro) {

        return new Response("", {
            status: 504,
            statusText: "Imagem ainda não disponível offline"
        });

    }

}

// =====================================================
// INTERCEPTAÇÃO DAS REQUISIÇÕES
// =====================================================

self.addEventListener("fetch", (evento) => {

    const request = evento.request;

    const url = new URL(request.url);

    // Ignora requisições externas e métodos diferentes de GET.
    if (
        request.method !== "GET" ||
        url.origin !== self.location.origin
    ) {
        return;
    }

    // Imagens
    if (request.destination === "image") {

        evento.respondWith(buscarImagem(request));

        return;

    }

    // Demais arquivos e páginas
    evento.respondWith(buscarNaRedeOuCache(request));

});