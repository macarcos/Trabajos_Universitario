import { useState } from 'react';
import axios from 'axios';
import { Download, FileSpreadsheet, FileText, Printer, Filter, X, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx'; 
import jsPDF from 'jspdf'; 
import autoTable from 'jspdf-autotable'; 

export default function Reportes() {
  // Estados para el Modal de Filtro
  const [showModal, setShowModal] = useState(false);
  const [tipoExportacion, setTipoExportacion] = useState<'excel' | 'pdf' | null>(null);
  const [rolSeleccionado, setRolSeleccionado] = useState('Todos');
  const [generando, setGenerando] = useState(false);

  // ==========================================
  // FUNCIÓN 1: OBTENER DATOS Y FILTRAR
  // ==========================================
  const obtenerDatos = async (filtroRol: string) => {
    try {
      setGenerando(true);
      const resUsuarios = await axios.get(`${import.meta.env.VITE_API_URL}/api/personas`);
      const resAccesos = await axios.get(`${import.meta.env.VITE_API_URL}/api/acceso/historial`);

      let dataUsuarios = Array.isArray(resUsuarios.data) ? resUsuarios.data : (resUsuarios.data.personas || []);
      let dataAccesos = resAccesos.data.accesos || [];

      // 🔥 REGLA DE ORO 1: EXCLUIR SOLO A LOS ADMINISTRADORES
      dataUsuarios = dataUsuarios.filter((u: any) => u.tipo_persona !== 'Admin' && u.tipo_persona !== 'Administrador');
      dataAccesos = dataAccesos.filter((a: any) => a.tipo_persona !== 'Admin' && a.tipo_persona !== 'Administrador');

      // 🔥 REGLA 2: FILTRAR POR ROL ESPECÍFICO (Si no eligió "Todos")
      if (filtroRol !== 'Todos') {
        dataUsuarios = dataUsuarios.filter((u: any) => u.tipo_persona === filtroRol);
        dataAccesos = dataAccesos.filter((a: any) => a.tipo_persona === filtroRol);
      }

      const usuariosLimpios = dataUsuarios.map((p: any) => ({
        ID: p.id,
        Nombre_Completo: `${p.primer_nombre} ${p.primer_apellido}`,
        Cedula: p.cedula || 'Sin Cédula',
        Rol: p.tipo_persona,
        Correo: p.correo || 'N/A',
        Estado: p.estado === 'Activo' || p.estado === true || p.estado === 'Aprobado' ? 'Activo/Aprobado' : 'Inactivo',
        Codigo_RFID: p.rfid_code || 'No Asignado'
      }));

      const accesosLimpios = dataAccesos.map((a: any) => ({
        Fecha: new Date(a.fecha).toLocaleDateString(),
        Hora: new Date(a.fecha).toLocaleTimeString(),
        Nombre_Persona: `${a.primer_nombre} ${a.primer_apellido}`,
        Rol: a.tipo_persona,
        Cedula: a.cedula || 'N/A',
        Metodo: a.metodo && a.metodo.includes('Facial') ? 'Reconocimiento Facial' : 'Tarjeta RFID'
      }));

      return { usuarios: usuariosLimpios, accesos: accesosLimpios };
    } catch (e) {
      console.error("Error obteniendo datos:", e);
      alert("Error al conectar con el servidor para obtener los datos.");
      return null;
    } finally {
      setGenerando(false);
    }
  };

  // ==========================================
  // FUNCIÓN 2: EXPORTAR A EXCEL
  // ==========================================
  const exportarExcel = async (filtroRol: string) => {
    const datos = await obtenerDatos(filtroRol);
    if (!datos) return;

    if (datos.usuarios.length === 0 && datos.accesos.length === 0) {
      alert(`No hay datos de "${filtroRol}" registrados en el sistema para exportar.`);
      return;
    }

    const workbook = XLSX.utils.book_new();
    const worksheetUsuarios = XLSX.utils.json_to_sheet(datos.usuarios);
    const worksheetAccesos = XLSX.utils.json_to_sheet(datos.accesos);

    const wscols = [{ wch: 5 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 30 }, { wch: 15 }, { wch: 15 }];
    worksheetUsuarios['!cols'] = wscols;
    worksheetAccesos['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 25 }];

    XLSX.utils.book_append_sheet(workbook, worksheetUsuarios, `Personal_${filtroRol}`);
    XLSX.utils.book_append_sheet(workbook, worksheetAccesos, `Accesos_${filtroRol}`);

    XLSX.writeFile(workbook, `Reporte_UNEMI_${filtroRol}_${new Date().toISOString().split('T')[0]}.xlsx`);
    setShowModal(false); 
  };

  // ==========================================
  // FUNCIÓN 3: EXPORTAR A PDF
  // ==========================================
  const exportarPDF = async (filtroRol: string) => {
    const datos = await obtenerDatos(filtroRol);
    if (!datos) return;

    if (datos.usuarios.length === 0 && datos.accesos.length === 0) {
        alert(`No hay datos de "${filtroRol}" registrados en el sistema para exportar.`);
        return;
    }

    const doc = new jsPDF('landscape');
    const fechaActual = new Date().toLocaleDateString();
    const tituloSufijo = filtroRol === 'Todos' ? 'General' : `de ${filtroRol}s`;

    // --- SECCIÓN 1: PERSONAL ---
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138); 
    doc.text(`Reporte de Personal UNEMI - ${tituloSufijo}`, 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generado el: ${fechaActual}`, 14, 26);

    if (datos.usuarios.length > 0) {
      const headersUsuarios = [["ID", "Nombre Completo", "Cédula", "Rol", "Correo", "Estado"]];
      const dataUsuarios = datos.usuarios.map((u: any) => [u.ID, u.Nombre_Completo, u.Cedula, u.Rol, u.Correo, u.Estado]);

      autoTable(doc, {
        head: headersUsuarios,
        body: dataUsuarios,
        startY: 32, 
        theme: 'grid',
        headStyles: { fillColor: [30, 58, 138] }, 
        styles: { fontSize: 8 },
      });
    } else {
      doc.text(`No hay ${filtroRol.toLowerCase()}s registrados.`, 14, 35);
    }

    // --- AÑADIR NUEVA PÁGINA ---
    doc.addPage();

    // --- SECCIÓN 2: ACCESOS ---
    doc.setFontSize(18);
    doc.setTextColor(5, 150, 105); 
    doc.text(`Historial de Accesos al Campus - ${tituloSufijo}`, 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generado el: ${fechaActual}`, 14, 26);

    if (datos.accesos.length > 0) {
      const headersAccesos = [["Fecha", "Hora", "Persona", "Rol", "Cédula", "Método"]];
      const dataAccesos = datos.accesos.map((a: any) => [a.Fecha, a.Hora, a.Nombre_Persona, a.Rol, a.Cedula, a.Metodo]);

      autoTable(doc, {
        head: headersAccesos,
        body: dataAccesos,
        startY: 32,
        theme: 'grid',
        headStyles: { fillColor: [5, 150, 105] }, 
        styles: { fontSize: 8 },
      });
    } else {
      doc.text(`No hay accesos registrados de ${filtroRol.toLowerCase()}s.`, 14, 35);
    }

    doc.save(`Reporte_UNEMI_${filtroRol}_${new Date().toISOString().split('T')[0]}.pdf`);
    setShowModal(false); 
  };

  const abrirModal = (tipo: 'excel' | 'pdf') => {
      setTipoExportacion(tipo);
      setRolSeleccionado('Todos'); 
      setShowModal(true);
  };

  const confirmarDescarga = () => {
      if (tipoExportacion === 'excel') exportarExcel(rolSeleccionado);
      if (tipoExportacion === 'pdf') exportarPDF(rolSeleccionado);
  };

  return (
    <div className="p-4 space-y-4 relative">
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-gray-100 border-t-4 border-orange-500">
        <div>
          <h2 className="text-xl font-bold text-blue-900 flex items-center gap-2">
            <Download className="text-orange-500" size={20}/> Centro de Reportes
          </h2>
          <p className="text-gray-500 text-xs mt-0.5">Generación de archivos consolidados para auditoría (Excluye Administradores).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100 text-center hover:shadow-lg transition-all group border-l-4 border-l-green-600">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform">
            <FileSpreadsheet size={32} />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">Libro de Excel (XLSX)</h3>
          <p className="text-gray-500 text-sm mb-6 px-2">
            Un archivo de Excel con dos hojas separadas: una para el Personal y otra para los Accesos.
          </p>
          <button onClick={() => abrirModal('excel')} className="bg-gradient-to-r from-emerald-600 to-green-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 mx-auto hover:shadow-lg transition-colors shadow-green-400/50 text-sm">
            <Download size={18}/> Opciones de Excel
          </button>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100 text-center hover:shadow-lg transition-all group border-l-4 border-l-red-600">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform">
            <FileText size={32} />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">Documento PDF</h3>
          <p className="text-gray-500 text-sm mb-6 px-2">
            Un reporte formal y paginado, listo para presentar o imprimir. Contiene tablas diseñadas y estructuradas.
          </p>
          <button onClick={() => abrirModal('pdf')} className="bg-gradient-to-r from-red-600 to-red-500 text-white px-6 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 mx-auto hover:shadow-lg transition-colors shadow-red-400/50 text-sm">
            <Printer size={18}/> Opciones de PDF
          </button>
        </div>

      </div>

      {/* 🔥 MODAL DE FILTRO */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-200 transform transition-all">
                <div className={`p-4 flex justify-between items-center ${tipoExportacion === 'excel' ? 'bg-gradient-to-r from-green-600 to-emerald-500' : 'bg-gradient-to-r from-red-600 to-red-500'}`}>
                    <h3 className="text-white font-bold flex items-center gap-2">
                        <Filter size={18}/> 
                        Filtro de Exportación
                    </h3>
                    <button onClick={() => setShowModal(false)} className="text-white/80 hover:text-white hover:bg-white/20 p-1 rounded-md transition">
                        <X size={20}/>
                    </button>
                </div>

                <div className="p-6">
                    <p className="text-gray-600 text-sm mb-4">¿Qué grupo de usuarios deseas incluir en este reporte de <span className="font-bold uppercase">{tipoExportacion}</span>?</p>
                    
                    <div className="space-y-3">
                        {/* 🔥 SE AGREGÓ "Visitante" A LA LISTA */}
                        {['Todos', 'Estudiante', 'Docente', 'Administrativo', 'Visitante'].map((rol) => (
                            <label key={rol} className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all duration-200 ${rolSeleccionado === rol ? (tipoExportacion === 'excel' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50') : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                                <input 
                                    type="radio" 
                                    name="rol" 
                                    value={rol} 
                                    checked={rolSeleccionado === rol} 
                                    onChange={() => setRolSeleccionado(rol)} 
                                    className={`w-4 h-4 ${tipoExportacion === 'excel' ? 'text-green-600 focus:ring-green-500' : 'text-red-600 focus:ring-red-500'}`}
                                />
                                <div className="ml-3">
                                    <p className={`text-sm font-bold ${rolSeleccionado === rol ? 'text-gray-900' : 'text-gray-700'}`}>
                                        {rol === 'Todos' ? 'Todos los Usuarios (Sin Admins)' : `Solo ${rol}s`}
                                    </p>
                                </div>
                            </label>
                        ))}
                    </div>

                    <button 
                        onClick={confirmarDescarga} 
                        disabled={generando}
                        className={`w-full mt-6 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md
                            ${tipoExportacion === 'excel' ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-green-500/40' : 'bg-gradient-to-r from-red-600 to-red-500 hover:shadow-red-500/40'}
                            ${generando ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {generando ? (
                            'Generando archivo...'
                        ) : (
                            <>
                                <CheckCircle2 size={18}/> 
                                Confirmar y Descargar
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}