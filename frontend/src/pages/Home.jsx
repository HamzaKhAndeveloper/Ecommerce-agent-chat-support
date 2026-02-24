import { useEffect, useState } from 'react';
import axios from 'axios';
import { ShoppingCart, Star, Filter, MessageCircle } from 'lucide-react';

const Home = ({ toggleChat }) => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [categories, setCategories] = useState(['All']);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get('http://localhost:8000/products');
                setProducts(response.data);
                setFilteredProducts(response.data);

                // Extract unique categories
                const cats = ['All', ...new Set(response.data.map(p => p.category))];
                setCategories(cats);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    useEffect(() => {
        if (selectedCategory === 'All') {
            setFilteredProducts(products);
        } else {
            setFilteredProducts(products.filter(p => p.category === selectedCategory));
        }
    }, [selectedCategory, products]);

    const addToCart = async (product) => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login to add items to cart");
            return;
        }

        try {
            await axios.post('http://localhost:8000/cart', {
                name: product.name,
                price: product.price,
                image_url: product.image_url,
                product_id: product.id,
                quantity: 1
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            alert("Item added to cart ✨");
        } catch (error) {
            if (error.response.status === 401) {
                alert("Please login to add items to cart");
                localStorage.removeItem('token');
                window.location.href = '/login';
                return;
            }
            console.error("Error adding item to cart:", error);
            alert("Failed to add item to cart");
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0f172a] text-white">
            {/* Hero Section */}
            <div className="relative h-[400px] overflow-hidden flex items-center justify-center text-center px-6">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1500&q=80"
                        alt="Hero"
                        className="w-full h-full object-cover opacity-30"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0f172a]"></div>
                </div>

                <div className="relative z-10 max-w-3xl animate-fade-in-up">
                    <h1 className="text-5xl md:text-6xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
                        Elevate Your Lifestyle
                    </h1>
                    <p className="text-xl text-gray-300 mb-8 italic">
                        Discover curated tech and fashion for the modern era.
                    </p>
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 shadow-lg shadow-blue-500/20">
                        Shop Collection
                    </button>
                </div>
            </div>

            <div className="container mx-auto px-6 py-12">
                {/* Category Filter */}
                <div className="flex flex-wrap items-center gap-4 mb-12">
                    <div className="flex items-center gap-2 text-gray-400 mr-4">
                        <Filter size={20} />
                        <span className="font-semibold">Filter:</span>
                    </div>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-6 py-2 rounded-full font-medium transition-all ${selectedCategory === cat
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40'
                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <h2 className="text-3xl font-bold mb-10 flex items-center gap-3">
                    <span className="w-8 h-1 bg-blue-500 rounded-full"></span>
                    {selectedCategory === 'All' ? 'Our Products' : selectedCategory}
                </h2>

                <div className="grid gap-3" style={{
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                }}>
                    {filteredProducts.length === 0 ? (
                        <div className="col-span-full py-20 text-center">
                            <p className="text-gray-500 text-xl">No products found in this category.</p>
                        </div>
                    ) : (
                        filteredProducts.map((product) => (
                            <div key={product.id} className="group bg-gray-900/50 backdrop-blur-sm rounded-xl overflow-hidden border border-gray-800 hover:border-blue-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1">
                                <div className="relative aspect-square overflow-hidden bg-gray-800">

                                    <img
                                        src={product.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80"}
                                        alt={product.name}
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-blue-400 border border-blue-500/30">
                                        {product.category}
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                        <button
                                            onClick={() => addToCart(product)}
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                                        >
                                            <ShoppingCart size={14} /> Add to Cart
                                        </button>
                                    </div>
                                </div>
                                <div className="p-3">
                                    <div className="flex items-center gap-0.5 mb-1">
                                        {[1, 2, 3, 4, 5].map(i => <Star key={i} size={10} className="fill-yellow-500 text-yellow-500" />)}
                                        <span className="text-[10px] text-gray-500 ml-1">(4.9)</span>
                                    </div>
                                    <h3 className="text-sm font-bold mb-1 group-hover:text-blue-400 transition-colors truncate">{product.name}</h3>
                                    <p className="text-gray-500 text-[11px] mb-2 line-clamp-1 leading-tight">{product.description || "Premium quality product."}</p>
                                    <div className="flex justify-between items-center">
                                        <span className="text-base font-black text-white">
                                            <span className="text-[10px] font-normal text-gray-500 mr-0.5">$</span>
                                            {product.price}
                                        </span>
                                        <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">Stock</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Floating Chat Button */}
            <button
                onClick={toggleChat}
                className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-blue-500/40 hover:scale-110 active:scale-95 transition-all z-40 group"
            >
                <div className="absolute -top-12 right-0 bg-white text-gray-900 px-4 py-2 rounded-xl text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-xl">
                    Need help? Chat with AI 🤖
                </div>
                <MessageCircle size={28} />
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 border-2 border-[#0f172a] rounded-full"></span>
            </button>
        </div>
    );
};

export default Home;
