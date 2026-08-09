import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export default function DashboardLayout() {
  return (
    <div className="flex bg-gray-50 min-h-screen font-sans">
      {/* Sidebar (Ahora es responsive por sí solo) */}
      <Sidebar />

      {/* CONTENEDOR PRINCIPAL 
         1. ml-0: En celular, margen 0 (ocupa todo el ancho).
         2. md:ml-56: En PC, margen de 224px (para respetar el sidebar).
            (Nota: cambié 64 a 56 para que coincida con el ancho exacto del sidebar anterior)
      */}
      <div className="flex-1 flex flex-col transition-all duration-300 ml-0 md:ml-56 w-full">
        
        <Header />
        
        {/* MAIN CONTENT
           1. p-4: Menos relleno en celular para ganar espacio.
           2. md:p-8: Relleno amplio en PC.
           3. pt-16 md:pt-8: En celular bajamos un poco el contenido para que el botón 
              de menú no tape nada importante arriba.
        */}
        <main className="flex-1 overflow-auto p-4 md:p-8 pt-16 md:pt-8">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}