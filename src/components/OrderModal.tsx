import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Minus, Plus } from 'lucide-react';
import { ProductItem, formatRupiah } from '../data/energyData';

interface OrderModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({ product, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'transfer' | 'cod'>('transfer');
  const [error, setError] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setError(null);
      setOrderCode(null);
    }
  }, [product]);

  if (!product) return null;

  const totalAmount = product.priceIdr * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Mohon masukkan nama lengkap penerima.');
      return;
    }
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 9) {
      setError('Mohon masukkan nomor WhatsApp / telepon yang valid (min. 9 digit).');
      return;
    }
    if (address.trim().length < 10) {
      setError('Mohon lengkapi alamat pengiriman beserta kecamatan/kota.');
      return;
    }

    setError(null);
    const code = `EB-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderCode(code);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141615]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className="bg-white border border-[#E2E4DF] rounded-lg w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E4DF]">
          <div>
            <div className="text-xs font-mono text-[#525855]">
              SKU {product.sku}
            </div>
            <h3
              id="order-modal-title"
              className="text-base font-semibold text-[#141615] mt-0.5"
            >
              Formulir Pemesanan Paket
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir pemesanan"
            className="p-2 text-[#525855] hover:text-[#141615] rounded-md border border-transparent hover:border-[#E2E4DF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {orderCode ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 p-4 bg-[#F7F7F5] border border-[#1B4332]/30 rounded-md">
              <CheckCircle2
                className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <div className="text-sm font-semibold text-[#141615]">
                  Pesanan Diterima · Kode{' '}
                  <span className="font-mono tabular-nums">{orderCode}</span>
                </div>
                <p className="text-xs text-[#525855] mt-1 leading-relaxed">
                  Tim logistik ENERGI BERSIH // LAB akan mengirimkan konfirmasi resi
                  serta instruksi pengiriman ke nomor{' '}
                  <span className="font-mono text-[#141615]">{phone}</span>.
                </p>
              </div>
            </div>

            <div className="border border-[#E2E4DF] rounded-md divide-y divide-[#E2E4DF] text-sm">
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#525855]">Perangkat</span>
                <span className="font-medium text-[#141615] text-right">
                  {product.name}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#525855]">Jumlah</span>
                <span className="font-mono tabular-nums text-[#141615]">
                  {quantity} paket
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#525855]">Metode Bayar</span>
                <span className="text-[#141615]">
                  {paymentMethod === 'transfer' ? 'Transfer Bank / QRIS' : 'Bayar di Tempat (COD)'}
                </span>
              </div>
              <div className="flex justify-between px-4 py-3 bg-[#F7F7F5] font-semibold">
                <span className="text-[#141615]">Total Tagihan</span>
                <span className="font-mono tabular-nums text-[#1B4332]">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              Selesai & Kembali ke Katalog
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 p-3.5 bg-[#F7F7F5] border border-[#E2E4DF] rounded-md">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#141615] truncate">
                  {product.name}
                </div>
                <div className="font-mono tabular-nums text-xs text-[#525855] mt-0.5">
                  {product.formattedPrice} / paket
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="w-8 h-8 flex items-center justify-center bg-white border border-[#E2E4DF] rounded-md hover:border-[#141615]/40 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="font-mono tabular-nums text-sm font-semibold w-6 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Tambah jumlah"
                  className="w-8 h-8 flex items-center justify-center bg-white border border-[#E2E4DF] rounded-md hover:border-[#141615]/40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="order-name"
                  className="block text-xs font-medium text-[#141615] mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E2E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-xs font-medium text-[#141615] mb-1.5"
                >
                  Nomor WhatsApp
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E2E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="order-address"
                className="block text-xs font-medium text-[#141615] mb-1.5"
              >
                Alamat Pengiriman Lengkap
              </label>
              <textarea
                id="order-address"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Nama jalan, nomor rumah, kecamatan, kota/kabupaten"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E4DF] rounded-md focus:outline-none focus:border-[#1B4332] resize-none"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#141615] mb-1.5">
                Metode Pembayaran
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('transfer')}
                  className={`py-2 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    paymentMethod === 'transfer'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-[#F7F7F5] text-[#141615] border-[#E2E4DF]'
                  }`}
                >
                  Transfer Bank / QRIS
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`py-2 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-[#F7F7F5] text-[#141615] border-[#E2E4DF]'
                  }`}
                >
                  Bayar di Tempat (COD)
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E4DF]">
              <div>
                <div className="text-xs text-[#525855]">Subtotal Paket</div>
                <div className="font-mono tabular-nums text-base font-semibold text-[#141615]">
                  {formatRupiah(totalAmount)}
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Konfirmasi Pesanan
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
