/** Hình phong bao lì xì vẽ bằng CSS, không cần ảnh. */
export function RedEnvelope({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative h-64 w-44 overflow-hidden rounded-2xl border-4 border-tet-gold bg-gradient-to-b from-tet-red to-tet-red-dark shadow-2xl ${className}`}
    >
      {/* Nắp bao */}
      <div className="absolute inset-x-0 top-0 h-24 rounded-b-[50%] border-b-4 border-tet-gold bg-tet-red" />
      {/* Con dấu "Lộc" */}
      <div className="absolute left-1/2 top-16 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border-4 border-tet-red-dark bg-tet-gold text-xl font-extrabold text-tet-red-dark">
        Lộc
      </div>
      <div className="absolute inset-x-0 bottom-6 text-center text-sm font-semibold tracking-widest text-tet-gold">
        XUÂN 2027
      </div>
    </div>
  );
}
