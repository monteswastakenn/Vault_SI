import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, FileKey, Shield, CheckCircle } from 'lucide-react';
import { signData } from '../utils/crypto';

const AddSecret = () => {
    const [name, setName] = useState('');
    const [content, setContent] = useState('');
    const [privateKeyFile, setPrivateKeyFile] = useState(null);
    const [cachedKey, setCachedKey] = useState(null);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const key = localStorage.getItem('privateKey');
        if (key) {
            setCachedKey(key);
        }
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setPrivateKeyFile(e.target.files[0]);
            setCachedKey(null); // Clear cached preference if user uploads manually
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        let privateKeyPem = cachedKey;

        if (!privateKeyPem) {
            if (!privateKeyFile) {
                setError('Debes cargar tu Llave Privada (.pem) para firmar el secreto.');
                return;
            }
            try {
                privateKeyPem = await privateKeyFile.text();
            } catch (err) {
                setError('Error al leer el archivo de llave.');
                return;
            }
        }

        try {
            // 2. Sign Content (Client-Side)
            const signature = signData(content, privateKeyPem);

            // 3. Send to Server
            await axios.post('http://localhost:3000/api/secrets', {
                name,
                content,
                signature
            }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')} `
                }
            });

            navigate('/');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Error al guardar el secreto. Revisa tu llave privada.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 flex items-center justify-center">
            <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-2xl border border-gray-700">
                <div className="flex items-center gap-4 mb-6">
                    <Link to="/" className="p-2 bg-gray-700 rounded-full hover:bg-gray-600 transition">
                        <ArrowLeft size={20} />
                    </Link>
                    <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                        Nuevo Secreto Seguro
                    </h1>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500 text-red-200 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Título</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                            placeholder="Ej. Contraseña de Banco"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Contenido Secreto</label>
                        <textarea
                            required
                            rows="4"
                            className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                            placeholder="Escribe aquí tu información confidencial..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />
                    </div>

                    <div className="bg-purple-900/20 p-4 rounded-xl border border-purple-500/30">
                        <div className="flex items-start gap-4">
                            <Shield className="w-8 h-8 text-purple-400 mt-1" />
                            <div className="flex-1">
                                <h3 className="font-semibold text-purple-300 mb-1">Firma Digital</h3>

                                {cachedKey ? (
                                    <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-3 flex items-center gap-3">
                                        <CheckCircle className="text-green-400 w-5 h-5" />
                                        <div>
                                            <p className="text-sm font-medium text-green-300">Llave Privada Detectada</p>
                                            <p className="text-xs text-green-200/60">Se firmará automáticamente. No necesitas subir archivo.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <p className="text-xs text-purple-200/70 mb-3">
                                            Para garantizar que este secreto te pertenece, debes firmarlo con tu Llave Privada.
                                        </p>
                                        <label className="flex items-center justify-center w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 border border-gray-500 border-dashed rounded-lg cursor-pointer transition group">
                                            <div className="flex items-center gap-2 text-sm text-gray-300 group-hover:text-white">
                                                <FileKey size={18} />
                                                <span>{privateKeyFile ? privateKeyFile.name : 'Seleccionar archivo .pem'}</span>
                                            </div>
                                            <input
                                                type="file"
                                                accept=".pem"
                                                className="hidden"
                                                onChange={handleFileChange}
                                            />
                                        </label>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-lg shadow-lg transform transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
                    >
                        <Save size={20} /> Firmar y Guardar
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddSecret;
