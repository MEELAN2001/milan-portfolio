import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function BlogLayout({ children }) {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
