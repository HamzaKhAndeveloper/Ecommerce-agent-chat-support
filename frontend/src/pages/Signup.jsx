import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Mail, Lock, Calendar, ArrowRight } from 'lucide-react';

const Signup = () => {
    const [formData, setFormData] = useState({ name: '', age: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await axios.post('http://localhost:8000/users/', {
                name: formData.name,
                age: parseInt(formData.age),
                email: formData.email,
                password: formData.password
            });
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.detail || 'Signup failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
            <div className="w-full max-w-lg animate-fade-in-up">
                <div className="bg-gray-900/50 backdrop-blur-xl p-10 rounded-[2.5rem] border border-gray-800 shadow-2xl relative overflow-hidden">
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-600/20 blur-[80px]"></div>
                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-600/20 blur-[80px]"></div>

                    <div className="relative z-10">
                        <header className="text-center mb-10">
                            <div className="w-16 h-16 bg-emerald-600/10 rounded-2xl flex items-center justify-center text-emerald-500 mx-auto mb-6">
                                <UserPlus size={32} />
                            </div>
                            <h2 className="text-3xl font-black mb-2 tracking-tight">Create Account</h2>
                            <p className="text-gray-500 font-medium">Join NeoMarket for premium tech & fashion.</p>
                        </header>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-4 rounded-2xl mb-6 text-center font-bold">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                                        <User size={14} /> Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full bg-gray-800/50 border border-gray-700/50 rounded-2xl px-5 py-4 focus:outline-none focus:border-emerald-500 focus:bg-gray-800/80 transition-all font-medium"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                                        <Calendar size={14} /> Age
                                    </label>
                                    <input
                                        type="number"
                                        name="age"
                                        value={formData.age}
                                        onChange={handleChange}
                                        required
                                        className="w-full bg-gray-800/50 border border-gray-700/50 rounded-2xl px-5 py-4 focus:outline-none focus:border-emerald-500 focus:bg-gray-800/80 transition-all font-medium"
                                        placeholder="25"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                                    <Mail size={14} /> Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray-800/50 border border-gray-700/50 rounded-2xl px-5 py-4 focus:outline-none focus:border-emerald-500 focus:bg-gray-800/80 transition-all font-medium"
                                    placeholder="john@example.com"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                                    <Lock size={14} /> Password
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray-800/50 border border-gray-700/50 rounded-2xl px-5 py-4 focus:outline-none focus:border-emerald-500 focus:bg-gray-800/80 transition-all font-medium"
                                    placeholder="••••••••"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 group mt-4"
                            >
                                {isLoading ? "Creating Account..." : "Join Now"}
                                {!isLoading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                            </button>
                        </form>

                        <div className="mt-10 text-center">
                            <p className="text-gray-500 font-medium">
                                Already a member?{' '}
                                <Link to="/login" className="text-emerald-500 hover:text-emerald-400 font-bold transition-colors">
                                    Sign in to your account
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
