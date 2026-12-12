import { Link } from "react-router-dom";

const CategoryHero = ({ parent, category, total }) => (
  <section className="relative overflow-hidden bg-[#f2eee8]">
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <nav aria-label="Breadcrumb" className="mb-8 text-xs tracking-wide text-stone-500">
        <Link to="/" className="hover:text-black">Home</Link>
        <span className="mx-2">/</span>
        <Link to={`/categories/${parent?.slug ?? ""}`} className="hover:text-black">{parent?.name ?? "Categories"}</Link>
        {category && <><span className="mx-2">/</span><span className="text-stone-800">{category.name}</span></>}
      </nav>
      <div className="max-w-3xl">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9b8065]">VELORA / {parent?.name ?? "Collection"}</p>
        <h1 className="font-serif text-4xl leading-tight text-[#25221f] sm:text-5xl lg:text-6xl">{category?.name ?? parent?.name ?? "Discover the collection"}</h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-stone-600 sm:text-base">Thoughtful pieces, considered details, and effortless style for every day.</p>
        <p className="mt-7 text-xs uppercase tracking-[0.16em] text-stone-500">{total} {total === 1 ? "piece" : "pieces"}</p>
      </div>
    </div>
    <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/70 sm:right-12 sm:top-8 sm:h-96 sm:w-96" />
  </section>
);

export default CategoryHero;
