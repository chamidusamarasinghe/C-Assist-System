import React, { useState } from 'react';
import { FaShoppingCart, FaPlus, FaTimes } from 'react-icons/fa';

const PaymentCart = ({ onAddItem, onRemoveItem, items, onCheckout, loading }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ feeType: 'Annual', amount: '', description: '' });

  const totalAmount = items.reduce((sum, item) => sum + (item.amount || 0), 0);

  const handleAddItem = () => {
    if (!newItem.amount || newItem.amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    onAddItem({
      feeType: newItem.feeType,
      amount: parseFloat(newItem.amount),
      description: newItem.description || `${newItem.feeType} Fee`
    });
    setNewItem({ feeType: 'Annual', amount: '', description: '' });
    setShowAddForm(false);
  };

  return (
    <div className="bg-white p-6 rounded shadow space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <FaShoppingCart /> Cart ({items.length})
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
        >
          <FaPlus /> Add Fee
        </button>
      </div>

      {/* Add Item Form */}
      {showAddForm && (
        <div className="bg-gray-50 p-4 rounded space-y-3 border border-gray-200">
          <div className="grid md:grid-cols-3 gap-3">
            <select
              value={newItem.feeType}
              onChange={(e) => setNewItem({ ...newItem, feeType: e.target.value })}
              className="border p-2 rounded text-sm"
            >
              <option value="Annual">Annual Fee</option>
              <option value="Resit">Resit Exam Fee</option>
              <option value="Medical">Medical Certificate Fee</option>
            </select>
            <input
              type="number"
              placeholder="Amount ($)"
              value={newItem.amount}
              onChange={(e) => setNewItem({ ...newItem, amount: e.target.value })}
              className="border p-2 rounded text-sm"
              step="0.01"
              min="0"
            />
            <input
              type="text"
              placeholder="Description"
              value={newItem.description}
              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              className="border p-2 rounded text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAddItem}
              className="flex-1 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
            >
              Add to Cart
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 bg-gray-400 text-white px-3 py-1 rounded text-sm hover:bg-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Cart Items */}
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-6">Cart is empty</p>
        ) : (
          items.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded border">
              <div className="flex-1">
                <p className="font-medium text-gray-800">{item.feeType}</p>
                <p className="text-sm text-gray-600">{item.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-semibold text-gray-800">${item.amount?.toLocaleString()}</p>
                <button
                  onClick={() => onRemoveItem(index)}
                  className="text-red-600 hover:text-red-800"
                  title="Remove"
                >
                  <FaTimes />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Total */}
      {items.length > 0 && (
        <div className="border-t pt-4 space-y-3">
          <div className="flex justify-between items-center text-lg">
            <span className="font-semibold">Total:</span>
            <span className="text-2xl font-bold text-blue-600">${totalAmount.toLocaleString()}</span>
          </div>
          <button
            onClick={() => onCheckout(items)}
            disabled={loading || items.length === 0}
            className="w-full bg-blue-600 text-white px-4 py-3 rounded font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : 'Proceed to Checkout'}
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentCart;
