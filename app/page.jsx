import LiveCommercePlayer from '@/components/LiveCommercePlayer';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-900 p-4">
      <h1 className="text-2xl font-bold text-center text-white mb-6">
        🔴 Live Commerce Marília
      </h1>
      <LiveCommercePlayer />
    </main>
  );
}
