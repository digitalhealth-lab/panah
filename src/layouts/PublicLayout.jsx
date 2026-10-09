import { Outlet } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PublicLayout() {
  return (
    <div
      className="flex flex-col min-h-screen bg-slate-50/50 text-slate-900 font-rokh"
      dir="rtl"
      style={{ fontFamily: "'rokh', 'Rokh', 'Rokh Pro', 'Vazirmatn', sans-serif" }}
    >
      <Navbar/>
      <main className="flex-1">
        <Outlet/>
      </main>
      <Footer/>
    </div>
  );
}
