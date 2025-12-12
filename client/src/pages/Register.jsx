import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { generateKeyPair } from '../utils/crypto';
import { Lock, Download, ArrowRight, ShieldCheck } from 'lucide-react';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [generatedKeys, setGeneratedKeys] = useState(null);
    const [step, setStep] = useState(1); // 1: Form, 2: Key Download
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            // 1. Generate Keys
            const keys = generateKeyPair();
            setGeneratedKeys(keys);

            // 2. Send Public Key to Server
            await axios.post('http://localhost:3000/api/auth/register', {
                username,
                password,
                publicKey: keys.publicKeyPem
            });

            // Auto-save Private Key for better UX
            localStorage.setItem('privateKey', keys.privateKeyPem);

            setStep(2);
        } catch (error) {
            console.error(error);
            alert('Error en el registro: ' + (error.response?.data?.message || error.message));
        }
    };

    const downloadPrivateKey = () => {
        const element = document.createElement("a");
        const file = new Blob([generatedKeys.privateKeyPem], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${username}_private_key.pem`;
        document.body.appendChild(element); // Required for this to work in FireFox
        element.click();

        // Cleanup
        document.body.removeChild(element);
        navigate('/login');
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black p-4">
            <div className="bg-gray-800 bg-opacity-50 backdrop-blur-xl p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">

                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-600 mb-4">
                        <Lock className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                        Bóveda Segura
                    </h2>
                    <p className="text-gray-400 mt-2">Crea tu identidad segura</p>
                </div>

                {step === 1 ? (
                    <form onSubmit={handleRegister} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Usuario</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all"
                                placeholder="Introduce tu usuario"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Contraseña</label>
                            <input
                                type="password"
                                required
                                className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-lg transform transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg flex items-center justify-center gap-2"
                        >
                            Generar ID y Registrar <ArrowRight className="w-4 h-4" />
                        </button>
                    </form>
                ) : (
                    <div className="text-center space-y-6 animate-in fade-in zoom-in duration-300">
                        <div className="bg-green-500/20 border border-green-500/50 p-4 rounded-xl">
                            <ShieldCheck className="w-12 h-12 text-green-400 mx-auto mb-2" />
                            <h3 className="text-lg font-semibold text-green-300">¡Registro Exitoso!</h3>
                            <p className="text-sm text-green-200/80">Tus llaves criptográficas han sido generadas.</p>
                        </div>

                        <div className="text-left text-sm text-gray-400 bg-gray-900/50 p-4 rounded-lg">
                            <p className="font-semibold text-yellow-400 mb-1">⚠️ Acción IMPORTANTE Requerida</p>
                            <p>Debes descargar tu <strong>Llave Privada</strong>. Necesitarás este archivo para firmar y encriptar secretos. Si la pierdes, no podrás crear datos válidos.</p>
                        </div>

                        <button
                            onClick={downloadPrivateKey}
                            className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 border border-gray-600 text-white font-bold rounded-lg transform transition-all hover:scale-[1.02] shadow-lg flex items-center justify-center gap-2 group"
                        >
                            <Download className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
                            Descargar Llave Privada (.pem)
                        </button>
                    </div>
                )}

                <div className="mt-6 text-center">
                    <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
                        ¿Ya tienes cuenta? <span className="text-purple-400">Inicia Sesión</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
