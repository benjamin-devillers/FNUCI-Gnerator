import { useState, useRef, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Plus, LayoutGrid, Settings2, QrCode, Wand2, FileSpreadsheet } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

const BASE_URL = "https://www.auvray-security.com/register/";

interface QRCodeData {
  id: string;
  code: string;
  url: string;
}

export default function App() {
  const [inputText, setInputText] = useState('');
  const [qrSize, setQrSize] = useState(128);
  const [columns, setColumns] = useState(4);
  const [showSettings, setShowSettings] = useState(false);
  const [genCount, setGenCount] = useState(10);
  const printRef = useRef<HTMLDivElement>(null);

  const qrCodes = useMemo(() => {
    return inputText
      .split(/[\n,]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map((code, index) => ({
        id: `${code}-${index}`,
        code,
        url: `${BASE_URL}${code}`
      }));
  }, [inputText]);

  const generateRandomCodes = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const newCodes = [];
    for (let i = 0; i < genCount; i++) {
      let code = 'AV';
      for (let j = 0; j < 8; j++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      newCodes.push(code);
    }
    const currentCodes = inputText.split(/[\n,]+/).map(s => s.trim()).filter(s => s.length > 0);
    setInputText([...currentCodes, ...newCodes].join('\n'));
  };

  const downloadCSV = () => {
    if (qrCodes.length === 0) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Code,URL\n" 
      + qrCodes.map(e => `"${e.code}","${e.url}"`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fnuci_codes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      {/* Header - Hidden on print */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <QrCode size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">FNUCI Generator</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Adeena internal tool</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                "p-2 rounded-lg transition-colors border",
                showSettings ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
              title="Paramètres"
            >
              <Settings2 size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 mx-1" />
            <button
              onClick={downloadCSV}
              disabled={qrCodes.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all disabled:opacity-50"
              title="Télécharger CSV"
            >
              <FileSpreadsheet size={18} />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={handlePrint}
              disabled={qrCodes.length === 0}
              className="flex items-center gap-2 px-6 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              <Printer size={18} />
              <span>Imprimer</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Input Section - Hidden on print */}
          <section className="lg:col-span-4 space-y-6 print:hidden">
            {/* Random Generation Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Wand2 size={16} className="text-blue-500" />
                Génération aléatoire
              </h2>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={genCount}
                  onChange={(e) => setGenCount(parseInt(e.target.value) || 1)}
                  className="w-20 p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                />
                <button
                  onClick={generateRandomCodes}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all active:scale-95"
                >
                  Générer
                </button>
              </div>
              <p className="text-[10px] text-slate-400 italic">
                Codes commençant par "AV" (10 caractères total)
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Plus size={16} className="text-blue-500" />
                  Saisie manuelle
                </h2>
                <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">
                  {qrCodes.length} code{qrCodes.length > 1 ? 's' : ''}
                </span>
              </div>
              
              <div className="relative group">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Collez vos codes ici..."
                  className="w-full h-64 p-4 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6"
                >
                  <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <LayoutGrid size={16} className="text-blue-500" />
                    Mise en page
                  </h2>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium text-slate-500">
                        <label>Taille du QR Code</label>
                        <span>{qrSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="60"
                        max="250"
                        step="10"
                        value={qrSize}
                        onChange={(e) => setQrSize(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium text-slate-500">
                        <label>Colonnes</label>
                        <span>{columns}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        step="1"
                        value={columns}
                        onChange={(e) => setColumns(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Preview Section */}
          <section className="lg:col-span-8">
            {qrCodes.length > 0 ? (
              <div 
                ref={printRef}
                className="bg-white p-8 md:p-12 rounded-2xl border border-slate-200 shadow-sm min-h-[600px] print:p-0 print:border-0 print:shadow-none print:m-0"
              >
                <div 
                  className="grid gap-8 print:gap-4"
                  style={{ 
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` 
                  }}
                >
                  {qrCodes.map((item) => (
                    <div 
                      key={item.id} 
                      className="flex flex-col items-center justify-center p-4 border border-slate-100 rounded-xl bg-slate-50/50 print:bg-transparent print:border-slate-200 print:rounded-none break-inside-avoid"
                    >
                      <QRCodeSVG 
                        value={item.url} 
                        size={qrSize}
                        level="H"
                        includeMargin={true}
                        className="max-w-full h-auto"
                      />
                      <div className="mt-3 text-center space-y-1">
                        <p className="text-[10px] font-bold font-mono text-slate-900 tracking-wider uppercase">
                          {item.code}
                        </p>
                        <p className="text-[8px] text-slate-400 font-medium truncate max-w-[120px]">
                          CargoFlow
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center text-slate-300 mb-4">
                  <QrCode size={32} />
                </div>
                <h3 className="text-lg font-semibold text-slate-600">Aucun code à afficher</h3>
                <p className="text-sm text-slate-400 mt-2 max-w-xs">
                  Commencez par saisir ou générer des codes d'identification.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer - Hidden on print */}
      <footer className="py-12 px-6 text-center text-slate-400 text-xs print:hidden">
        <p>© {new Date().getFullYear()} Adeena - FNUCI Generator</p>
      </footer>

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          main {
            max-width: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .lg\\:col-span-8 {
            width: 100% !important;
          }
          @page {
            margin: 1cm;
          }
        }
      `}</style>
    </div>
  );
}
