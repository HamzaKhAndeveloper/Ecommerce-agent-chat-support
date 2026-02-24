import { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, ShoppingBag, CreditCard, ChevronRight, Phone, MapPin } from 'lucide-react';

const Cart = () => {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [ordering, setOrdering] = useState(false);

    const fetchCartItems = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;
            const response = await axios.get('http://localhost:8000/cart/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCartItems(response.data);
        } catch (error) {
            console.error("Error fetching cart items:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCartItems();
    }, []);

    const removeFromCart = async (id) => {
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:8000/cart/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchCartItems();
        } catch (error) {
            console.error("Error removing item:", error);
        }
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (!phone || !address) {
            alert("Please provide phone and address for delivery");
            return;
        }

        setOrdering(true);
        try {
            const token = localStorage.getItem("token");
            await axios.post('http://localhost:8000/cart/checkout', {
                phone: phone,
                address: address
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert("Order placed successfully! 🎊");
            setPhone("");
            setAddress("");
            fetchCartItems();
        } catch (error) {
            console.error("Checkout failed:", error);
            alert(error.response?.data?.detail || "Failed to place order");
        } finally {
            setOrdering(false);
        }
    };

    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 15 : 0;
    const total = subtotal + shipping;

    if (loading) return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0f172a] text-white py-12 px-6">
            <div className="container mx-auto max-w-6xl">
                <header className="mb-12">
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        <ShoppingBag className="text-purple-500" size={40} />
                        Your Cart
                    </h1>
                    <p className="text-gray-400">Review your items and complete your order.</p>
                </header>

                <div className="grid gap-3" style={{
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                }}>
                    {/* Items List */}
                    <div className="grid sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                        {cartItems.length === 0 ? (
                            <div className="bg-gray-900/50 rounded-3xl p-12 text-center border border-gray-800 md:col-span-5 lg:col-span-4">
                                <ShoppingBag size={64} className="mx-auto text-gray-700 mb-6" />
                                <h2 className="text-2xl font-bold mb-2">Cart is empty</h2>
                                <p className="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
                                <a href="/" className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-full font-bold transition-all">
                                    Start Shopping
                                </a>
                            </div>
                        ) : (
                            cartItems.map((item) => (
                                <div key={item.id} className="bg-gray-900/40 backdrop-blur-sm rounded-3xl p-6 border border-gray-800 flex flex-col md:flex-row gap-6 items-center group hover:border-purple-500/30 transition-all">
                                    <div className="w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0">
                                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-grow text-center md:text-left">
                                        <h3 className="text-xl font-bold mb-1">{item.name}</h3>
                                        <p className="text-gray-500 text-sm mb-4">Express Worldwide Shipping</p>
                                        <div className="flex items-center justify-center md:justify-start gap-4">
                                            <span className="text-purple-400 font-bold">${item.price}</span>
                                            <span className="text-gray-600">×</span>
                                            <span className="bg-gray-800 px-3 py-1 rounded-lg text-sm">{item.quantity}</span>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-center md:items-end gap-4">
                                        <span className="text-2xl font-black">${item.price * item.quantity}</span>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="text-gray-500 hover:text-red-500 transition-colors p-2"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Summary & Checkout */}
                    <div className="space-y-8" >
                        <div className="bg-gradient-to-br from-gray-900 to-black rounded-3xl p-8 border border-gray-800 shadow-2xl sticky top-24">
                            <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
                                <CreditCard className="text-purple-500" size={24} />
                                Summary
                            </h2>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-gray-400">
                                    <span>Subtotal</span>
                                    <span className="text-white font-medium">${subtotal}</span>
                                </div>
                                <div className="flex justify-between text-gray-400">
                                    <span>Shipping</span>
                                    <span className="text-white font-medium">${shipping}</span>
                                </div>
                                <div className="h-px bg-gray-800 my-4"></div>
                                <div className="flex justify-between items-end">
                                    <span className="text-lg font-bold">Total</span>
                                    <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                                        ${total}
                                    </span>
                                </div>
                            </div>

                            <form onSubmit={handleCheckout} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                        <Phone size={14} /> Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="+1 (555) 000-0000"
                                        className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 transition-all font-medium"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                        <MapPin size={14} /> Delivery Address
                                    </label>
                                    <textarea
                                        rows="3"
                                        placeholder="123 Street, City, Country"
                                        className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 transition-all font-medium resize-none"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        required
                                    />
                                </div>
                                <button
                                    disabled={cartItems.length === 0 || ordering}
                                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-purple-500/20 active:scale-95 group"
                                >
                                    {ordering ? "Processing..." : "Confirm & Pay"}
                                    {!ordering && <ChevronRight className="group-hover:translate-x-1 transition-transform" />}
                                </button>
                            </form>

                            <p className="text-center text-gray-500 text-xs mt-6">
                                Secure checkout with 256-bit SSL encryption.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
