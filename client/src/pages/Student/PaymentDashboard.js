import React, { useEffect, useState } from 'react';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';
import FeeSummary from '../../components/Dashboard/student/FeeSummary';
import CurrentDueCard from '../../components/Dashboard/student/CurrentDueCard';
import PaymentHistory from '../../components/Dashboard/student/PaymentHistory';
import PaymentCart from '../../components/payments/PaymentCart';
import PaymentCheckout from '../../components/payments/PaymentCheckout';

const PaymentDashboard = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const totals = payments.reduce((acc, p) => {
    acc.total += p.amount || 0;
    if (p.status === 'Paid') acc.paid += p.amount || 0;
    return acc;
  }, { total: 0, paid: 0 });

  const nextDue = payments.find(p => p.status !== 'Paid');

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/payments/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load payments');
      const data = await res.json();
      setPayments(data || []);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handlePay = async ({ method, feeType, amount, description }) => {
    try {
      setMessage('');
      const token = localStorage.getItem('token');
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ method, feeType, amount, description })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Payment failed');
      }
      await fetchPayments();
      setMessage('✅ Payment recorded');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage('❌ ' + err.message);
    }
  };

  const handleReceipt = (item) => {
    const token = localStorage.getItem('token');
    window.open(`/api/payments/${item._id}/receipt?token=${token}`, '_blank');
  };

  const handleAddToCart = (item) => {
    setCartItems([...cartItems, { ...item, id: Date.now() }]);
  };

  const handleRemoveFromCart = (index) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const handleCheckout = async (items) => {
    try {
      setCheckoutLoading(true);
      setMessage('');
      const token = localStorage.getItem('token');

      // Process each item in cart
      for (const item of items) {
        const res = await fetch('/api/payments', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            feeType: item.feeType,
            amount: item.amount,
            description: item.description,
            method: 'Card' // Default to Card for cart checkout
          })
        });
        if (!res.ok) throw new Error('Payment failed');
      }

      await fetchPayments();
      setCartItems([]);
      setShowCheckout(false);
      setMessage('✅ All payments recorded successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('❌ ' + err.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Fee Payments</h1>
            <p className="text-sm text-gray-600">Manage your payments and view history</p>
          </div>

          {message && (
            <div className={`p-3 rounded ${message.startsWith('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}

          <FeeSummary totals={totals} />
          {!loading && <CurrentDueCard nextDue={nextDue} onPay={handlePay} />}

          {/* Payment Cart Section */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <PaymentCart
                items={cartItems}
                onAddItem={handleAddToCart}
                onRemoveItem={handleRemoveFromCart}
                onCheckout={() => setShowCheckout(true)}
                loading={checkoutLoading}
              />
            </div>
            <div>
              <PaymentHistory items={payments} onReceipt={handleReceipt} />
            </div>
          </div>

          {/* Payment Checkout Modal */}
          {showCheckout && (
            <PaymentCheckout
              payment={cartItems.length > 0 ? { 
                feeType: cartItems.map(i => i.feeType).join(', '),
                description: cartItems.map(i => i.description).join(', '),
                amount: cartItems.reduce((sum, i) => sum + i.amount, 0)
              } : null}
              onClose={() => setShowCheckout(false)}
              onSubmit={() => handleCheckout(cartItems)}
              loading={checkoutLoading}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default PaymentDashboard;
