import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ClaimView } from "@/components/ClaimView";
import { RedEnvelope } from "@/components/RedEnvelope";
import { store } from "@/lib/store";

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
