import { useState } from 'react';
import { Link } from 'react-router-dom';

const ARTICLES = [
  {
    id: 'how-orbits-work',
    title: 'How Orbits Work',
    readTime: '3 min read',
    paragraphs: [
      'When people think about astronauts floating inside the International Space Station, they often assume there is no gravity in space. In reality, at the station’s altitude of roughly 420 kilometers, Earth’s gravity is still about 90 percent as strong as it is on the ground. Astronauts float not because gravity has disappeared, but because they—and the entire station—are in continuous free-fall around Earth.',
      'Isaac Newton explained this idea using a famous thought experiment: imagine firing a cannonball horizontally from a tall mountain. At low speeds, gravity pulls the cannonball down into the ground a short distance away. Fire it faster, and it travels farther before hitting the surface. If you fire it fast enough—about 7.66 kilometers per second in low Earth orbit—the Earth’s surface curves downward at the exact same rate the cannonball falls. It keeps falling toward Earth, but keeps missing.',
      'This balance between forward velocity and inward gravitational pull defines every stable orbit. Circular orbits occur when speed and altitude match precisely. If a spacecraft moves slightly faster than circular speed at its lowest point, gravity still holds it, but it swings out into an oval, or elliptical, orbit—speeding up when close to the planet and slowing down when far away.',
      'If the spacecraft accelerates past a critical threshold called escape velocity (around 11.2 kilometers per second from Earth’s surface), gravity can no longer pull it back into a closed loop. The craft breaks free onto an open escape trajectory into deep space. You can test this exact balance yourself in CORE’s 2D Orbit Simulator.',
    ],
  },
  {
    id: 'why-mars-is-red',
    title: 'Why Mars Is Red',
    readTime: '3 min read',
    paragraphs: [
      'Mars has been called the Red Planet for thousands of years, and its rusty hue is visible even to the naked eye from Earth. The color comes from iron oxide—the same chemical compound that makes rust on Earth and gives red blood cells their color.',
      'Billions of years ago, Mars had a thicker atmosphere and liquid water flowing across river deltas and lakes. Iron-rich volcanic rocks on the Martian surface reacted with water and oxygen, forming fine iron oxide minerals. As Mars cooled and lost most of its magnetic field and atmosphere, the surface dried out, leaving behind a global desert covered in fine, oxidized dust.',
      'Powerful Martian winds regularly lift this iron-rich dust into the thin atmosphere, giving the sky a butterscotch or pinkish tint and occasionally wrapping the entire planet in continent-sized dust storms. Beneath that thin top layer of dust, however, Mars is not purely red. Rovers like Curiosity and Perseverance regularly drill into gray, dark basaltic bedrock—evidence of Mars’s volcanic past.',
      'Because Mars’s atmosphere is only about 1 percent as dense as Earth’s, landing heavy spacecraft there is notoriously difficult. There is enough air to create intense friction and heat during entry—requiring a heat shield—yet not enough air for parachutes alone to slow a heavy rover to a safe landing speed.',
    ],
  },
  {
    id: 'what-an-asteroid-is',
    title: 'What an Asteroid Is',
    readTime: '3 min read',
    paragraphs: [
      'Asteroids are rocky remnants left over from the formation of our Solar System about 4.6 billion years ago. While the planets grew by sweeping up dust and gas into massive spheres, millions of smaller fragments never merged into a full planet—largely because Jupiter’s strong gravity stirred up the region between Mars and Jupiter, creating the main Asteroid Belt.',
      'Unlike planets, most asteroids are irregularly shaped, heavily cratered, and range in size from pebbles to dwarf-planet-scale worlds like Vesta (over 500 kilometers wide). Astronomers classify them broadly by composition: C-type (carbon-rich and dark), S-type (silicate rock and nickel-iron), and M-type (metallic).',
      'Some asteroids have orbits that bring them into the inner Solar System, within 45 million kilometers of Earth’s orbit. These are called Near-Earth Objects (NEOs). NASA’s Center for Near-Earth Object Studies tracks thousands of them continuously using ground-based telescopes and radar.',
      'When you see an asteroid listed as "Potentially Hazardous" in NASA’s catalog, it does not mean a collision is predicted. It simply means the object is larger than about 140 meters and its orbit passes within 7.5 million kilometers of Earth’s orbit—roughly 19.5 times the distance to the Moon.',
    ],
  },
  {
    id: 'how-rockets-reach-orbit',
    title: 'How Rockets Reach Orbit',
    readTime: '4 min read',
    paragraphs: [
      'Reaching space is mostly a problem of speed, not height. Crossing the Karman line—100 kilometers above sea level, the widely used boundary of space—takes only a few minutes if you launch straight up. Yet a rocket that goes straight up will simply fall straight back down.',
      'To stay in orbit, a spacecraft must accelerate sideways to roughly 28,000 kilometers per hour (7.8 km/s). Shortly after liftoff, rockets perform a "gravity turn," gradually pitching sideways so most of their fuel builds horizontal velocity rather than vertical altitude.',
      'Because fuel itself is heavy, rockets use staging. A single-stage rocket would waste huge amounts of energy carrying empty metal fuel tanks all the way to orbit. By stacking two or three stages and dropping each empty tank as soon as its propellant runs out, the upper stage becomes much lighter and can accelerate efficiently to orbital speed.',
      'Even with modern chemical propellants like liquid oxygen and methane or kerosene, roughly 85 to 90 percent of a rocket’s mass on the launchpad is fuel and oxidizer. Only a tiny fraction—often 2 to 4 percent—arrives in orbit as useful payload.',
    ],
  },
  {
    id: 'what-a-light-year-is',
    title: 'What a Light-Year Is',
    readTime: '3 min read',
    paragraphs: [
      'Despite having "year" in its name, a light-year is a unit of distance, not time. It measures how far a beam of light travels in a vacuum during one Earth year. Because light moves at an astonishing 299,792 kilometers per second, one light-year equals roughly 9.46 trillion kilometers.',
      'Within our own Solar System, light-years are too large to be practical, so astronomers use the Astronomical Unit (AU)—the average distance between Earth and the Sun, about 150 million kilometers. Light takes just 8 minutes and 20 seconds to travel 1 AU, and about 5.5 hours to reach Pluto.',
      'Once we look beyond the Solar System, kilometers and AU become unwieldy. The nearest star to the Sun, Proxima Centauri, is about 4.24 light-years away. Our Milky Way galaxy stretches roughly 100,000 light-years across, and the Andromeda galaxy sits 2.5 million light-years away.',
      'Because light takes time to cross these vast distances, looking deep into space is also looking back in time. When a telescope captures light from a galaxy 1 billion light-years away, we are seeing that galaxy as it existed 1 billion years ago.',
    ],
  },
  {
    id: 'life-cycle-of-a-star',
    title: 'Life Cycle of a Star',
    readTime: '4 min read',
    paragraphs: [
      'Every star begins inside a cold, dense cloud of gas and dust called a nebula. When a region of the cloud collapses under its own gravity, the center heats up into a protostar. Once the core temperature reaches about 10 million degrees Celsius, hydrogen nuclei begin fusing into helium—igniting a main-sequence star.',
      'For most of its life, a star exists in a calm tug-of-war: gravity tries to crush the star inward, while the outward radiation pressure from nuclear fusion pushes back. Our Sun is currently halfway through this stable main-sequence phase, which lasts about 10 billion years for Sun-sized stars.',
      'What happens next depends entirely on mass. A Sun-like star eventually runs out of core hydrogen, swells into a Red Giant, sheds its outer layers into a glowing planetary nebula, and leaves behind a dense, Earth-sized core called a white dwarf that slowly cools over billions of years.',
      'Massive stars—more than eight times the mass of the Sun—live much faster, hotter lives. They fuse heavier elements all the way to iron, then collapse catastrophically in a supernova explosion. That blast seeds space with heavy elements like gold and oxygen, leaving behind either an ultra-dense neutron star or a black hole.',
    ],
  },
];

