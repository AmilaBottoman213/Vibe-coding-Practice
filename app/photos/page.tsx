"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "@/lib/settings-context";
import { Image as ImageIcon } from "lucide-react";

export default function PhotosPage() {
  const { isAuthenticated } = useSettings();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f8fafc] pt-20">
      <main className="pt-8">
        <section className="py-12 sm:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-xl text-left">
            <h3 className="text-3xl font-extrabold text-center mb-12 text-white">Your Photo Library</h3>
            
            {/* Empty State Workspace */}
            <div className="rounded-2xl border border-gray-900 bg-gray-950/20 p-12 text-center select-none shadow-glow flex flex-col items-center justify-center">
              <div className="h-14 w-14 rounded-2xl bg-cyan-950/50 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-6">
                <ImageIcon className="h-6 w-6" />
              </div>
              <h4 className="text-base font-bold text-gray-200">No photos in library</h4>
              <p className="text-xs text-gray-500 mt-2 max-w-sm leading-relaxed">
                You haven&apos;t uploaded any reference images yet. Go back to the homepage to analyze reference styles and save them to your library.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-950/40 text-gray-600 py-8 border-t border-gray-950 mt-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs">
          <p>&copy; {new Date().getFullYear()} Lightroom Look Analyser. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
