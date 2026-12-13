import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ClaimView } from "@/components/ClaimView";
import { RedEnvelope } from "@/components/RedEnvelope";
import { getEnvelopeMeta } from "@/lib/envelope-meta";
import { store } from "@/lib/store";

export async function generateMetadata(props: PageProps<"/l/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const meta = await getEnvelopeMeta(id);
  if (!meta) return { title: "Không tìm thấy phong bao" };

  const title = `🧧 Lì xì từ ${meta.senderName}`;
  const description = meta.message || `${meta.count} phong bao đang chờ bạn bốc!`;
  return { title, description, openGraph: { title, description }, twitter: { card: "summary_large_image" } };
}

// Dữ liệu phong bao thay đổi liên tục (số bao còn lại), nên đọc trong Suspense
// để khung trang hiện ngay, phần dữ liệu đổ vào sau.
export default function ClaimPage(props: PageProps<"/l/[id]">) {
  return (
    <Suspense fallback={<RedEnvelope className="mt-16 opacity-80" />}>
      <ClaimLoader params={props.params} />
    </Suspense>
  );
}

async function ClaimLoader({ params }: { params: PageProps<"/l/[id]">["params"] }) {
  const { id } = await params;
  const envelope = await store.getPublicEnvelope(id);
  if (!envelope) notFound();
  return <ClaimView envelope={envelope} />;
}
