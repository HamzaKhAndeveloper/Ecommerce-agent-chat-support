import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, X, Bot, User, Image as ImageIcon } from 'lucide-react';

const ChatWidget = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hello! I am your AI assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [imageDataUrl, setImageDataUrl] = useState(null);
    const [imageFileName, setImageFileName] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            setImageDataUrl(null);
            setImageFileName('');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setImageDataUrl(reader.result);
            setImageFileName(file.name);
        };
        reader.readAsDataURL(file);
    };

    const clearImage = () => {
        setImageDataUrl(null);
        setImageFileName('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const sendMessage = async () => {
        const trimmed = input.trim();
        if (!trimmed && !imageDataUrl) return;

        const selectedImage = imageDataUrl;
        const userContent = trimmed ? trimmed : '[Image]';
        const userMessage = { role: 'user', content: userContent, imagePreview: selectedImage };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setImageDataUrl(null);
        setImageFileName('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        setLoading(true);

        try {
            const payload = {};
            if (trimmed) payload.message = trimmed;
            if (selectedImage) payload.image = selectedImage;

            const response = await axios.post('http://localhost:8000/chat/', payload, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });

            const botMessage = {
                role: 'assistant',
                content: response.data.message,
                imageUrls: response.data.image_urls || []
            };
            console.log(response.data);
            console.log(botMessage.content);
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-4 right-4 w-96 h-[500px] bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-in-right z-50 backdrop-blur-lg bg-opacity-95">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 flex justify-between items-center text-white">
                <div className="flex items-center gap-2">
                    <Bot size={24} />
                    <h3 className="font-bold">AI Support Agent</h3>
                </div>
                <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                    <X size={20} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-800/50">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div
                            className={`max-w-[80%] p-3 rounded-2xl ${msg.role === 'user'
                                ? 'bg-blue-600 text-white rounded-br-none'
                                : 'bg-gray-700 text-gray-200 rounded-bl-none'
                                } shadow-sm animate-fade-in`}
                        >
                            <div className="flex items-center gap-2 mb-1 opacity-70 text-xs">
                                {msg.role === 'assistant' ? <Bot size={12} /> : <User size={12} />}
                                <span>{msg.role === 'user' ? 'You' : 'Agent'}</span>
                            </div>
                            {msg.imagePreview && (
                                <img
                                    src={msg.imagePreview}
                                    alt="Uploaded"
                                    className="max-w-full max-h-56 object-contain rounded-lg border border-white/20 mb-2"
                                />
                            )}
                            {msg.imageUrls && msg.imageUrls.length > 0 && (
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    {msg.imageUrls.map((url, i) => (
                                        <img
                                            key={`${url}-${i}`}
                                            src={url}
                                            alt="Product"
                                            className="w-full h-28 object-cover rounded-lg border border-white/20"
                                        />
                                    ))}
                                </div>
                            )}
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-700 p-3 rounded-2xl rounded-bl-none animate-pulse flex items-center gap-2">
                            <Bot size={16} />
                            <span className="text-gray-400 text-sm">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-gray-900 border-t border-gray-800 flex flex-col gap-2">
                {imageDataUrl && (
                    <div className="flex items-center gap-3">
                        <img
                            src={imageDataUrl}
                            alt="Preview"
                            className="w-16 h-16 object-cover rounded-lg border border-gray-700"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-300 truncate">{imageFileName || 'Selected image'}</p>
                        </div>
                        <button
                            type="button"
                            onClick={clearImage}
                            className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-xl transition-colors border border-gray-700"
                            disabled={loading}
                            title="Remove image"
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                <div className="flex gap-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        disabled={loading}
                        className="hidden"
                        id="chat-image-input"
                    />
                    <label
                        htmlFor="chat-image-input"
                        className="flex items-center justify-center bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-xl transition-colors border border-gray-700 cursor-pointer"
                        title="Upload image"
                    >
                        <ImageIcon size={20} />
                    </label>

                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Ask me anything..."
                        className="flex-1 bg-gray-800 text-white rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-700 placeholder-gray-500"
                        disabled={loading}
                    />
                    <button
                        onClick={sendMessage}
                        disabled={loading || (!input.trim() && !imageDataUrl)}
                        className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-xl transition-all active:scale-95"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatWidget;
