import { Html, Head, Main, NextScript } from 'next/document';

// Sets light or dark before first paint, so dark mode never flashes white.
// Keep in step with hooks/useColorMode.js.
const setInitialMode = `(function () {
  var mode;
  try { mode = JSON.parse(localStorage.getItem('weather:theme')); } catch (e) {}
  if (mode !== 'light' && mode !== 'dark') {
    mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-bs-theme', mode);
})();`;

export default function Document() {
  return (
    <Html lang="en" data-bs-theme="light">
      <Head />
      <body>
        <script dangerouslySetInnerHTML={{ __html: setInitialMode }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
