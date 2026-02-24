import { Link } from 'react-router-dom';
import { ShoppingCart, Package, User, LogOut, Search } from 'lucide-react';

const Navbar = () => {
    const token = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    return (
        <nav className="bg-[#0f172a]/80 border-b border-gray-800 p-4 sticky top-0 z-50 backdrop-blur-xl">
            <div className="container mx-auto flex justify-between items-center gap-8">
                {/* Logo */}
                <Link to="/" className="text-2xl font-black flex items-center gap-2 group whitespace-nowrap">
                    <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:rotate-6 transition-transform">
                        <ShoppingCart size={20} />
                    </div>
                    <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        NEO<span className="text-blue-500">MARKET</span>
                    </span>
                </Link>

                {/* Search Bar - Aesthetic only for now */}
                <div className="hidden lg:flex flex-grow max-w-md relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search for tech & fashion..."
                        className="w-full bg-gray-900/50 border border-gray-800 rounded-full py-2 pl-12 pr-4 text-sm focus:outline-none focus:border-blue-500/50 focus:bg-gray-900 transition-all"
                    />
                </div>

                {/* Nav Links */}
                <div className="flex items-center space-x-2">
                    {token ? (
                        <>
                            <Link to="/" className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-400 hover:text-white transition-colors">
                                Browse
                            </Link>
                            <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-400 hover:text-white transition-colors">
                                <Package size={18} />
                                <span className="hidden md:inline">Orders</span>
                            </Link>
                            <Link to="/cart" className="relative p-3 text-gray-400 hover:text-blue-400 transition-all hover:bg-blue-500/10 rounded-xl">
                                <ShoppingCart size={22} />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                            </Link>
                            <div className="w-px h-6 bg-gray-800 mx-2 hidden sm:block"></div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl text-sm font-black transition-all"
                            >
                                <LogOut size={18} />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-sm font-bold text-gray-400 hover:text-white transition-colors">
                                Login
                            </Link>
                            <Link
                                to="/signup"
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-black transition-all shadow-lg shadow-blue-500/25 active:scale-95"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
