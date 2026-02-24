import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home.jsx'; // Assuming single exports for consistency
import Orders from './pages/Orders.jsx';
import Cart from './pages/Cart.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import './App.css'; // Global styles or overrides

import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';

function App() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-gray-900 text-white font-sans overflow-x-hidden selection:bg-blue-500/30 selection:text-blue-100 antialiased">
        <Navbar />

        <main className="pb-20">
          <Routes>
            <Route path="/" element={<Home toggleChat={() => setChatOpen(!chatOpen)} />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </main>

        <ChatWidget isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      </div>
    </Router>
  );
}

export default App;
