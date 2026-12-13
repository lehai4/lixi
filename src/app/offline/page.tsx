import type { Metadata } from "next";
import Link from "next/link";
import { RedEnvelope } from "@/components/RedEnvelope";

export const metadata: Metadata = { title: "Mất kết nối · Lì xì online" };

/** Service worker hiện trang này khi mất mạng và trang cần mở chưa từng được lưu. */
export default function OfflinePage() {
  return (
    <main className="flex w-full max-w-md flex-col items-center gap-6 text-center">
      <RedEnvelope className="opacity-80" />
      <div>
        <h1 className="text-2xl font-extrabold text-tet-gold">Mất mạng rồi 📶</h1>
        <p className="mt-2 opacity-90">Phong bao vẫn nằm yên đó. Có mạng lại thì mở lại nhé!</p>
      </div>
      <Link href="/" prefetch={false} className="rounded-xl bg-tet-gold px-6 py-3 font-extrabold text-tet-red-dark">
        Thử lại
      </Link>
    </main>
  );
}
