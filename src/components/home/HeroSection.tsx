
"use client";

export type HeroFood = {
  name: string;
  image: string;
  description: string;
};

type HeroSectionProps = {
  foods: HeroFood[];
};

export default function HeroSection({ foods }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#171717] text-white"
    >
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-2 lg:gap-12 lg:py-16">

        {/* Hero Text */}
        <div>
          <span className="inline-flex rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-orange-300 sm:text-xs">
            Welcome to Boba Snacks
          </span>

          <h1 className="mt-5 max-w-xl text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Taste the joy.
            <span className="block text-orange-400">
              Love every bite.
            </span>
          </h1>

          <p className="mt-4 text-lg font-bold text-amber-300 sm:text-xl">
            Live the Good Times.
          </p>

          <p className="mt-4 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
            From juicy burgers and crispy chicken to BBQ favourites,
            Gathering Boxes, fresh pasta, pizza and refreshing boba tea,
            discover something special for every craving.
          </p>

          <a
            href="#menu"
            className="mt-7 inline-flex items-center gap-3 rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-1 hover:bg-orange-600"
          >
            Explore Our Menu
            <span aria-hidden="true">→</span>
          </a>

          <p className="mt-5 text-xs font-semibold tracking-widest text-slate-400">
            GOOD FOOD. GOOD MOOD. GOOD TIMES.
          </p>
        </div>

        {/* Food Photo Gallery */}
        <div className="mx-auto w-full max-w-lg">
          <div className="mb-4">
            <p className="text-sm font-bold text-white">
              Discover our favourites
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Fresh flavours. Made for good times.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {foods.map((food, index) => (
              <article
                key={food.name}
                className="group relative aspect-[1.05/1] overflow-hidden rounded-2xl border border-white/10 bg-[#292929] shadow-xl transition duration-500 hover:-translate-y-1 hover:border-orange-400/50 hover:shadow-orange-500/10 sm:rounded-3xl"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
                  style={{
                    backgroundImage: `url("${food.image}")`,
                  }}
                  role="img"
                  aria-label={food.name}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3">
                  <h3 className="text-xs font-black text-white sm:text-sm">
                    {food.name}
                  </h3>
                  <p className="mt-0.5 text-[9px] font-medium text-orange-200 sm:text-[10px]">
                    {food.description}
                  </p>
                </div>

                <span className="absolute right-2 top-2 rounded-full border border-white/20 bg-black/40 px-2 py-1 text-[9px] font-bold text-white backdrop-blur-md">
                  0{index + 1}
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
