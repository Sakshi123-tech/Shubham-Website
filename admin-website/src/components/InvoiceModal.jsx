import React from 'react'
import { Printer, X } from 'lucide-react'

export default function InvoiceModal({ order, onClose }) {
  if (!order) return null

  const baseAmt = Number(order.baseAmount || 0)
  const taxAmt = Number(order.taxAmount || 0)
  const cgst = Math.round((taxAmt / 2) * 100) / 100
  const sgst = Math.round((taxAmt - cgst) * 100) / 100

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 print:bg-white print:p-0">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E5E0D8] shadow-2xl print:shadow-none print:border-none print:max-h-none print:rounded-none">
        {/* Top Modal Controls (Hidden on Print) */}
        <div className="px-6 py-4 border-b border-[#E5E0D8] flex items-center justify-between bg-[#FAF8F5] print:hidden">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#5A5751]">
              Seller Tax Invoice Sample
            </p>
            <h2 className="text-sm font-semibold text-[#141414]">
              {order.invoiceNumber || `INV-${order.id}`}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-[#EFEAE3] rounded-full cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable SHUBHAM CARRY Invoice Document */}
        <div id="printable-invoice" className="p-8 space-y-6 text-xs text-[#141414]">
          {/* Seller Header */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-[#E5E0D8] pb-6">
            <div>
              <p className="text-lg font-bold tracking-[0.2em] uppercase">SHUBHAM CARRY</p>
              <p className="text-[#5A5751] mt-1">
                42, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
              </p>
              <p className="text-[#5A5751]">
                GSTIN: <span className="font-mono text-[#141414]">29AABCS1429B1Z5</span> • State
                Code: 29 (Karnataka)
              </p>
              <p className="text-[#5A5751]">Email: billing@shubhamcarry.com • +91 80 4120 8890</p>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="text-base font-semibold uppercase tracking-[0.14em] text-[#3A462B]">
                TAX INVOICE
              </p>
              <p>
                <span className="text-[#6E6A63]">Invoice No:</span>{' '}
                <strong className="font-mono">{order.invoiceNumber || `INV-${order.id}`}</strong>
              </p>
              <p>
                <span className="text-[#6E6A63]">Order ID:</span>{' '}
                <strong className="font-mono">{order.id}</strong>
              </p>
              <p>
                <span className="text-[#6E6A63]">Order Date:</span> {order.orderDate}
              </p>
              <p>
                <span className="text-[#6E6A63]">Order Time:</span> {order.orderTime}
              </p>
            </div>
          </div>

          {/* Buyer & Payment Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl p-4">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-[#6E6A63] font-semibold">
                Billed & Shipped To
              </p>
              <p className="font-semibold text-sm">{order.customerName}</p>
              <p className="text-[#5A5751]">{order.customerEmail}</p>
              <p className="text-[#44423D]">{order.shippingAddress}</p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-[10px] uppercase tracking-wider text-[#6E6A63] font-semibold">
                Payment & Warranty
              </p>
              <p>
                Payment Method: <strong>{order.paymentMethod}</strong>
              </p>
              <p>
                Payment Status: <strong>{order.paymentStatus}</strong>
              </p>
              <p>
                Warranty Code:{' '}
                <span className="font-mono font-semibold text-[#3A462B]">{order.warrantyCode}</span>
              </p>
            </div>
          </div>

          {/* Itemized Line Table */}
          <div className="border border-[#E5E0D8] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F3EFEA] border-b border-[#E5E0D8] text-[#5A5751] uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">SKU / Product ID</th>
                  <th className="py-3 px-3">Item Description</th>
                  <th className="py-3 px-3 text-center">Qty</th>
                  <th className="py-3 px-3 text-right">Unit Price</th>
                  <th className="py-3 px-3 text-right">GST ({order.items?.[0]?.taxRate || 18}%)</th>
                  <th className="py-3 px-4 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE3]">
                {(order.items || []).map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#3A462B]">
                      {item.sku || 'SC-BAG'}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#141414]">{item.name}</p>
                      <p className="text-[11px] text-[#6E6A63]">
                        Color: {item.colorName} • {item.warrantyMonths}M Warranty
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center font-semibold">{item.quantity}</td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      ₹{Number(item.price).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#5A5751]">
                      ₹{Number(item.taxAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      ₹{(Number(item.price) * Number(item.quantity)).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax & Total Summary */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 pt-2">
            <div className="text-[11px] text-[#6E6A63] max-w-sm space-y-1">
              <p className="font-semibold text-[#141414]">Terms & Guarantees</p>
              <p>
                • Includes Extra Zip compartment & spare pullers, Official Warranty, and 15-Day
                Replacement guarantee.
              </p>
              <p>• Prices are inclusive of GST under transparent flat pricing.</p>
            </div>

            <div className="w-full sm:w-72 bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-[#5A5751]">
                <span>Total Items</span>
                <span className="font-medium">{order.totalItemCount} unit(s)</span>
              </div>
              <div className="flex justify-between text-[#5A5751]">
                <span>Taxable Value</span>
                <span className="tabular-nums">₹{baseAmt.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#5A5751]">
                <span>CGST (9%)</span>
                <span className="tabular-nums">₹{cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#5A5751]">
                <span>SGST (9%)</span>
                <span className="tabular-nums">₹{sgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold pt-2 border-t border-[#E5E0D8]">
                <span>Invoice Total</span>
                <span className="tabular-nums">₹{order.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#EFEAE3] pt-6 flex items-center justify-between text-[11px] text-[#6E6A63]">
            <span>Computer-generated invoice • No signature required</span>
            <span className="font-semibold text-[#141414]">Authorized Signatory — SHUBHAM CARRY</span>
          </div>
        </div>
      </div>
    </div>
  )
}
