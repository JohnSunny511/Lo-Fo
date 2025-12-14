import React, { useEffect, useState } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';

const Dashboard = () => {
    const [missingReports, setMissingReports] = useState([]);
    const [foundReports, setFoundReports] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);
    const username = localStorage.getItem('username') || 'User';

    useEffect(() => {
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
        fetchReports();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-900 dark:text-gray-100 pt-20 transition-colors duration-300">
            <Navbar />
            <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8">
                <div className="px-4 py-8 sm:px-0">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
                        <div>
                            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 mb-2">
                                {username}'s Dashboard
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 text-lg">Manage your reports and view matches.</p>
                        </div>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-4 py-2 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 shadow-sm border border-gray-200 dark:border-gray-700 transition-all text-sm font-medium flex items-center justify-center gap-2"
                        >
                            <span>Refresh Data</span>
                        </button>
                    </div>

                    {/* Missing Reports */}
                    <div className="mb-16">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="h-8 w-1 bg-red-500 rounded-full"></div>
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Active Missing Reports</h2>
                            <span className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold px-2.5 py-0.5 rounded-full">{missingReports.length}</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {missingReports.map((report) => (
                                <div key={report.id} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 ease-in-out border border-gray-100 dark:border-gray-700 group">
                                    <div className="relative h-64 overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-end p-4">
                                            <p className="text-white text-sm font-medium">Click to view full image</p>
                                        </div>
                                        <img
                                            className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
                                            src={report.image}
                                            alt={report.name}
                                            onClick={() => setSelectedImage(report.image)}
                                        />
                                    </div>
                                    <div className="p-5">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{report.name}</h3>
                                        <div className="space-y-1 mt-2 mb-4">
                                            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                                <span className="text-lg">🎂</span> Age: {report.age}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                                <span className="text-lg">📍</span> Last Seen: {report.location_last_seen}
                                            </p>
                                        </div>
                                        <div className="pt-3 border-t border-gray-50 dark:border-gray-700 text-xs text-gray-400 flex justify-between items-center">
                                            <span>Reporter: </span>
                                            <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md text-gray-600 dark:text-gray-300 font-medium">{report.reporter_name}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {missingReports.length === 0 && (
                                <div className="col-span-full py-12 text-center bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                                    <p className="text-gray-400">No active missing reports.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Verified Matches */}
                    <div className="mb-16">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="h-8 w-1 bg-green-500 rounded-full"></div>
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Verified Matches</h2>
                            <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                                {foundReports.filter(r => r.status === 'VERIFIED' || r.name).length}
                            </span>
                        </div>

                        {foundReports.filter(r => r.status === 'VERIFIED' || r.name).length === 0 ? (
                            <div className="py-12 text-center bg-green-50/50 dark:bg-green-900/10 rounded-2xl border border-dashed border-green-200 dark:border-green-800">
                                <p className="text-green-600/70 dark:text-green-400/70">No verified matches yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                                {foundReports.filter(r => r.status === 'VERIFIED' || r.name).map((report) => (
                                    <div key={report.id} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 ease-in-out border border-green-100 dark:border-green-800 relative group">
                                        <div className="absolute top-4 right-4 z-20">
                                            <span className="px-3 py-1 text-xs font-bold text-green-700 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-full shadow-sm flex items-center gap-1">
                                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                                VERIFIED
                                            </span>
                                        </div>
                                        <img
                                            className="h-64 w-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
                                            src={report.image}
                                            alt="Identified Person"
                                            onClick={() => setSelectedImage(report.image)}
                                        />
                                        <div className="p-6 bg-gradient-to-b from-white to-green-50/30 dark:from-gray-800 dark:to-green-900/10">
                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{report.name}</h3>

                                            <div className="space-y-3 bg-white dark:bg-gray-700 p-4 rounded-xl border border-gray-100 dark:border-gray-600 shadow-sm">
                                                <div className="flex justify-between items-center text-sm border-b border-gray-50 dark:border-gray-600 pb-2">
                                                    <span className="text-gray-500 dark:text-gray-300">Reported Missing By</span>
                                                    <span className="font-semibold text-gray-800 dark:text-white">{report.missing_reporter_name || 'Unknown'}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm border-b border-gray-50 dark:border-gray-600 pb-2">
                                                    <span className="text-gray-500 dark:text-gray-300">Found Location</span>
                                                    <span className="font-semibold text-gray-800 dark:text-white">{report.location_found}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm border-b border-gray-50 dark:border-gray-600 pb-2">
                                                    <span className="text-gray-500 dark:text-gray-300">Found By</span>
                                                    <span className="font-semibold text-gray-800 dark:text-white">{report.reporter_name}</span>
                                                </div>
                                                <div className="pt-2">
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Context</p>
                                                    <p className="text-sm text-gray-700 dark:text-gray-300 italic bg-gray-50 dark:bg-gray-800 p-2 rounded-md">"{report.description}"</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Unconfirmed Reports */}
                    <div>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="h-8 w-1 bg-yellow-400 rounded-full"></div>
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Unconfirmed Sightings</h2>
                            <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                                {foundReports.filter(r => r.status !== 'VERIFIED' && !r.name).length}
                            </span>
                        </div>

                        {foundReports.filter(r => r.status !== 'VERIFIED' && !r.name).length === 0 ? (
                            <div className="py-12 text-center bg-gray-50 dark:bg-gray-800 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                                <p className="text-gray-400">No unconfirmed reports.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                {foundReports.filter(r => r.status !== 'VERIFIED' && !r.name).map((report) => (
                                    <div key={report.id} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 ease-in-out border border-gray-100 dark:border-gray-700">
                                        <div className="relative">
                                            <img
                                                className="h-48 w-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                                                src={report.image}
                                                alt="Unconfirmed Person"
                                                onClick={() => setSelectedImage(report.image)}
                                            />
                                            <div className="absolute top-2 right-2">
                                                <span className="px-2 py-1 text-xs font-bold text-yellow-700 bg-yellow-100 dark:bg-yellow-900/50 dark:text-yellow-300 rounded-full border border-yellow-200 dark:border-yellow-700 shadow-sm">
                                                    UNCONFIRMED
                                                </span>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <p className="text-sm text-gray-700 dark:text-gray-300 italic mb-3 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg border border-gray-50 dark:border-gray-700">"{report.description}"</p>
                                            <div className="flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400 mt-2">
                                                <div className="flex justify-between">
                                                    <span>Location:</span>
                                                    <span className="font-medium text-gray-700 dark:text-gray-300">{report.location_found}</span>
                                                </div>
                                                <div className="flex justify-between pt-2 border-t border-gray-50 dark:border-gray-700 mt-1">
                                                    <span>Reported By:</span>
                                                    <span className="font-medium text-blue-600 dark:text-blue-400">{report.reporter_name}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Image Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm transition-opacity duration-300"
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="relative max-w-5xl max-h-[90vh] w-full flex flex-col items-center">
                        <button
                            className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
                            onClick={() => setSelectedImage(null)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <img
                            src={selectedImage}
                            alt="Full view"
                            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl border-2 border-gray-800"
                            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking the image itself
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
