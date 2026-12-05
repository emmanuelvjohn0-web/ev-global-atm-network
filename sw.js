
/* ============================================================
   EV GLOBAL ATM NETWORK
   PREMIUM PROGRESSIVE WEB APP SERVICE WORKER
   ------------------------------------------------------------
   Version: 1.0.0
   Headquarters: Wau Town, South Sudan
   Purpose:
   - Offline website support
   - Smart asset caching
   - Automatic cache version management
   - Network-aware page loading
   - Offline fallback page
   - Safe cache cleanup
   ============================================================ */


/* ============================================================
   01. APPLICATION CONFIGURATION
   ============================================================ */

const EV_CONFIG = {
    name: "EV Global ATM Network",

    version: "1.0.0",

    headquarters: "Wau Town, South Sudan",

    cachePrefix: "ev-global-atm",

    offlinePage: "./offline.html",

    homePage: "./index.html"
};


/* ============================================================
   02. CACHE IDENTIFICATION
   ============================================================ */

const CACHE_NAMES = {
    shell: `${EV_CONFIG.cachePrefix}-shell-v${EV_CONFIG.version}`,

    assets: `${EV_CONFIG.cachePrefix}-assets-v${EV_CONFIG.version}`,

    runtime: `${EV_CONFIG.cachePrefix}-runtime-v${EV_CONFIG.version}`
};


/*
  Main application files.

  These files should exist in your repository.
  Add new local assets here when you create them.
*/

const APP_SHELL = [
    "./",
    "./index.html",
    "./styles.css",
    "./app.js",
    "./manifest.json",
    "./offline.html"
];


/* ============================================================
   03. RESOURCE SECURITY RULES
   ============================================================ */

/*
  Never cache:
  - POST requests
  - Banking transactions
  - Account information
  - Authentication information
  - PINs or passwords
  - Private financial API responses
*/

const EXCLUDED_PATHS = [
    "/api/",
    "/auth/",
    "/login",
    "/logout",
    "/transaction",
    "/transactions",
    "/payment",
    "/payments",
    "/account",
    "/accounts",
    "/transfer",
    "/transfers"
];


/* ============================================================
   04. INSTALL EVENT
   ------------------------------------------------------------
   Runs when the browser installs this service worker.
   It prepares the basic application files for offline use.
   ============================================================ */

self.addEventListener("install", event => {

    console.log(
        `${EV_CONFIG.name}: Installing version ${EV_CONFIG.version}`
    );

    event.waitUntil(
        (async () => {

            const cache = await caches.open(CACHE_NAMES.shell);

            await cache.addAll(APP_SHELL);

            /*
              Activate the new worker without waiting
              for all existing browser tabs to close.
            */

            await self.skipWaiting();

            console.log("EV Global: Application shell cached.");

        })()
    );

});


/* ============================================================
   05. ACTIVATE EVENT
   ------------------------------------------------------------
   Removes outdated caches after an update.
   ============================================================ */

self.addEventListener("activate", event => {

    console.log("EV Global: Service worker activated.");

    event.waitUntil(
        (async () => {

            const existingCaches = await caches.keys();

            const validCaches = Object.values(CACHE_NAMES);

            await Promise.all(

                existingCaches.map(cacheName => {

                    const belongsToEV =
                        cacheName.startsWith(EV_CONFIG.cachePrefix);

                    const isCurrent =
                        validCaches.includes(cacheName);

                    if (belongsToEV && !isCurrent) {

                        console.log(
                            "EV Global: Removing old cache:",
                            cacheName
                        );

                        return caches.delete(cacheName);
                    }

                    return Promise.resolve(false);

                })

            );

            /*
              Allow this service worker to control
              already-open pages immediately.
            */

            await self.clients.claim();

            console.log("EV Global: Cache maintenance completed.");

        })()
    );

});


/* ============================================================
   06. REQUEST VALIDATION
   ------------------------------------------------------------
   Only safe GET requests from this same website
   may enter the caching system.
   ============================================================ */

function isSafeRequest(request, url) {

    if (request.method !== "GET") {
        return false;
    }

    if (url.origin !== self.location.origin) {
        return false;
    }

    if (request.headers.has("authorization")) {
        return false;
    }

    if (url.username || url.password) {
        return false;
    }

    if (url.search) {
        return false;
    }

    const path = url.pathname.toLowerCase();

    if (
        EXCLUDED_PATHS.some(excluded =>
            path.includes(excluded)
        )
    ) {
        return false;
    }

    return true;
}


/* ============================================================
   07. CACHE ELIGIBILITY
   ------------------------------------------------------------
   Only selected static website resources are eligible
   for runtime caching.
   ============================================================ */

function isStaticAsset(url) {

    const path = url.pathname.toLowerCase();

    const allowedExtensions = [
        ".css",
        ".js",
        ".png",
        ".jpg",
        ".jpeg",
        ".webp",
        ".svg",
        ".ico",
        ".woff2"
    ];

    return allowedExtensions.some(extension =>
        path.endsWith(extension)
    );

}


/* ============================================================
   08. NETWORK-FIRST NAVIGATION
   ------------------------------------------------------------
   Attempts to load the newest page from the internet.
   If the network fails, it uses the cached page.
   If no page is available, it displays offline.html.
   ============================================================ */

