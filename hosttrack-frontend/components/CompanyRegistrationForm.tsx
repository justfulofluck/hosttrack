import React, { useState } from 'react';
import { api } from '../services/apiService';
import { Building2, Mail, Phone, Hash, User, Upload, Briefcase } from 'lucide-react';

interface CompanyRegistrationFormProps {
    onSuccess?: () => void;
}

const CompanyRegistrationForm: React.FC<CompanyRegistrationFormProps> = ({ onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [logo, setLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        name: '',
        ownerName: '',
        email: '',
        taxId: '',
        phone: '',
        category: 'Cloud Computing'
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setLogo(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('ownerName', formData.ownerName);
            data.append('email', formData.email);
            data.append('taxId', formData.taxId);
            data.append('phone', formData.phone);
            data.append('category', formData.category);

            if (logo) {
                data.append('logo', logo);
            }

            await api.createCompany(data);
            alert("Enterprise Node Established Successfully");

            // Reset form
            setFormData({
                name: '',
                ownerName: '',
                email: '',
                taxId: '',
                phone: '',
                category: 'Cloud Computing'
            });
            setLogo(null);
            setLogoPreview(null);

            if (onSuccess) onSuccess();
        } catch (error) {
            console.error(error);
            alert("Failed to register company.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 max-w-4xl mx-auto animate-in fade-in duration-500">

            <div className="text-center mb-10">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Section 01 / Identity</span>

                {/* Logo Placeholder */}
                <div className="mt-6 flex justify-center">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*"
                    />
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="w-32 h-32 rounded-full border-2 border-dashed border-indigo-200 dark:border-indigo-800 flex flex-col items-center justify-center bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors overflow-hidden relative"
                    >
                        {logoPreview ? (
                            <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-cover" />
                        ) : (
                            <>
                                <Upload className="w-8 h-8 mb-2" />
                                <span className="text-xs font-medium">Brand Logo</span>
                                <span className="text-[10px] text-indigo-400 mt-1">DRAG & DROP</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">

                    {/* Company Details Column */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100 dark:border-gray-700">
                            <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/40 rounded text-indigo-600">
                                <Building2 className="w-4 h-4" />
                            </div>
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Company Details</h3>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Company Name</label>
                            <input
                                type="text" name="name" required
                                placeholder="e.g. Nexus Cybernetics"
                                value={formData.name} onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tax ID / VAT Number</label>
                            <input
                                type="text" name="taxId"
                                placeholder="TX-900-882-01"
                                value={formData.taxId} onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Business Category</label>
                            <div className="relative">
                                <select
                                    name="category" value={formData.category} onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none"
                                >
                                    <option>Cloud Computing</option>
                                    <option>Software Development</option>
                                    <option>Ecommerce</option>
                                    <option>Finance</option>
                                    <option>Healthcare</option>
                                </select>
                                <Briefcase className="absolute right-4 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* Owner Information Column */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100 dark:border-gray-700">
                            <div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/40 rounded text-emerald-600">
                                <User className="w-4 h-4" />
                            </div>
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Owner Information</h3>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Full Name</label>
                            <input
                                type="text" name="ownerName"
                                placeholder="Johnathan Sterling"
                                value={formData.ownerName} onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Primary Email</label>
                            <input
                                type="email" name="email" required
                                placeholder="owner@nexus.io"
                                value={formData.email} onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Contact Number</label>
                            <input
                                type="tel" name="phone"
                                placeholder="+1 (555) 000-0000"
                                value={formData.phone} onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                            />
                        </div>
                    </div>

                </div>

                <div className="mt-10">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full md:w-auto md:min-w-[400px] mx-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-xl shadow-indigo-200 dark:shadow-none disabled:opacity-70 disabled:cursor-not-allowed mx-auto block"
                    >
                        {loading ? 'Establishing Node...' : (
                            <>
                                <Hash className="w-5 h-5" /> Establish Enterprise Node
                            </>
                        )}
                    </button>
                    <p className="text-center text-[10px] text-gray-400 mt-4 uppercase tracking-widest">
                        By establishing a node, you agree to the Neural Licensing Terms
                    </p>
                </div>

            </form>
        </div>
    );
};

export default CompanyRegistrationForm;
