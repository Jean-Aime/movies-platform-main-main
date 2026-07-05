import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type InfoPageProps = {
  title: string;
  children: React.ReactNode;
};

export function InfoPage({ title, children }: InfoPageProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors mb-6 text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <div className="bg-surface-800 rounded-2xl border border-surface-600 p-8 md:p-12">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-8">{title}</h1>
          <div className="prose prose-invert max-w-none">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <InfoPage title="About Us">
      <p className="text-neutral-300 leading-relaxed mb-4">
        Streamoova is your premier destination for streaming entertainment. We provide unlimited access to a vast library of movies and series from around the world.
      </p>
      <p className="text-neutral-300 leading-relaxed mb-4">
        Our mission is to bring quality entertainment to audiences everywhere, with a focus on diverse content, exceptional user experience, and seamless streaming technology.
      </p>
      <p className="text-neutral-300 leading-relaxed">
        Founded in 2024, we continue to grow our platform and expand our content library to serve our global community of streaming enthusiasts.
      </p>
    </InfoPage>
  );
}

export function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy">
      <p className="text-neutral-300 leading-relaxed mb-4">
        Last updated: {new Date().toLocaleDateString()}
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">Information We Collect</h2>
      <p className="text-neutral-300 leading-relaxed mb-4">
        We collect information you provide directly to us, such as when you create an account, update your profile, or contact us for support.
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">How We Use Your Information</h2>
      <p className="text-neutral-300 leading-relaxed mb-4">
        We use the information we collect to provide, maintain, and improve our services, process transactions, send communications, and protect our users.
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">Data Security</h2>
      <p className="text-neutral-300 leading-relaxed">
        We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
      </p>
    </InfoPage>
  );
}

export function TermsPage() {
  return (
    <InfoPage title="Terms of Service">
      <p className="text-neutral-300 leading-relaxed mb-4">
        Last updated: {new Date().toLocaleDateString()}
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">Agreement to Terms</h2>
      <p className="text-neutral-300 leading-relaxed mb-4">
        By accessing and using Streamoova, you agree to be bound by these Terms of Service and all applicable laws and regulations.
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">Use License</h2>
      <p className="text-neutral-300 leading-relaxed mb-4">
        We grant you a limited, non-exclusive, non-transferable license to access and use our platform for personal, non-commercial purposes.
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">User Responsibilities</h2>
      <p className="text-neutral-300 leading-relaxed">
        You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.
      </p>
    </InfoPage>
  );
}

export function ContactPage() {
  return (
    <InfoPage title="Contact Us">
      <p className="text-neutral-300 leading-relaxed mb-6">
        Have questions or feedback? We'd love to hear from you!
      </p>
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">Email</h3>
          <a href="mailto:info@streamoova.com" className="text-brand-400 hover:text-brand-300 transition-colors">
            info@streamoova.com
          </a>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">Phone</h3>
          <a href="tel:+250785487259" className="text-brand-400 hover:text-brand-300 transition-colors">
            +250 785 487 259
          </a>
        </div>
      </div>
    </InfoPage>
  );
}

export function HelpPage() {
  return (
    <InfoPage title="Help Center">
      <h2 className="text-xl font-semibold text-white mb-3">Frequently Asked Questions</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-white mb-2">How do I create an account?</h3>
          <p className="text-neutral-300 leading-relaxed">
            Click on the "Login" button in the sidebar and select "Sign Up" to create a new account.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-medium text-white mb-2">Can I watch content offline?</h3>
          <p className="text-neutral-300 leading-relaxed">
            Currently, Streamoova requires an internet connection to stream content.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-medium text-white mb-2">How do I add movies to my watchlist?</h3>
          <p className="text-neutral-300 leading-relaxed">
            Click the bookmark icon on any movie or series to add it to your watchlist for easy access later.
          </p>
        </div>
      </div>
    </InfoPage>
  );
}

export function CookiesPage() {
  return (
    <InfoPage title="Cookie Policy">
      <p className="text-neutral-300 leading-relaxed mb-4">
        Last updated: {new Date().toLocaleDateString()}
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">What Are Cookies</h2>
      <p className="text-neutral-300 leading-relaxed mb-4">
        Cookies are small text files stored on your device when you visit Streamoova. They help us remember your preferences and improve your experience.
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">How We Use Cookies</h2>
      <ul className="list-disc list-inside space-y-2 text-neutral-300 mb-4">
        <li><span className="text-white font-medium">Essential cookies</span> — keep you logged in and remember your session.</li>
        <li><span className="text-white font-medium">Preference cookies</span> — save your language and display settings.</li>
        <li><span className="text-white font-medium">Analytics cookies</span> — help us understand how users interact with the platform so we can improve it.</li>
      </ul>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">Managing Cookies</h2>
      <p className="text-neutral-300 leading-relaxed mb-4">
        You can control or delete cookies through your browser settings at any time. Note that disabling essential cookies may affect your ability to use certain features of Streamoova.
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">Third-Party Cookies</h2>
      <p className="text-neutral-300 leading-relaxed mb-4">
        We use trusted third-party services (such as video delivery and analytics providers) that may also set cookies on your device. These are governed by their own privacy policies.
      </p>
      <h2 className="text-xl font-semibold text-white mt-6 mb-3">Contact</h2>
      <p className="text-neutral-300 leading-relaxed">
        For any questions about our cookie policy, contact us at{' '}
        <a href="mailto:info@streamoova.com" className="text-brand-400 hover:text-brand-300 transition-colors">info@streamoova.com</a>.
      </p>
    </InfoPage>
  );
}
