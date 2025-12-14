import React, { useEffect, useState } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import { Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [missingReports, setMissingReports] = useState([]);
    const [foundReports, setFoundReports] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const username = localStorage.getItem('username') || 'Admin';
    const navigate = useNavigate();

    useEffect(() => {
        const checkRole = async () => {
            try {
                const res = await api.get('auth/role/');
                if (!res.data.is_admin) {
                    alert("Unauthorized access. Admins only.");
                    navigate('/dashboard');
                } else {
                    setIsAdmin(true);
                    fetchReports();
                }
            } catch (error) {
                console.error("Role check failed", error);
                navigate('/dashboard');
            }
        }

        const fetchReports = async () => {
            try {
                const missingRes = await api.get('missing/list/');
                const foundRes = await api.get('found/list/');
                setMissingReports(missingRes.data);
                setFoundReports(foundRes.data);
            } catch (error) {
                console.error('Error fetching reports:', error);
            }
        };

        checkRole();
    }, [navigate]);

    const handleDelete = async (type, id) => {
        if (!window.confirm("Are you sure you want to delete this report? This action cannot be undone.")) return;

        try {
            if (type === 'missing') {
                await api.delete(`missing/delete/${id}/`);
                setMissingReports(missingReports.filter(r => r.id !== id));
            } else {
                await api.delete(`found/delete/${id}/`);
                setFoundReports(foundReports.filter(r => r.id !== id));
            }
        } catch (error) {
            console.error("Delete failed", error);
            alert("Failed to delete report.");
        }
    }

    if (!isAdmin) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Checking access...</div>;

    const handleVerify = async (id) => {
        if (!window.confirm("Confirm this report as VERIFIED?")) return;
        try {
            await api.patch(`found/update/${id}/`, { status: "VERIFIED" });

            // Move from unconfirmed to verified locally
            const reportToMove = foundReports.find(r => r.id === id);
            if (reportToMove) {
                const updatedReport = { ...reportToMove, status: "VERIFIED" };
                setFoundReports(foundReports.map(r => r.id === id ? updatedReport : r));
            }
            alert("Report marked as verified!");
        } catch (error) {
            console.error("Verification failed", error);
            alert("Failed to verify report.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans pt-20 transition-colors duration-300">
            <Navbar />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-10 flex flex-col md:flex-row justify-between items-center gap-4 transition-colors">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-2 rounded-lg">
                                <span className="sr-only">Admin</span>
                                🛡️
                            </span>
                            Admin Dashboard <span className="text-gray-400 dark:text-gray-500 font-normal text-xl">- {username}</span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1 ml-14">Manage reports and content moderation</p>
                    </div>
                </div>

                <div className="space-y-16">
                    {/* Missing Reports Management */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 outline outline-4 outline-gray-50 dark:outline-gray-800/50 overflow-hidden transition-colors">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                📝 Manage Missing Reports
                                <span className="bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 text-xs px-2 py-0.5 rounded-full">{missingReports.length}</span>
                            </h2>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {missingReports.map((report) => (
                                    <div key={report.id} className="bg-white dark:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-600 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 ease-in-out group relative">
                                        <div className="absolute top-2 right-2 z-10">
                                            <button
                                                onClick={() => handleDelete('missing', report.id)}
                                                className="p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-600 hover:text-white transition-colors"
                                                title="Delete Report"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <img
                                            className="h-48 w-full object-cover rounded-t-xl cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
                                            src={report.image}
                                            alt={report.name}
                                            onClick={() => setSelectedImage(report.image)}
                                        />
                                        <div className="p-4">
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{report.name}</h3>
                                            <div className="space-y-1 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                                <p>Age: {report.age}</p>
                                                <p className="truncate">Loc: {report.location_last_seen}</p>
                                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 pt-2 border-t border-gray-100 dark:border-gray-600 text-right">Reporter: <span className="text-blue-600 dark:text-blue-400">{report.reporter_name}</span></p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {missingReports.length === 0 && <p className="text-gray-400 italic col-span-full text-center py-8">No missing reports.</p>}
                            </div>
                        </div>
                    </div>

                    {/* Verified Reports Management */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-green-100 dark:border-green-800 outline outline-4 outline-green-50 dark:outline-green-900/20 overflow-hidden transition-colors">
                        <div className="p-6 border-b border-green-50 dark:border-green-800 flex justify-between items-center bg-green-50/50 dark:bg-green-900/30">
                            <h2 className="text-xl font-bold text-green-900 dark:text-green-400 flex items-center gap-2">
                                ✅ Manage Verified Matches
                                <span className="bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-200 text-xs px-2 py-0.5 rounded-full">
                                    {foundReports.filter(r => r.status === 'VERIFIED' || r.name).length}
                                </span>
                            </h2>
                        </div>

                        <div className="p-6">
                            {foundReports.filter(r => r.status === 'VERIFIED' || r.name).length === 0 ? (
                                <p className="text-gray-500 dark:text-gray-400 italic text-center py-8">No verified matches yet.</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {foundReports.filter(r => r.status === 'VERIFIED' || r.name).map((report) => (
                                        <div key={report.id} className="bg-white dark:bg-gray-700 rounded-xl border border-green-100 dark:border-green-800 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 ease-in-out relative">
                                            <div className="absolute top-2 right-2 z-10">
                                                <button
                                                    onClick={() => handleDelete('found', report.id)}
                                                    className="p-2 bg-white/90 dark:bg-gray-800/90 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-colors shadow-sm"
                                                    title="Delete Report"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                            <img
                                                className="h-48 w-full object-cover rounded-t-xl cursor-pointer"
                                                src={report.image}
                                                alt={report.name}
                                                onClick={() => setSelectedImage(report.image)}
                                            />
                                            <div className="p-4 bg-gradient-to-b from-white to-green-50/20 dark:from-gray-700 dark:to-green-900/20 rounded-b-xl">
                                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{report.name}</h3>
                                                <span className="inline-block mt-1 px-2 py-0.5 text-xs font-bold text-green-700 bg-green-100 dark:bg-green-900/50 dark:text-green-300 rounded-full mb-3">VERIFIED MATCH</span>

                                                <div className="space-y-2 text-xs text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 p-2 rounded-lg border border-gray-100 dark:border-gray-600">
                                                    <div className="flex justify-between border-b border-gray-50 dark:border-gray-700 pb-1">
                                                        <span>Missing Rep:</span>
                                                        <span className="font-medium text-gray-800 dark:text-gray-200">{report.missing_reporter_name || 'Unknown'}</span>
                                                    </div>
                                                    <div className="flex justify-between border-b border-gray-50 dark:border-gray-700 pb-1">
                                                        <span>Location:</span>
                                                        <span className="font-medium text-gray-800 dark:text-gray-200">{report.location_found}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Found Rep:</span>
                                                        <span className="font-medium text-gray-800 dark:text-gray-200">{report.reporter_name}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Unconfirmed Reports Management */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-yellow-100 dark:border-yellow-800 outline outline-4 outline-yellow-50 dark:outline-yellow-900/20 overflow-hidden transition-colors">
                        <div className="p-6 border-b border-yellow-50 dark:border-yellow-800 flex justify-between items-center bg-yellow-50/50 dark:bg-yellow-900/30">
                            <h2 className="text-xl font-bold text-yellow-900 dark:text-yellow-400 flex items-center gap-2">
                                ⚠️ Manage Unconfirmed Reports
                                <span className="bg-yellow-100 dark:bg-yellow-800 text-yellow-700 dark:text-yellow-200 text-xs px-2 py-0.5 rounded-full">
                                    {foundReports.filter(r => r.status !== 'VERIFIED' && !r.name).length}
                                </span>
                            </h2>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {foundReports.filter(r => r.status !== 'VERIFIED' && !r.name).map((report) => (
                                    <div key={report.id} className="bg-white dark:bg-gray-700 rounded-xl border border-yellow-100 dark:border-yellow-800 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 ease-in-out relative">
                                        <div className="absolute top-2 right-2 z-10 flex gap-2">
                                            <button
                                                onClick={() => handleVerify(report.id)}
                                                className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-600 hover:text-white transition-colors shadow-sm"
                                                title="Confirm Match"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check"><path d="M20 6 9 17l-5-5" /></svg>
                                            </button>
                                            <button
                                                onClick={() => handleDelete('found', report.id)}
                                                className="p-2 bg-white/90 dark:bg-gray-800/90 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-colors shadow-sm"
                                                title="Delete Report"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <img
                                            className="h-48 w-full object-cover rounded-t-xl cursor-pointer"
                                            src={report.image}
                                            alt="Found person"
                                            onClick={() => setSelectedImage(report.image)}
                                        />
                                        <div className="p-4">
                                            <span className="inline-block px-2 py-0.5 text-xs font-bold text-yellow-800 bg-yellow-100 dark:bg-yellow-900/50 dark:text-yellow-300 rounded-full mb-2">UNCONFIRMED</span>
                                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 italic">"{report.description}"</p>
                                            <div className="text-xs text-gray-400 dark:text-gray-500 pt-2 border-t border-gray-50 dark:border-gray-600 flex justify-between">
                                                <span>Loc: {report.location_found}</span>
                                                <span>{report.reporter_name}</span>
                                            </div>
                                        </div>

                                        {/* Action Footer for Admin */}
                                        <div className="px-4 pb-4">
                                            <button
                                                onClick={() => handleVerify(report.id)}
                                                className="w-full py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                            >
                                                <span>Confirm Match</span>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {foundReports.filter(r => r.status !== 'VERIFIED' && !r.name).length === 0 && (
                                    <p className="text-gray-400 italic col-span-full text-center py-8">No unconfirmed reports.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Reuse Image Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="relative max-w-5xl w-full flex flex-col items-center">
                        <button
                            className="absolute -top-12 right-0 text-white hover:text-gray-300"
                            onClick={() => setSelectedImage(null)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <img
                            src={selectedImage}
                            alt="Full view"
                            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
