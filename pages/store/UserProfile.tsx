import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, Button, Modal, RatingStars } from '../../components/UIComponents';
import { Order, OrderStatus } from '../../types';
import { Printer, Download } from 'lucide-react';
import jsPDF from 'jspdf';

export const UserProfile = () => {
  const { user, orders, addReview } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewData, setReviewData] = useState({ productId: '', rating: 5, comment: '' });

  if (!user) return <div>Please log in.</div>;

  const userOrders = orders.filter((o: Order) => o.userId === user.id);

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.DELIVERED: return 'green';
      case OrderStatus.PROCESSING: return 'blue';
      case OrderStatus.SHIPPED: return 'yellow';
      case OrderStatus.CANCELLED: return 'red';
      default: return 'gray';
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };
  
  const handleDownloadPDF = () => {
      if (!selectedOrder) return;
      const doc = new jsPDF();
      
      doc.setFontSize(22);
      doc.text("BAHARI STATIONARY", 20, 20);
      
      doc.setFontSize(16);
      doc.text("INVOICE", 20, 35);
      
      doc.setFontSize(10);
      doc.text(`Order ID: ${selectedOrder.id}`, 20, 45);
      doc.text(`Date: ${new Date(selectedOrder.date).toLocaleDateString()}`, 20, 50);
      doc.text(`Customer: ${user.name}`, 20, 55);
      
      let y = 70;
      doc.setFontSize(12);
      doc.text("Item", 20, y);
      doc.text("Qty", 140, y);
      doc.text("Price", 170, y);
      
      doc.line(20, y + 2, 190, y + 2);
      y += 10;
      
      selectedOrder.items.forEach(item => {
          doc.text(item.name.substring(0, 40), 20, y);
          doc.text(item.quantity.toString(), 140, y);
          doc.text(item.price.toFixed(2), 170, y);
          y += 10;
      });
      
      doc.line(20, y, 190, y);
      y += 10;
      
      doc.text(`Total: ${selectedOrder.finalTotal.toFixed(2)} BDT`, 140, y);
      
      doc.save(`invoice-${selectedOrder.id}.pdf`);
  };

  const openReview = (productId: string) => {
    setReviewData({ productId, rating: 5, comment: '' });
    setReviewModalOpen(true);
  };

  const submitReview = async () => {
    try {
        await addReview(reviewData.productId, reviewData.rating, reviewData.comment);
        setReviewModalOpen(false);
        alert("Review submitted successfully!");
    } catch (error) {
        alert("Failed to submit review. Please try again.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user.name}</h1>
          <p className="text-gray-500">{user.email}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Reward Points</p>
          <p className="text-3xl font-bold text-teal-600">{user.points}</p>
        </div>
      </div>

      {/* Orders List */}
      <div>
        <h2 className="text-xl font-bold mb-4">Order History</h2>
        {userOrders.length === 0 ? (
          <div className="bg-white p-8 rounded-lg border text-center text-gray-500">No orders yet.</div>
        ) : (
          <div className="space-y-4">
            {userOrders.map((order: Order) => (
              <div key={order.id} className="bg-white border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b flex justify-between items-center">
                  <div>
                    <span className="font-mono text-sm font-medium text-gray-900">{order.id}</span>
                    <span className="mx-2 text-gray-300">|</span>
                    <span className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                     <Badge color={getStatusColor(order.status)}>{order.status}</Badge>
                     <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>View Invoice</Button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <img src={item.image} className="h-12 w-12 rounded object-cover mr-4" alt={item.name} />
                          <div>
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                           <span className="font-medium">৳{(item.price * item.quantity).toFixed(2)}</span>
                           {order.status === OrderStatus.DELIVERED && (
                             <button onClick={() => openReview(item.id)} className="text-xs text-teal-600 hover:underline">Write Review</button>
                           )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t flex justify-between">
                    <span className="font-bold">Total Paid</span>
                    <span className="font-bold text-lg">৳{order.finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invoice Modal */}
      {selectedOrder && (
        <div className={`fixed inset-0 z-50 bg-white overflow-auto ${selectedOrder ? 'block' : 'hidden'}`}>
           <div className="max-w-3xl mx-auto p-8 print-only">
              {/* Invoice Header */}
              <div className="flex justify-between items-start mb-8 border-b pb-8">
                <div>
                   <h1 className="text-4xl font-bold text-teal-700">INVOICE</h1>
                   <p className="text-gray-500 mt-1">Bahari Stationary</p>
                   <p className="text-sm text-gray-400">123 Learning Lane, Knowledge City</p>
                </div>
                <div className="text-right">
                   <p className="font-bold text-xl">#{selectedOrder.id}</p>
                   <p className="text-gray-500">Date: {new Date(selectedOrder.date).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Bill To */}
              <div className="mb-8">
                 <h3 className="font-bold text-gray-700 uppercase text-xs tracking-wider mb-2">Bill To</h3>
                 <p className="font-medium text-lg">{user.name}</p>
                 <p className="text-gray-600">{selectedOrder.shippingAddress}</p>
                 <p className="text-gray-600">{user.email}</p>
              </div>

              {/* Table */}
              <table className="w-full mb-8">
                 <thead>
                    <tr className="border-b-2 border-gray-200">
                       <th className="text-left py-3 text-sm font-bold text-gray-600 uppercase">Item</th>
                       <th className="text-right py-3 text-sm font-bold text-gray-600 uppercase">Price</th>
                       <th className="text-right py-3 text-sm font-bold text-gray-600 uppercase">Qty</th>
                       <th className="text-right py-3 text-sm font-bold text-gray-600 uppercase">Total</th>
                    </tr>
                 </thead>
                 <tbody>
                    {selectedOrder.items.map(item => (
                       <tr key={item.id} className="border-b border-gray-100">
                          <td className="py-4 text-gray-800">{item.name}</td>
                          <td className="py-4 text-right text-gray-600">৳{item.price.toFixed(2)}</td>
                          <td className="py-4 text-right text-gray-600">{item.quantity}</td>
                          <td className="py-4 text-right text-gray-900 font-medium">৳{(item.price * item.quantity).toFixed(2)}</td>
                       </tr>
                    ))}
                 </tbody>
              </table>

              {/* Totals */}
              <div className="flex justify-end">
                 <div className="w-64 space-y-2">
                    <div className="flex justify-between text-gray-600">
                       <span>Subtotal</span>
                       <span>৳{selectedOrder.total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                       <span>Discount</span>
                       <span>-৳{selectedOrder.discount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-xl text-teal-700 pt-2 border-t">
                       <span>Total</span>
                       <span>৳{selectedOrder.finalTotal.toFixed(2)}</span>
                    </div>
                 </div>
              </div>
              
              {/* Footer */}
              <div className="mt-12 text-center text-sm text-gray-400">
                 <p>Thank you for your business!</p>
              </div>

              <div className="fixed top-4 right-4 space-x-2 no-print">
                 <Button onClick={handlePrintInvoice}><Printer className="mr-2 h-4 w-4"/> Print Invoice</Button>
                 <Button variant="secondary" onClick={handleDownloadPDF}><Download className="mr-2 h-4 w-4"/> Download PDF</Button>
                 <Button variant="danger" onClick={() => setSelectedOrder(null)}>Close</Button>
              </div>
           </div>
        </div>
      )}

      {/* Review Modal */}
      <Modal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Write a Review">
         <div className="space-y-4">
            <div>
               <label className="block text-sm font-medium mb-1">Rating</label>
               <div className="flex space-x-1">
                 {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setReviewData({...reviewData, rating: star})}>
                       <StarIcon filled={star <= reviewData.rating} />
                    </button>
                 ))}
               </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Comment</label>
              <textarea 
                className="w-full border rounded-lg p-2" 
                rows={4}
                value={reviewData.comment}
                onChange={(e) => setReviewData({...reviewData, comment: e.target.value})}
              ></textarea>
            </div>
            <Button onClick={submitReview} className="w-full">Submit Review</Button>
         </div>
      </Modal>
    </div>
  );
};

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg className={`w-8 h-8 ${filled ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
     <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
  </svg>
);