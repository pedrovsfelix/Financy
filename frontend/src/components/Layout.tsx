import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";

interface LayoutProps {
  children?: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-6 py-8 md:px-12">
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
