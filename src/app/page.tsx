import { CreateForm } from "@/components/CreateForm";
import { InstallPrompt } from "@/components/InstallPrompt";
import { MyEnvelopes } from "@/components/MyEnvelopes";

export default function Home() {
  return (
    <main className="flex w-full max-w-md flex-col items-center gap-6">
      <header className="text-center">
        <h1 className="text-4xl font-extrabold text-tet-gold drop-shadow">🧧 Lì xì online</h1>
        <p className="mt-2 opacity-90">Gói phong bao, gửi link, bạn bè lắc điện thoại để bốc lộc.</p>
      </header>
      <InstallPrompt />
      <CreateForm />
      <MyEnvelopes />
    </main>
  );
}
