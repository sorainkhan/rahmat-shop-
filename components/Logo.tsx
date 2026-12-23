export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="/" className="flex items-center gap-2" aria-label="RAHMAT SHOP">
      <svg width="40" height="44" viewBox="0 0 40 44" aria-hidden>
        <path d="M2 42V20C2 10 12 6 20 2c8 4 18 8 18 18v22Z" fill="#174D35" stroke="#C9A44C" strokeWidth="2" />
        <text x="20" y="31" textAnchor="middle" fontSize="15" fill="#C9A44C">رحمت</text>
      </svg>
      <span className={`brand leading-tight ${light ? "text-white" : "text-forest"}`}>
        <b className="block text-xl">রহমত শপ</b>
        <small className="text-xs">RAHMAT SHOP</small>
      </span>
    </a>
  );
}
