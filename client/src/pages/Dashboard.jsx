import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Plus, LogOut, Lock, ShieldCheck, FileText, Database } from 'lucide-react';

const Dashboard = () => {
    const [secrets, setSecrets] = useState([]);
    const [username, setUsername] = useState(localStorage.getItem('username') || 'Usuario');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSecrets();
    }, []);

    const fetchSecrets = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/secrets', {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            setSecrets(res.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                handleLogout(); // Auto logout on auth error
            }
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = '/login';
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
            <header className="flex justify-between items-center mb-10 max-w-6xl mx-auto">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-900/50">
                            <Lock className="w-6 h-6 text-white" />
                        </div>
                        Bóveda de {username}
                    </h1>
                    <p className="text-gray-400 mt-1 ml-13 text-sm">Entorno Seguro Certificado (AES-256 + RSA-2048)</p>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
                >
                    <LogOut size={18} /> <span className="hidden sm:inline">Cerrar Sesión</span>
                </button>
            </header>

            <main className="max-w-6xl mx-auto">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
                    </div>
                ) : secrets.length === 0 ? (
                    <div className="text-center py-24 bg-gray-800/50 border border-gray-700/50 rounded-2xl backdrop-blur-sm animate-in fade-in zoom-in duration-500">
                        <div className="bg-gray-700/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Database className="w-10 h-10 text-gray-500" />
                        </div>
                        <h2 className="text-2xl font-semibold text-white mb-2">Tu Bóveda está vacía</h2>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">Comienza a proteger tu información confidencial utilizando encriptación de grado militar.</p>
                        <Link
                            to="/add-secret"
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition shadow-lg shadow-purple-900/30 font-medium"
                        >
                            <Plus size={20} /> Agregar Nuevo Secreto
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-end mb-6">
                            <Link
                                to="/add-secret"
                                className="inline-flex items-center gap-2 bg-purple-600 px-5 py-2.5 rounded-lg hover:bg-purple-700 transition shadow-md font-medium"
                            >
                                <Plus size={18} /> Agregar Secreto
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {secrets.map((secret) => (
                                <div key={secret.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-purple-500/50 transition duration-300 shadow-xl flex flex-col group">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="p-2 bg-purple-900/30 rounded-lg text-purple-400 group-hover:text-purple-300 transition-colors">
                                            <FileText size={20} />
                                        </div>
                                        <div className="flex items-center gap-1.5 px-2 py-1 bg-green-900/30 text-green-400 text-xs rounded-full font-medium border border-green-500/20">
                                            <ShieldCheck size={12} /> Verificado
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-semibold text-white mb-2">{secret.name}</h3>

                                    <div className="bg-gray-900/80 p-3 rounded-lg border border-gray-700/50 flex-1 overflow-auto max-h-32 mb-4 scrollbar-thin">
                                        <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono">{secret.content}</pre>
                                    </div>

                                    <div className="text-xs text-gray-500 flex justify-between items-center border-t border-gray-700/50 pt-4 mt-auto">
                                        <span>ID: {String(secret.id)}</span>
                                        <span title={new Date(secret.createdAt).toLocaleString()}>
                                            {new Date(secret.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
