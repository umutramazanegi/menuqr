import React, { useState } from 'react';
import { TableItem } from '../types';
import { Bell, CreditCard, DollarSign, Check, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WaiterCallModalProps {
  tables: TableItem[];
  currentTable: string | null;
  onClose: () => void;
  onSendCall: (tableNumber: string, type: 'waiter' | 'bill') => Promise<void>;
}

export const WaiterCallModal: React.FC<WaiterCallModalProps> = ({
  tables,
  currentTable,
  onClose,
  onSendCall,
}) => {
  const [selectedTable, setSelectedTable] = useState<string>(currentTable || '1');
  const [customTable, setCustomTable] = useState<string>('');
  const [isSending, setIsSending] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const effectiveTable = customTable.trim() || selectedTable;

  const handleAction = async (type: 'waiter' | 'bill') => {
    setIsSending(true);
    try {
      await onSendCall(effectiveTable, type);
      setSuccessMessage(
        type === 'waiter'
          ? `Masa ${effectiveTable} için garson çağrısı iletildi!`
          : `Masa ${effectiveTable} için hesap talebiniz iletildi!`
      );
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md rounded-3xl bg-[#14131b] border border-[#2c2a38] p-6 space-y-6 shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#1e1c26] text-[#8c847d] hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#e5a962]/20 border border-[#e5a962]/40 text-[#e5a962] flex items-center justify-center">
            <Bell className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-lg font-bold font-serif-luxury text-[#f5e6d3]">
            Masa Hizmetleri
          </h3>
          <p className="text-xs text-[#8c847d]">
            Garson çağırmak veya hesap istemek için lütfen masanızı seçin.
          </p>
        </div>

        {successMessage ? (
          <div className="p-6 rounded-2xl bg-[#1a2e1d] border border-green-500/40 text-center space-y-2">
            <Check className="w-10 h-10 text-green-400 mx-auto animate-bounce" />
            <h4 className="text-base font-bold text-green-300">Talebiniz Alındı</h4>
            <p className="text-xs text-green-200">{successMessage}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Table Selector */}
            <div>
              <label className="text-xs font-semibold text-[#8c847d] uppercase tracking-wider block mb-2">
                Masa Seçimi
              </label>
              <div className="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto pr-1">
                {tables.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedTable(t.name.replace('Masa ', ''));
                      setCustomTable('');
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-bold transition ${
                      selectedTable === t.name.replace('Masa ', '') && !customTable
                        ? 'bg-[#e5a962] text-[#0c0c0e] shadow-md'
                        : 'bg-[#1b1923] hover:bg-[#25232f] text-[#c8c0b6] border border-[#2b2938]'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>

              {/* Custom table number input */}
              <div className="mt-2.5">
                <input
                  type="text"
                  value={customTable}
                  onChange={(e) => setCustomTable(e.target.value)}
                  placeholder="Veya farklı bir masa numarası girin..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1b1923] border border-[#2c293a] text-xs text-white placeholder-[#736c65] focus:outline-none focus:border-[#e5a962]"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                disabled={isSending}
                onClick={() => handleAction('waiter')}
                className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#1c1a24] hover:bg-[#25232f] border border-[#353244] text-[#f5e6d3] gap-2 transition hover:border-[#e5a962] group cursor-pointer"
              >
                <div className="p-2.5 rounded-xl bg-[#282535] text-[#e5a962] group-hover:scale-110 transition">
                  <Bell className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">Garson Çağır</span>
                <span className="text-[10px] text-[#8c847d]">Masama gelsin</span>
              </button>

              <button
                disabled={isSending}
                onClick={() => handleAction('bill')}
                className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#1c1a24] hover:bg-[#25232f] border border-[#353244] text-[#f5e6d3] gap-2 transition hover:border-[#e5a962] group cursor-pointer"
              >
                <div className="p-2.5 rounded-xl bg-[#282535] text-[#e5a962] group-hover:scale-110 transition">
                  <CreditCard className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">Hesap İste</span>
                <span className="text-[10px] text-[#8c847d]">Nakit / Kredi Kartı</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