async function handleNavigation(request) {

    try {

        const networkResponse = await fetch(request);

        if (
            networkResponse &&
            networkResponse.ok &&
            networkResponse.type === "basic"
        ) {

            const cache = await caches.open(CACHE_NAMES.shell);

            await cache.put(
                request,
                networkResponse.clone()
            );

        }

        return networkResponse;

    } catch (error) {

        console.log(
            "EV Global: Network unavailable. Using offline support."
        );

        /*
          First try the requested page from cache.
        */

        const cachedPage = await caches.match(request);

        if (cachedPage) {
            return cachedPage;
        }

        /*
          If the requested page is not available,
          provide the dedicated offline page.
        */

        const offlinePage = await caches.match(
            EV_CONFIG.offlinePage
        );

        if (offlinePage) {
            return offlinePage;
        }

        /*
          Final fallback if offline.html is unavailable.
        */

        return new Response(
            `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport"
                      content="width=device-width, initial-scale=1.0">
                <title>EV Global - Offline</title>
                <style>
                    body {
                        margin: 0;
                        padding: 40px 20px;
                        background: #081426;
                        color: white;
                        font-family: Arial, sans-serif;
                        text-align: center;
                    }

                    h1 {
                        color: #f4d58c;
                    }

                    p {
                        color: #a9b5c6;
                        line-height: 1.7;
                    }
                </style>
            </head>
            <body>
                <h1>EV GLOBAL</h1>
                <h2>Connection Unavailable</h2>
                <p>
                    Please reconnect to the internet
                    and try again.
                </p>
            </body>
            </html>
            `,
            {
                status: 200,
                headers: {
                    "Content-Type": "text/html; charset=utf-8"
                }
            }
        );

    }

}


/* ============================================================
   09. CACHE-FIRST STATIC ASSETS
   ------------------------------------------------------------
   Loads saved CSS, JavaScript and selected images first.
   Downloads and saves a fresh copy when needed.
   ============================================================ */

async function handleStaticAsset(request) {

    const cache = await caches.open(CACHE_NAMES.assets);

    const cachedResponse = await cache.match(request);

    if (cachedResponse) {

        /*
          Return the saved resource immediately.
        */

        return cachedResponse;

    }

    try {

        const networkResponse = await fetch(request);

        if (
            networkResponse &&
            networkResponse.ok &&
            networkResponse.type === "basic"
        ) {

            await cache.put(
                request,
                networkResponse.clone()
            );

        }

        return networkResponse;

    } catch (error) {

        console.log(
            "EV Global: Static resource unavailable:",
            request.url
        );

        return new Response(
            "This resource is currently unavailable offline.",
            {
                status: 503,
                headers: {
                    "Content-Type": "text/plain; charset=utf-8"
                }
            }
        );

    }

}


/* ============================================================
   10. MAIN FETCH EVENT
   ------------------------------------------------------------
   Determines how each browser request is handled.
   ============================================================ */

self.addEventListener("fetch", event => {

    const request = event.request;

    let requestURL;

    try {

        requestURL = new URL(request.url);

    } catch (error) {

        return;

    }

    /*
      Never intercept requests that are not safe
      for this application's caching rules.
    */

    if (!isSafeRequest(request, requestURL)) {
        return;
    }

    /*
      Web page navigation uses network-first strategy.
    */

    if (request.mode === "navigate") {

        event.respondWith(
            handleNavigation(request)
        );

        return;
    }

    /*
      Static files use cache-first strategy.
    */

    if (isStaticAsset(requestURL)) {

        event.respondWith(
            handleStaticAsset(request)
        );

    }

});


/* ============================================================
   11. APPLICATION MESSAGES
   ------------------------------------------------------------
   Allows the website to communicate with this worker.
   ============================================================ */

self.addEventListener("message", event => {

    const message = event.data;

    if (!message || typeof message.type !== "string") {
        return;
    }

    /*
      Request immediate activation.
    */

    if (message.type === "SKIP_WAITING") {

        self.skipWaiting();

    }

    /*
      Return the current application version.
    */

    if (message.type === "GET_VERSION") {

        if (event.ports && event.ports[0]) {

            event.ports[0].postMessage({

                application: EV_CONFIG.name,

                version: EV_CONFIG.version,

                headquarters: EV_CONFIG.headquarters,

                status: "Service worker active"

            });

        }

    }

    /*
      Clear EV Global caches when explicitly requested
      by the application.
    */

    if (message.type === "CLEAR_APP_CACHE") {

        event.waitUntil(

            (async () => {

                const cacheNames = await caches.keys();

                await Promise.all(

                    cacheNames

                        .filter(name =>
                            name.startsWith(EV_CONFIG.cachePrefix)
                        )

                        .map(name => caches.delete(name))

                );

            })()

        );

    }

});


/* ============================================================
   12. ONLINE STATUS NOTIFICATION
   ------------------------------------------------------------
   Sends a message to open application tabs when the
   browser reports that its network connection is restored.
   ============================================================ */

async function notifyClients(message) {

    const clientList = await self.clients.matchAll({

        type: "window",

        includeUncontrolled: true

    });

    clientList.forEach(client => {

        client.postMessage(message);

    });

}


/* ============================================================
   13. SERVICE WORKER STARTUP MESSAGE
   ============================================================ */

console.log(
    `
    =========================================
       EV GLOBAL ATM NETWORK
       SERVICE WORKER READY
    =========================================

       Version: ${EV_CONFIG.version}

       Headquarters: ${EV_CONFIG.headquarters}

       Offline Support: Enabled

       Smart Caching: Enabled

       Secure Data Caching: Restricted

    =========================================
    `
);


/* ============================================================
   14. IMPORTANT APPLICATION SAFETY NOTICE
   ------------------------------------------------------------
   This service worker is a website performance and
   offline-support component.

   It does not:
   - Process ATM withdrawals.
   - Authorize deposits.
   - Verify bank accounts.
   - Store customer PINs.
   - Process card payments.
   - Connect to banking networks.

   Real financial services require secure server-side
   systems and authorized financial institution partners.
   ============================================================ */
  