export default function Learn() {
  const [selectedId, setSelectedId] = useState(ARTICLES[0].id);
  const active = ARTICLES.find((a) => a.id === selectedId) || ARTICLES[0];

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-white/[0.08] pb-8">
        <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-5xl">Learn Astronomy</h1>
        <p className="font-body mt-3 max-w-[60ch] text-base text-[#a1a1aa]">
          Concise, plain-English guides to orbital mechanics, planets, asteroids, and stellar physics.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <nav aria-label="Article list" className="space-y-2 lg:col-span-4">
          {ARTICLES.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setSelectedId(art.id)}
              className={`flex min-h-[52px] w-full items-center justify-between rounded-md border px-4 py-3 text-left transition-colors ${
                art.id === selectedId
                  ? 'border-[#f5f5f4] bg-[#0d0d10] text-[#f5f5f4]'
                  : 'border-white/[0.08] bg-[#070709] text-[#a1a1aa] hover:text-[#f5f5f4]'
              }`}
            >
              <span className="font-ui text-sm font-medium">{art.title}</span>
              <span className="font-ui text-xs text-[#6b6b76]">{art.readTime}</span>
            </button>
          ))}
        </nav>

        <article className="surface-card rounded-lg p-6 sm:p-10 lg:col-span-8">
          <span className="font-ui text-xs text-[#d4d4d8]">{active.readTime}</span>
          <h2 className="font-display mt-2 text-2xl text-[#f5f5f4] sm:text-3xl">
            {active.title}
          </h2>
          <div className="mt-6 space-y-5">
            {active.paragraphs.map((p, idx) => (
              <p key={idx} className="font-body max-w-[65ch] text-base text-[#f5f5f4]/90">
                {p}
              </p>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-white/[0.08] pt-6">
            <Link
              to="/simulator"
              className="inline-flex min-h-[44px] items-center rounded-md liquid-pill-primary px-4 py-2 font-ui text-sm font-medium hover:bg-[#d4d4d8]"
            >
              Try Orbit Simulator
            </Link>
            <Link
              to="/orbit-ai"
              className="inline-flex min-h-[44px] items-center liquid-pill px-4 py-2 font-ui text-sm text-[#f5f5f4] hover:border-[#f5f5f4]"
            >
              Ask ORBIT AI more
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
