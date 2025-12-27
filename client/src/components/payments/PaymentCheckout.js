import React, { useState } from 'react';
import { FaCreditCard, FaLock, FaTimes } from 'react-icons/fa';

const PaymentCheckout = ({ payment, onClose, onSubmit, loading }) => {
  const [form, setForm] = useState({
    method: 'Card',
    cardNumber: '',
    cardName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    bankName: '',
    upiId: '',
    notes: ''
  });

  const [error, setError] = useState('');

  if (!payment) return null;

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const validateForm = () => {
    if (form.method === 'Card') {
      if (!form.cardNumber || form.cardNumber.length < 16) return 'Valid card number required';
      if (!form.cardName) return 'Cardholder name required';
      if (!form.expiryMonth || !form.expiryYear) return 'Expiry date required';
      if (!form.cvv || form.cvv.length < 3) return 'Valid CVV required';
    } else if (form.method === 'Bank') {
      if (!form.bankName) return 'Bank name required';
    } else if (form.method === 'UPI') {
      if (!form.upiId) return 'Valid UPI ID required';
    }
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-800">Complete Payment</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <FaTimes size={24} />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Order Summary */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Order Summary</h3>
            <div className="bg-gray-50 p-4 rounded space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Fee Type:</span>
                <span className="font-semibold">{payment.feeType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Description:</span>
                <span className="font-semibold">{payment.description || '-'}</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-lg">
                <span className="font-semibold text-gray-800">Amount:</span>
                <span className="font-bold text-blue-600">${payment.amount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Currency:</span>
                <span>{payment.currency || 'USD'}</span>
              </div>
            </div>

            {/* Security Badge */}
            <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded">
              <FaLock />
              <span className="text-sm">Secure payment powered by SSL encryption</span>
            </div>
          </div>

          {/* Payment Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-100 text-red-700 p-3 rounded text-sm">{error}</div>
            )}

            {/* Payment Method Tabs */}
            <div className="flex gap-2 border-b">
              {['Card', 'Bank', 'UPI'].map(method => (
                <button
                  key={method}
                  type="button"
                  onClick={() => handleChange('method', method)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 ${
                    form.method === method
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>

            {/* Card Payment */}
            {form.method === 'Card' && (
              <div className="space-y-3">
                <div className="relative">
                  <FaCreditCard className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={form.cardNumber}
                    onChange={(e) => handleChange('cardNumber', e.target.value.replace(/\D/g, '').slice(0, 16))}
                    className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                    maxLength="16"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Cardholder Name"
                  value={form.cardName}
                  onChange={(e) => handleChange('cardName', e.target.value)}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={form.expiryMonth}
                    onChange={(e) => handleChange('expiryMonth', e.target.value)}
                    className="border rounded focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Month</option>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i} value={String(i + 1).padStart(2, '0')}>
                        {String(i + 1).padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                  <select
                    value={form.expiryYear}
                    onChange={(e) => handleChange('expiryYear', e.target.value)}
                    className="border rounded focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Year</option>
                    {Array.from({ length: 10 }, (_, i) => {
                      const year = new Date().getFullYear() + i;
                      return (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      );
                    })}
                  </select>
                  <input
                    type="text"
                    placeholder="CVV"
                    value={form.cvv}
                    onChange={(e) => handleChange('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))}
                    className="border rounded focus:outline-none focus:border-blue-500"
                    maxLength="3"
                  />
                </div>
              </div>
            )}

            {/* Bank Payment */}
            {form.method === 'Bank' && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Bank Name"
                  value={form.bankName}
                  onChange={(e) => handleChange('bankName', e.target.value)}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                />
                <div className="bg-blue-50 p-3 rounded text-sm text-gray-700">
                  <p className="font-semibold mb-2">Bank Transfer Details:</p>
                  <p>Bank: UniLMS Educational Institute</p>
                  <p>Account: 123456789</p>
                  <p>Reference: Use your Student ID</p>
                </div>
              </div>
            )}

            {/* UPI Payment */}
            {form.method === 'UPI' && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="UPI ID (e.g., user@upi)"
                  value={form.upiId}
                  onChange={(e) => handleChange('upiId', e.target.value)}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            {/* Notes */}
            <textarea
              placeholder="Additional notes (optional)"
              value={form.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500 text-sm"
              rows="2"
            />

            {/* Agree to Terms */}
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" required className="rounded" />
              <span>I agree to the payment terms and conditions</span>
            </label>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 text-gray-700 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 font-medium flex items-center justify-center gap-2"
              >
                <FaLock size={16} />
                {loading ? 'Processing...' : `Pay $${payment.amount?.toLocaleString()}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentCheckout;
