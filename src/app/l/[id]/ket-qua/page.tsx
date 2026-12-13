import { Suspense } from "react";
import { ResultsView } from "@/components/ResultsView";

type Props = PageProps<"/l/[id]/ket-qua">;

export default function ResultsPage(props: Props) {
  return (
    <Suspense fallback={<p>Đang tải...</p>}>
      <ResultsLoader params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ResultsLoader({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { id } = await params;
  const { key } = await searchParams;
  return <ResultsView id={id} adminKey={typeof key === "string" ? key : ""} />;
}
