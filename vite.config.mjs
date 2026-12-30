import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

// The frontend lives in the FrontendBundle; HomeController serves the build from build/default.
const root = fileURLToPath(new URL('./src/Rotalia/FrontendBundle/Resources/source', import.meta.url));

export default defineConfig({
    root,
    // Relative URLs: the app is served from "/" by Symfony and from the dev server alike.
    base: './',
    build: {
        outDir: 'build/default',
        emptyOutDir: true,
        // Browsers with native ES modules, dynamic import(), Custom Elements v1 and Shadow DOM v1,
        // which Polymer 3 needs without polyfills. The old es5-bundled build also ran on IE11 and
        // pre-Chromium Edge; those are dropped (see README "Frontend").
        target: ['es2018', 'chrome64', 'edge79', 'firefox67', 'safari12'],
    },
    server: {
        // `npm run dev` serves the frontend on its own port and passes the API through to the
        // Symfony app (php -S 127.0.0.1:8000 -t public public/index.php, or KASSA_API).
        proxy: {
            '/api': process.env.KASSA_API ?? 'http://127.0.0.1:8000',
        },
    },
    plugins: [
        VitePWA({
            strategies: 'injectManifest',
            srcDir: '.',
            filename: 'service-worker.js',
            // js/main.js registers the worker itself and public/manifest.json is the app manifest.
            injectRegister: false,
            manifest: false,
            injectManifest: {
                globPatterns: ['**/*.{html,js,css,png,ico,svg,json}'],
            },
        }),
    ],
});
