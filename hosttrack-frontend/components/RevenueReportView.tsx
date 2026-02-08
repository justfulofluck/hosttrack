import React, { useMemo } from 'react';
import { Reminder } from '../types';
import { TrendingUp, BarChart3, PieChart, DollarSign, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

interface RevenueReportViewProps {
    reminders: Reminder[];
}

const RevenueReportView: React.FC<RevenueReportViewProps> = ({ reminders }) => {

    const stats = useMemo(() => {
        // 1. Total Monthly Revenue (MRR)
        const activeReminders = reminders; // Assumes all in list are active/current
        const mrr = activeReminders.reduce((acc, r) => acc + (parseFloat(r.amount || '0') || 0), 0);

        // 2. ARR (Annual Run Rate)
        const arr = mrr * 12;

        // 3. Average Contract Value (ACV)
        const count = activeReminders.length;
        const acv = count > 0 ? (mrr / count) : 0; // Average Monthly Value per client

        // 4. Revenue by Service Type
        const revenueByService: Record<string, number> = {};
        activeReminders.forEach(r => {
            const type = r.serviceType || 'Other';
            const amt = parseFloat(r.amount || '0') || 0;
            revenueByService[type] = (revenueByService[type] || 0) + amt;
        });

        const serviceDistribution = Object.entries(revenueByService)
            .map(([name, value]) => ({ name, value, percentage: (value / mrr) * 100 }))
            .sort((a, b) => b.value - a.value);

        return { mrr, arr, acv, serviceDistribution };
    }, [reminders]);

    return (
        <div className="flex flex-col h-full space-y-8 animate-in fade-in duration-500">

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <BarChart3 className="w-8 h-8 text-indigo-600" /> Revenue Intelligence
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Real-time financial performance analysis.</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* ARR Card (Primary User Request) */}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200 dark:shadow-none relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Activity className="w-24 h-24" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-2 opacity-90">
                            <TrendingUp className="w-5 h-5" />
                            <span className="text-xs font-bold uppercase tracking-wider">Annual Run Rate (ARR)</span>
                        </div>
                        <h3 className="text-4xl font-extrabold mb-1">
                            ₹{stats.arr.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </h3>
                        <p className="text-indigo-100 text-sm opacity-80">
                            Projected yearly revenue based on current active subscriptions.
                        </p>
                    </div>
                </div>

                {/* Avg Contract Value (Primary User Request) */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <PieChart className="w-20 h-20 text-emerald-600" />
                    </div>
                    <div className="flex flex-col h-full justify-between relative z-10">
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600 dark:text-emerald-400">
                                    <DollarSign className="w-5 h-5" />
                                </div>
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Avg. Contract Value</span>
                            </div>
                            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                                ₹{stats.acv.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                <span className="text-sm text-gray-400 font-normal ml-1">/mo</span>
                            </h3>
                        </div>
                        <div className="mt-4 flex items-center gap-2 text-xs text-emerald-600 font-medium bg-emerald-50 dark:bg-emerald-900/20 w-fit px-2 py-1 rounded">
                            <ArrowUpRight className="w-3 h-3" /> Healthy per-client yield
                        </div>
                    </div>
                </div>

                {/* MRR Card (Context) */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <BarChart3 className="w-20 h-20 text-blue-600" />
                    </div>
                    <div className="flex flex-col h-full justify-between relative z-10">
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                                    <Activity className="w-5 h-5" />
                                </div>
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Monthly Recurring (MRR)</span>
                            </div>
                            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                                ₹{stats.mrr.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </h3>
                        </div>
                        <div className="mt-4 text-xs text-gray-400">
                            Total value of {reminders.length} active monthly services.
                        </div>
                    </div>
                </div>

            </div>

            {/* Revenue Breakdown Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 lg:p-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Revenue Distribution by Service</h3>

                <div className="space-y-6">
                    {stats.serviceDistribution.map((item, index) => (
                        <div key={item.name}>
                            <div className="flex justify-between items-end mb-2">
                                <div className="flex items-center gap-3">
                                    <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-indigo-600' : index === 1 ? 'bg-purple-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
                                    <span className="font-medium text-gray-700 dark:text-gray-200">{item.name}</span>
                                </div>
                                <div className="text-right">
                                    <span className="font-bold text-gray-900 dark:text-white block">₹{item.value.toLocaleString()}</span>
                                    <span className="text-xs text-gray-500">{item.percentage.toFixed(1)}% of total</span>
                                </div>
                            </div>
                            <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${index === 0 ? 'bg-indigo-600' : index === 1 ? 'bg-purple-500' : 'bg-gray-400 dark:bg-gray-600'}`}
                                    style={{ width: `${item.percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}

                    {stats.serviceDistribution.length === 0 && (
                        <p className="text-gray-400 text-center py-8">No data available yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RevenueReportView;
