import 'bootstrap/dist/css/bootstrap.min.css';
import 'animate.css';
// Last, so our styles can override Bootstrap's.
import '@/styles/globals.css';

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}
