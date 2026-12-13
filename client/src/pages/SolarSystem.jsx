export default function SolarSystem() {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-black">
      <iframe
        src="https://eyes.nasa.gov/apps/solar-system/#/home?embed=true"
        title="NASA Eyes on the Solar System"
        loading="lazy"
        allowFullScreen
        className="h-screen w-full border-0"
      />
    </section>
  );
}
