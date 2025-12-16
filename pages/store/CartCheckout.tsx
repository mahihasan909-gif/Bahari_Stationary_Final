import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Button, Input, Modal } from '../../components/UIComponents';
import { Trash2, Plus, Minus, CreditCard, Banknote, Truck, Store } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CartCheckout = () => {
  const { cart, removeFromCart, updateCartQuantity, placeOrder, user, coupons } = useStore();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Checkout Form State
  const [formData, setFormData] = useState({
    address: user?.address || '',
    payment: 'card',
    deliveryMethod: 'delivery'
  });

  const subtotal = cart.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
  
  // Calculate Discount
  const discount = appliedCoupon 
    ? (appliedCoupon.discountType === 'PERCENT' ? subtotal * (appliedCoupon.value / 100) : appliedCoupon.value)
    : 0;
    
  const total = Math.max(0, subtotal - discount);

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    
    // Case-insensitive check
    const normalizedCode = couponCode.trim().toUpperCase();
    const coupon = coupons.find((c: any) => c.code.toUpperCase() === normalizedCode);
    
    if (coupon) {
      setAppliedCoupon(coupon);
    } else {
      alert('Invalid coupon code. Try WELCOME10 or TEACHER20');
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
      setAppliedCoupon(null);
      setCouponCode('');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await placeOrder({
        address: formData.deliveryMethod === 'pickup' ? 'Store Pickup' : formData.address,
        payment: formData.payment,
        couponCode: appliedCoupon?.code,
        deliveryMethod: formData.deliveryMethod
      });
      setIsCheckoutOpen(false);
      navigate('/profile'); // Go to order history
    } catch (err) {
      alert('Failed to place order. Ensure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
        <Button onClick={() => navigate('/')}>Continue Shopping</Button>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start xl:gap-x-16">
      <section className="lg:col-span-7">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Shopping Cart</h1>
        <ul className="border-t border-b border-gray-200 divide-y divide-gray-200">
          {cart.map((item: any) => (
            <li key={item.id} className="flex py-6 sm:py-10">
              <div className="flex-shrink-0">
                <img src={item.image} alt={item.name} className="w-24 h-24 rounded-md object-center object-cover sm:w-32 sm:h-32" />
              </div>
              <div className="ml-4 flex-1 flex flex-col justify-between sm:ml-6">
                <div className="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 hover:text-gray-800">{item.name}</h3>
                    <p className="mt-1 text-sm text-gray-500">{item.category}</p>
                    <p className="mt-1 text-lg font-medium text-gray-900">৳{item.price.toFixed(2)}</p>
                  </div>
                  <div className="mt-4 sm:mt-0 sm:pr-9">
                    <div className="flex items-center space-x-2">
                       <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)} className="p-1 rounded-md hover:bg-gray-100"><Minus size={16} /></button>
                       <span className="text-gray-900 font-medium w-8 text-center">{item.quantity}</span>
                       <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="p-1 rounded-md hover:bg-gray-100"><Plus size={16} /></button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="absolute top-0 right-0 p-2 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Summary Section */}
      <section className="lg:col-span-5 mt-16 lg:mt-0 rounded-lg bg-gray-50 px-4 py-6 sm:p-6 lg:p-8">
        <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">Subtotal</p>
            <p className="text-sm font-medium text-gray-900">৳{subtotal.toFixed(2)}</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <input 
              type="text" 
              placeholder="Coupon code" 
              className="flex-1 rounded-md border-gray-300 shadow-sm px-3 py-2 text-sm border"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              disabled={!!appliedCoupon}
            />
            {appliedCoupon ? (
                <Button variant="outline" onClick={handleRemoveCoupon} className="text-red-600 border-red-200 hover:bg-red-50">Remove</Button>
            ) : (
                <Button variant="secondary" onClick={handleApplyCoupon}>Apply</Button>
            )}
          </div>

          {appliedCoupon && (
            <div className="flex items-center justify-between text-green-600 bg-green-50 p-2 rounded-md">
               <p className="text-sm font-medium">Discount Applied ({appliedCoupon.code})</p>
               <p className="text-sm font-bold">-৳{discount.toFixed(2)}</p>
            </div>
          )}

          <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
            <p className="text-base font-medium text-gray-900">Order Total</p>
            <p className="text-base font-medium text-gray-900">৳{total.toFixed(2)}</p>
          </div>
        </div>

        <div className="mt-6">
          <Button 
            className="w-full" 
            onClick={() => {
              if(!user) navigate('/login');
              else setIsCheckoutOpen(true);
            }}
          >
            Checkout
          </Button>
        </div>
      </section>

      {/* Checkout Modal */}
      <Modal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} title="Checkout">
         <form onSubmit={handlePlaceOrder} className="space-y-4">
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Delivery Method</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, deliveryMethod: 'delivery'})}
                  className={`flex items-center justify-center p-4 border rounded-lg ${formData.deliveryMethod === 'delivery' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200'}`}
                >
                  <Truck className="mr-2 h-5 w-5" /> Home Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, deliveryMethod: 'pickup'})}
                  className={`flex items-center justify-center p-4 border rounded-lg ${formData.deliveryMethod === 'pickup' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200'}`}
                >
                  <Store className="mr-2 h-5 w-5" /> Store Pickup
                </button>
              </div>
            </div>

            {formData.deliveryMethod === 'delivery' && (
                <Input 
                label="Shipping Address" 
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                required 
                />
            )}
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Payment Method</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, payment: 'card'})}
                  className={`flex items-center justify-center p-4 border rounded-lg ${formData.payment === 'card' ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-gray-200'}`}
                >
                  <CreditCard className="mr-2 h-5 w-5" /> Card
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, payment: 'cod'})}
                  className={`flex items-center justify-center p-4 border rounded-lg ${formData.payment === 'cod' ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-gray-200'}`}
                >
                  <Banknote className="mr-2 h-5 w-5" /> Cash
                </button>
              </div>
            </div>

            <div className="pt-4 border-t">
               <p className="text-sm text-gray-500 mb-4">Total to pay: <span className="font-bold text-gray-900">৳{total.toFixed(2)}</span></p>
               <Button type="submit" className="w-full" isLoading={loading}>Confirm Order</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
};
