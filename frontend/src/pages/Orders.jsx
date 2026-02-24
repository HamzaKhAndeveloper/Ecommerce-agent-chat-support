import { useEffect, useState } from 'react';
import axios from 'axios';
import { Package, Truck, Calendar, MapPin, Phone, Hash } from 'lucide-react';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;
                const response = await axios.get('http://localhost:8000/orders/', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrders(response.data);
            } catch (error) {
                console.error("Error fetching orders:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    if (loading) return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0f172a] text-white py-12 px-6">
            <div className="container mx-auto max-w-4xl">
                <header className="mb-12 flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                            <Package className="text-blue-500" size={40} />
                            Order History
                        </h1>
                        <p className="text-gray-400">Track and manage your recent purchases.</p>
                    </div>
                </header>

                <div className="space-y-6">
                    {orders.length === 0 ? (
                        <div className="bg-gray-900/50 rounded-3xl p-12 text-center border border-gray-800">
                            <Truck size={64} className="mx-auto text-gray-700 mb-6" />
                            <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
                            <p className="text-gray-500 mb-8">When you place an order, it will appear here.</p>
                            <a href="/" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-bold transition-all">
                                Go Shopping
                            </a>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <div key={order.id} className="bg-gray-900/40 backdrop-blur-sm rounded-3xl border border-gray-800 overflow-hidden hover:border-blue-500/30 transition-all">
                                <div className="p-6 bg-gray-800/20 border-b border-gray-800 flex flex-wrap justify-between items-center gap-4">
                                    <div className="flex items-center gap-6">
                                        <div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter mb-1 flex items-center gap-1">
                                                <Calendar size={12} /> Date Placed
                                            </p>
                                            <p className="font-bold">{new Date().toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter mb-1 flex items-center gap-1">
                                                <Hash size={12} /> Order ID
                                            </p>
                                            <p className="font-bold text-blue-400">#{order.id}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter mb-1">Total Amount</p>
                                        <p className="text-2xl font-black text-emerald-400">${order.total_price || 0}</p>
                                    </div>
                                </div>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="flex items-start gap-3">
                                            <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400">
                                                <MapPin size={18} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter mb-1">Shipping Address</p>
                                                <p className="text-sm leading-relaxed text-gray-300">{order.address || "Not specified"}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-purple-500/10 p-2 rounded-lg text-purple-400">
                                                <Phone size={18} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter mb-1">Contact Phone</p>
                                                <p className="text-sm text-gray-300">{order.phone || "Not specified"}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-gray-800/30 rounded-2xl p-4 border border-gray-700/50 flex flex-col justify-center items-center text-center">
                                        <div className="mb-3">
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${order.status === 'Delivered'
                                                    ? 'bg-emerald-500/10 text-emerald-500'
                                                    : 'bg-orange-500/10 text-orange-500'
                                                }`}>
                                                ● {order.status}
                                            </span>
                                        </div>
                                        <p className="text-gray-500 text-xs">Expected delivery in 3-5 business days</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Orders;
