// Introduces the property marketplace and directs visitors to explore or create an account.
import { ArrowRight, BadgeCheck, Building2, Search, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const highlights = [
  {
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=85",
    className: "left-[2%] top-[15%] h-[68%] w-[31%] -rotate-6",
    label: "Find your next home",
  },
  {
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    className: "left-[25%] top-[7%] z-10 h-[82%] w-[50%]",
    label: "A place to call yours",
  },
  {
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",
    className: "right-[2%] top-[15%] h-[68%] w-[31%] rotate-6",
    label: "Make the move",
  },
];

function HomePage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f5f7f4]">
      <section className="mx-auto grid min-h-[680px] max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:px-12">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d3e2d8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#28634c] shadow-sm">
            <BadgeCheck className="h-4 w-4" />
            A smarter way to find a property
          </span>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight text-[#18392d] sm:text-6xl">
            YOUR property.
            <span className="mt-1 block text-[#37805d]">OUR promise.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
            Find verified homes, connect directly with property owners, and make
            your next move with confidence.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-[#183f32] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#183f32]/15 transition hover:bg-[#245b45]"
            >
              <Search className="h-4 w-4" />
              Explore properties
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/owner/register"
              className="inline-flex items-center gap-2 rounded-xl border border-[#cbd8cf] bg-white px-5 py-3 text-sm font-semibold text-[#264b3a] transition hover:bg-[#f4f8f4]"
            >
              <Building2 className="h-4 w-4" />
              List your property
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-slate-500">
            <ShieldCheck className="h-4 w-4 text-[#388363]" />
            Every listing is reviewed before it goes live.
          </div>
        </div>

        <div className="relative mx-auto h-[360px] w-full max-w-2xl sm:h-[470px]">
          <div className="absolute inset-4 rounded-[34px] bg-[#dfe9df] sm:inset-8" />
          {highlights.map((item, index) => (
            <article
              key={item.label}
              className={`absolute overflow-hidden rounded-2xl border-[5px] border-white bg-white shadow-2xl ${item.className}`}
              style={{ boxShadow: "0 22px 55px rgba(24, 57, 45, 0.18)" }}
            >
              <img
                src={item.image}
                alt={item.label}
                className="h-full w-full object-cover"
                loading={index === 1 ? "eager" : "lazy"}
              />
              {index === 1 && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102d24]/80 to-transparent px-5 pb-5 pt-12 text-white">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/75">
                    EstateHub
                  </p>
                  <p className="mt-1 text-lg font-semibold">{item.label}</p>
                </div>
              )}
            </article>
          ))}
          <div className="absolute bottom-1 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/70 bg-white/90 px-4 py-2 text-xs font-semibold text-[#214b38] shadow-lg backdrop-blur">
            Homes, land & spaces — all in one place
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
