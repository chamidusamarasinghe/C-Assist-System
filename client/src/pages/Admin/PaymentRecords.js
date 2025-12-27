import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Dashboard/admin/Sidebar';
import Header from '../../components/Dashboard/admin/Header';
import PaymentSummary from '../../components/admin_pages/PaymentSummary';
import PaymentFilters from '../../components/admin_pages/PaymentFilters';
import PaymentTable from '../../components/admin_pages/PaymentTable';
import axios from 'axios';

const PaymentRecords = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({ totalAmount: 0, paidCount: 0, pendingCount: 0, pendingAmount: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', role: '', status: '', feeType: '' });
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/payments/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats({
        totalAmount: res.data.totalAmount || 0,
        paidCount: res.data.paidPayments || 0,
        pendingCount: res.data.pendingPayments || 0,
        pendingAmount: res.data.pendingAmount || 0
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filters.role) params.append('role', filters.role);
      if (filters.status) params.append('status', filters.status);
      if (filters.feeType) params.append('feeType', filters.feeType);
      
      const res = await axios.get(`${API_URL}/payments?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let data = res.data || [];
      
      // Client-side search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        data = data.filter(p => 
          p.user?.name?.toLowerCase().includes(searchLower) ||
          p.user?.email?.toLowerCase().includes(searchLower) ||
          p.user?.regNumber?.toLowerCase().includes(searchLower)
        );
      }
      
      setPayments(data);
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchPayments();
  }, [filters, API_URL]);

  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/payments/export/csv`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'payments_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export error:', err);
      alert('Failed to export CSV');
    }
  };

  const handleExportExcel = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/payments/export/excel`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'payments_report.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export error:', err);
      alert('Failed to export Excel');
    }
  };

  const handleView = (payment) => {
    setSelectedPayment(payment);
    setShowModal(true);
  };

  const handleUpdateStatus = async (paymentId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/payments/${paymentId}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchPayments();
      fetchStats();
      setShowModal(false);
      alert('Payment status updated successfully');
    } catch (err) {
      console.error('Update error:', err);
      alert('Failed to update payment status');
    }
  };

  const handleDelete = async (paymentId) => {
    if (!window.confirm('Are you sure you want to delete this payment record?')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/payments/${paymentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchPayments();
      fetchStats();
      setShowModal(false);
      alert('Payment deleted successfully');
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete payment');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6">
        <Header />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Payment Records</h1>
          <p className="text-sm text-gray-600">Monitor student and staff payments with status tracking</p>
        </div>
        
        <PaymentSummary stats={stats} />
        
        <PaymentFilters 
          filters={filters} 
          onChange={setFilters} 
          onExportCSV={handleExportCSV}
          onExportExcel={handleExportExcel}
        />
        
        <PaymentTable 
          items={payments} 
          loading={loading} 
          onView={handleView}
          onDelete={handleDelete}
        />
        
        {/* Payment Details Modal */}
        {showModal && selectedPayment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Payment Details</h2>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">User Name</p>
                    <p className="font-medium">{selectedPayment.user?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{selectedPayment.user?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Registration Number</p>
                    <p className="font-medium">{selectedPayment.user?.regNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="font-medium">{selectedPayment.role}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Fee Type</p>
                    <p className="font-medium">{selectedPayment.feeType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Amount</p>
                    <p className="font-medium text-lg">${selectedPayment.amount?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Payment Method</p>
                    <p className="font-medium">{selectedPayment.method || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      selectedPayment.status === 'Paid' ? 'bg-green-100 text-green-700' :
                      selectedPayment.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {selectedPayment.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Created At</p>
                    <p className="font-medium">{new Date(selectedPayment.createdAt).toLocaleString()}</p>
                  </div>
                  {selectedPayment.paidAt && (
                    <div>
                      <p className="text-sm text-gray-500">Paid At</p>
                      <p className="font-medium">{new Date(selectedPayment.paidAt).toLocaleString()}</p>
                    </div>
                  )}
                </div>
                
                {selectedPayment.description && (
                  <div>
                    <p className="text-sm text-gray-500">Description</p>
                    <p className="font-medium">{selectedPayment.description}</p>
                  </div>
                )}
                
                {selectedPayment.notes && (
                  <div>
                    <p className="text-sm text-gray-500">Admin Notes</p>
                    <p className="font-medium">{selectedPayment.notes}</p>
                  </div>
                )}
              </div>
              
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => handleUpdateStatus(selectedPayment._id, 'Paid')}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  disabled={selectedPayment.status === 'Paid'}
                >
                  Mark as Paid
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedPayment._id, 'Pending')}
                  className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
                  disabled={selectedPayment.status === 'Pending'}
                >
                  Mark as Pending
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedPayment._id, 'Failed')}
                  className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
                  disabled={selectedPayment.status === 'Failed'}
                >
                  Mark as Failed
                </button>
                <button
                  onClick={() => handleDelete(selectedPayment._id)}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Delete Payment
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PaymentRecords;
