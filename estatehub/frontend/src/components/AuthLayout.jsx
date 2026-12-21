// Frames buyer and owner sign-in forms with shared authentication-page branding.
import { Building2, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

function AuthLayout({ children }) {
  return (
    <main className="min-h-screen bg-[#f1f5f0] p-4 sm:p-8 flex items-center justify-center">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#dce6df] bg-white shadow-[0_24px_70px_rgba(20,54,39,0.12)] lg:min-h-[620px] lg:grid-cols-2">
        <section className="relative hidden min-h-[620px] overflow-hidden bg-[#153d31] lg:order-2 lg:block">
          <img
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85"
            alt="Modern home surrounded by greenery"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102d24]/95 via-[#102d24]/35 to-transparent" />
          <Link
            to="/"
            className="absolute left-8 top-8 inline-flex items-center gap-2.5 text-white"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 backdrop-blur">
              <Building2 className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">EstateHub</span>
          </Link>
          <div className="absolute inset-x-8 bottom-9 text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5" />
              A better way to find your place
            </span>
            <h2 className="mt-4 max-w-md text-3xl font-semibold leading-tight">
              Find a place that feels like yours.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
              Explore verified homes, connect with owners, and manage every step
              of your property journey in one place.
            </p>
          </div>
        </section>
        <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:order-1 lg:px-12">
          <div className="w-full max-w-md">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}

export default AuthLayout;
