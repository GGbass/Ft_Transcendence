import "./Testing.css";
import { translations } from "../../lib/translations";
import Header from "../../components/Header/Header.jsx";

/* export default function Testing({ selectedLanguage })
{
	return (
		<div>
			<div>Hello</div>
			<button className="PlayButton">Play
			</button>
		</div>
		
	);
} */

// LandingPage.jsx
// Add to index.html <head>: <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">

export default function Testing({ selectedLanguage }) {
  const roster = [
    { n: "01", name: "Vex", role: "Rushdown", color: "#FF3D1A" },
    { n: "02", name: "Kade", role: "Heavy", color: "#FFC93C" },
    { n: "03", name: "Nyra", role: "Trickster", color: "#3DD6FF" },
    { n: "04", name: "Orso", role: "Grappler", color: "#B84DFF" },
  ];

  const features = [
    {
      mark: "A",
      title: "Six stages, all breakable",
      text: "Floors crack, platforms drop, walls collapse mid-combo. No arena survives a full match untouched.",
    },
    {
      mark: "B",
      title: "Combos you build yourself",
      text: "No fixed combo strings. Chain any move into any move — the cancel window decides what's possible.",
    },
    {
      mark: "C",
      title: "4-player local, online ranked",
      text: "Couch brawls on one screen, or climb the ladder solo. Cross-play between both from day one.",
    },
  ];

  return (
    <div className="bg-[#150A24] text-[#F4EEFF] font-['Inter',sans-serif] overflow-x-hidden">
      {/* HERO */}
      <section className="relative min-h-screen flex items-center px-6 sm:px-10 lg:px-20 pt-24 pb-32">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(160deg, #150A24 0%, #1F1033 55%, #150A24 100%)",
          }}
        />
        <svg
          className="absolute -right-24 top-0 h-full w-[60%] -z-10 opacity-90"
          viewBox="0 0 400 800"
          preserveAspectRatio="none"
        >
          <polygon points="400,0 400,800 120,800" fill="#1F1033" />
          <polygon points="400,0 400,600 220,800 180,800" fill="#2A1547" />
        </svg>

        <div className="max-w-3xl">
          <p className="text-sm font-semibold tracking-wide text-[#FF3D1A] mb-4">
            Now in open beta
          </p>
          <h1 className="font-['Anton',sans-serif] uppercase text-[13vw] sm:text-7xl lg:text-8xl leading-[0.9] tracking-tight">
            Every hit
            <br />
            <span className="text-[#FF3D1A]">counts double.</span>
          </h1>
          <p className="mt-8 max-w-md text-lg text-[#C9BEE0]">
            A four-player brawler where the stage fights back. Knock them off,
            break the floor, or throw them into the crowd — your call.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button className="bg-[#FF3D1A] text-[#150A24] font-bold px-8 py-4 rounded-none shadow-[6px_6px_0_0_#FFC93C] hover:shadow-[3px_3px_0_0_#FFC93C] hover:translate-x-[3px] hover:translate-y-[3px] transition-all duration-150">
              Play now — it's free
            </button>
            <button className="px-8 py-4 border-2 border-[#F4EEFF]/30 font-semibold hover:border-[#F4EEFF] transition-colors duration-150">
              Watch trailer
            </button>
          </div>
        </div>
      </section>

      {/* ROSTER */}
      <section className="px-6 sm:px-10 lg:px-20 py-24 border-t border-[#F4EEFF]/10">
        <h2 className="font-['Anton',sans-serif] uppercase text-4xl sm:text-5xl mb-14 max-w-lg leading-[0.95]">
          Pick a fighter. Break a stage.
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {roster.map((f, i) => (
            <div
              key={f.n}
              className="group relative bg-[#1F1033] border border-[#F4EEFF]/10 p-6 pt-10 transition-transform duration-200 hover:-translate-y-2"
              style={{ transform: i % 2 ? "rotate(0.6deg)" : "rotate(-0.6deg)" }}
            >
              <span
                className="absolute top-4 right-4 font-['Anton',sans-serif] text-3xl opacity-30"
                style={{ color: f.color }}
              >
                {f.n}
              </span>
              <div
                className="h-14 w-14 mb-6"
                style={{ background: f.color, clipPath: "polygon(50% 0,100% 100%,0 100%)" }}
              />
              <h3 className="text-xl font-extrabold">{f.name}</h3>
              <p className="text-sm text-[#C9BEE0] mt-1">{f.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="px-6 sm:px-10 lg:px-20 py-24 border-t border-[#F4EEFF]/10 bg-[#1A0C2C]">
        <div className="grid lg:grid-cols-3 gap-12">
          {features.map((f) => (
            <div key={f.mark}>
              <span className="font-['Anton',sans-serif] text-5xl text-[#FF3D1A]">
                {f.mark}
              </span>
              <h3 className="mt-4 text-xl font-extrabold leading-snug">
                {f.title}
              </h3>
              <p className="mt-3 text-[#C9BEE0] leading-relaxed max-w-xs">
                {f.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 sm:px-10 lg:px-20 py-28 border-t border-[#F4EEFF]/10 text-center">
        <h2 className="font-['Anton',sans-serif] uppercase text-4xl sm:text-6xl leading-[0.95] max-w-2xl mx-auto">
          Four players. One stage.
          <br />
          <span className="text-[#FFC93C]">Zero rematches.</span>
        </h2>
        <button className="mt-10 bg-[#FF3D1A] text-[#150A24] font-bold px-10 py-4 shadow-[6px_6px_0_0_#FFC93C] hover:shadow-[3px_3px_0_0_#FFC93C] hover:translate-x-[3px] hover:translate-y-[3px] transition-all duration-150">
          Jump into a match
        </button>
      </section>
    </div>
  );
}