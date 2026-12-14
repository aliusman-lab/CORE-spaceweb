export default function SolarSystem() {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-black pt-20">
      <iframe
        src="https://eyes.nasa.gov/apps/solar-system/#/home?embed=true"
        title="NASA Eyes on the Solar System"
        loading="lazy"
        allowFullScreen
        className="h-full w-full border-0"
      />
    </section>
  );
}
