import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import api from '../api';
import Navbar from '../components/Navbar';
import { Camera, CheckCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LiveIdentification = () => {
    const webcamRef = useRef(null);
    const [scanning, setScanning] = useState(true);
    const [matchResult, setMatchResult] = useState(null);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const capture = useCallback(async () => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            if (imageSrc) {
                try {
                    const response = await api.post('live-identify/', { image: imageSrc });
                    if (response.data.match) {
                        setMatchResult(response.data);
                        setScanning(false); // Stop scanning on match
                    }
                } catch (err) {
                    console.error("Identification error", err);
                    // Don't set global error to avoid stopping scan on transient network errors
                }
            }
        }
    }, [webcamRef]);

    useEffect(() => {
        let interval;
        if (scanning) {
            interval = setInterval(() => {
                capture();
            }, 3000); // Scan every 3 seconds
        }
        return () => clearInterval(interval);
    }, [scanning, capture]);

    const handleResumeScanning = () => {
        setMatchResult(null);
        setScanning(true);
    };

    const handleMarkFound = async () => {
        if (!matchResult) return;
        try {
            await api.post('mark-identified/', { missing_id: matchResult.report.id });
            alert("Person marked as found successfully!");
            navigate('/dashboard'); // Or navigate to found list
        } catch (err) {
            console.error("Error marking as found:", err);
            alert("Failed to mark as found.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col pt-20">
            <Navbar />

            <div className="flex-grow flex flex-col items-center justify-center p-4">
                <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-800">
                    <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        className="w-full h-full object-cover"
                        videoConstraints={{ facingMode: "user" }}
                    />

                    {/* Overlay UI */}
                    <div className="absolute top-4 left-4 z-10">
                        <div className={`flex items-center space-x-2 px-4 py-2 rounded-full ${scanning ? 'bg-red-500/80 animate-pulse' : 'bg-gray-700/80'}`}>
                            <Camera className="w-5 h-5 text-white" />
                            <span className="text-white font-medium text-sm">
                                {scanning ? 'SCANNING LIVE FEED...' : 'SCANNING PAUSED'}
                            </span>
                        </div>
                    </div>

                    {/* Scanning Grid Animation (Overlay) */}
                    {scanning && (
                        <div className="absolute inset-0 pointer-events-none opacity-30">
                            <div className="w-full h-full border-2 border-green-500/50 relative">
                                <div className="absolute top-0 left-0 w-full h-1 bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.8)] animate-[scan_3s_linear_infinite]"></div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Match Result Popup */}
                {matchResult && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden transform transition-all scale-100">
                            <div className="bg-green-600 p-6 text-center">
                                <CheckCircle className="w-16 h-16 text-white mx-auto mb-2" />
                                <h2 className="text-3xl font-extrabold text-white tracking-wider">IDENTIFIED!</h2>
                            </div>

                            <div className="p-6">
                                <div className="flex flex-col sm:flex-row gap-6">
                                    <div className="flex-shrink-0 mx-auto sm:mx-0">
                                        <img
                                            src={`http://127.0.0.1:8000${matchResult.report.image}`}
                                            alt={matchResult.report.name}
                                            className="w-32 h-32 rounded-xl object-cover border-4 border-green-100 shadow-lg"
                                        />
                                    </div>
                                    <div className="flex-grow text-center sm:text-left">
                                        <h3 className="text-2xl font-bold text-gray-900 mb-1">{matchResult.report.name}</h3>
                                        <p className="text-sm text-gray-500 mb-4">Confidence: {(matchResult.confidence * 100).toFixed(1)}%</p>

                                        <div className="space-y-2 text-left bg-gray-50 p-3 rounded-lg border border-gray-100">
                                            <p className="text-sm"><span className="font-semibold text-gray-700">Age:</span> {matchResult.report.age}</p>
                                            <p className="text-sm"><span className="font-semibold text-gray-700">Last Seen:</span> {matchResult.report.location_last_seen}</p>
                                            <p className="text-sm"><span className="font-semibold text-gray-700">Contact:</span> {matchResult.report.contact_info}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
                                    <p className="italic">"{matchResult.report.description}"</p>
                                </div>
                            </div>

                            <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row gap-3 justify-end">
                                <button
                                    onClick={handleMarkFound}
                                    className="w-full sm:w-auto bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors shadow-md"
                                >
                                    Confirm & Mark as Found
                                </button>
                                <button
                                    onClick={handleResumeScanning}
                                    className="w-full sm:w-auto bg-gray-200 text-gray-800 px-6 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors shadow-md"
                                >
                                    Continue Scanning
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes scan {
                    0% { top: 0%; }
                    100% { top: 100%; }
                }
            `}</style>
        </div>
    );
};

export default LiveIdentification;
