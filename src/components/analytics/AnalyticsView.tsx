import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Leaf,
  CloudSun,
  Droplets,
  Building2,
  HeartHandshake,
  Bike,
  Download,
  Calendar,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { calculateImpactStats, getListings, getRequests, getUsers } from '../../services/storage';
import { ImpactStats } from '../../types';

export const AnalyticsView: React.FC = () => {
  const [stats, setStats] = useState<ImpactStats>(calculateImpactStats());
  const [timeframe, setTimeframe] = useState<'semester' | 'month' | 'all'>('semester');

  useEffect(() => {
    setStats(calculateImpactStats());
  }, []);

  // Trend data points for weekly redistribution
  const weeklyTrends = [
    { week: 'W1 (Oct 6)', meals: 420, kg: 189 },
    { week: 'W2 (Oct 13)', meals: 560, kg: 252 },
    { week: 'W3 (Oct 20)', meals: 680, kg: 306 },
    { week: 'W4 (Oct 27)', meals: 810, kg: 364 },
    { week: 'W5 (Nov 3)', meals: 980, kg: 441 },
  ];

  const maxWeeklyMeals = Math.max(...weeklyTrends.map((w) => w.meals));

  // Category distribution data
  const categoryBreakdown = [
    { name: 'Cooked Meals & Curries', percentage: 48, color: 'bg-emerald-500' },
    { name: 'Bakery & Sandwiches', percentage: 24, color: 'bg-amber-500' },
    { name: 'Dairy & Beverages', percentage: 16, color: 'bg-blue-500' },
    { name: 'Fresh Fruits & Salads', percentage: 12, color: 'bg-purple-500' },
  ];

  // Leaderboard of top dining facilities
  const canteenLeaderboard = [
    { name: 'Central Campus Dining Hall', meals: 1840, kg: 828, rank: 1 },
    { name: 'North Hostel Mess', meals: 950, kg: 427, rank: 2 },
    { name: 'South Science Complex Cafe', meals: 460, kg: 207, rank: 3 },
    { name: 'Faculty Club Dining Room', meals: 200, kg: 90, rank: 4 },
  ];

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Campus Food Waste Management System - Sustainability Report\n' +
      `Total Food Waste Diverted (kg),${stats.totalKgSaved}\n` +
      `Total Meals Distributed,${stats.totalMealsRedistributed}\n` +
      `CO2e Emissions Prevented (kg),${stats.co2EmissionsSavedKg}\n` +
      `Embedded Agricultural Water Saved (Liters),${stats.waterSavedLiters}\n` +
      `Active Certified Canteens,${stats.activeCanteens}\n` +
      `Accredited NGOs,${stats.verifiedNGOs}\n` +
      `Student Volunteers,${stats.activeVolunteers}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'CampusBite_Sustainability_Report_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            University Environmental Auditing
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1 tracking-tight">
            Food Waste Management & Ecological Analytics
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1">
            Empirical measurements of surplus food recovery, carbon abatement, and community hunger alleviation across campus.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center bg-neutral-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => setTimeframe('month')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                timeframe === 'month' ? 'bg-white text-neutral-900 shadow-2xs font-semibold' : 'text-neutral-600'
              }`}
            >
              This Month
            </button>
            <button
              onClick={() => setTimeframe('semester')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                timeframe === 'semester' ? 'bg-white text-neutral-900 shadow-2xs font-semibold' : 'text-neutral-600'
              }`}
            >
              Fall Semester 2026
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-xl transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Primary 4 Metric Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Food Diverted</span>
            <Leaf className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-neutral-900 tabular-nums">
            {stats.totalKgSaved.toLocaleString()} kg
          </div>
          <div className="text-xs text-neutral-500 font-medium">
            Prevented from organic landfill decomposition
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Nutritious Meals Served</span>
            <HeartHandshake className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-700 tabular-nums">
            {stats.totalMealsRedistributed.toLocaleString()}
          </div>
          <div className="text-xs text-neutral-500 font-medium">
            Delivered directly to local shelters & youth centers
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>CO₂e Emissions Prevented</span>
            <CloudSun className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-neutral-900 tabular-nums">
            {stats.co2EmissionsSavedKg.toLocaleString()} kg
          </div>
          <div className="text-xs text-neutral-500 font-medium">
            Calculated at 2.5 kg CO₂e per kg food saved
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Embedded Water Conserved</span>
            <Droplets className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-3xl font-extrabold text-blue-700 tabular-nums">
            {stats.waterSavedLiters.toLocaleString()} L
          </div>
          <div className="text-xs text-neutral-500 font-medium">
            Virtual agricultural water spared from waste
          </div>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Weekly Trend Bar Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-neutral-900">Weekly Meal Redistribution Trend</h2>
              <p className="text-xs text-neutral-500">Portions redirected each week over the past 5 weeks</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              +133% Growth
            </span>
          </div>

          <div className="pt-6 pb-2">
            <div className="h-48 flex items-end justify-between gap-4">
              {weeklyTrends.map((w, idx) => {
                const heightPercent = Math.round((w.meals / maxWeeklyMeals) * 100);
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[11px] font-bold text-neutral-800 tabular-nums">
                      {w.meals}
                    </span>
                    <div className="w-full max-w-[48px] bg-neutral-100 rounded-t-lg overflow-hidden flex items-end h-full">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 transition-all rounded-t-lg"
                      ></div>
                    </div>
                    <span className="text-[11px] text-neutral-500 font-medium whitespace-nowrap">
                      {w.week}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Breakdown Donut / Progress */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900">Surplus by Food Category</h2>
            <p className="text-xs text-neutral-500">Distribution composition across university dining halls</p>

            <div className="mt-6 space-y-3.5">
              {categoryBreakdown.map((cat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-neutral-700">{cat.name}</span>
                    <span className="font-bold text-neutral-900 tabular-nums">{cat.percentage}%</span>
                  </div>
                  <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${cat.percentage}%` }}
                      className={`h-full ${cat.color} rounded-full`}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 p-3 bg-neutral-50 rounded-xl border border-neutral-200/80 text-[11px] text-neutral-600">
            Cooked lunch & dinner buffet items represent the majority of recovery opportunities. All items are maintained in strict thermo-insulated hot or cold storage.
          </div>
        </div>
      </div>

      {/* Canteen Sustainability Leaderboard */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900">Campus Dining Facility Leaderboard</h2>
            <p className="text-xs text-neutral-500">Leading university kitchens ranking by volume of surplus diverted</p>
          </div>
          <span className="text-xs font-semibold text-neutral-600">4 Active Facilities</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <tr>
                <th className="p-3.5">Rank</th>
                <th className="p-3.5">Dining Facility</th>
                <th className="p-3.5">Meals Diverted</th>
                <th className="p-3.5">Total Weight</th>
                <th className="p-3.5 text-right">Sustainability Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {canteenLeaderboard.map((c) => (
                <tr key={c.rank} className="hover:bg-neutral-50/60 transition-colors">
                  <td className="p-3.5 font-bold text-neutral-900">#{c.rank}</td>
                  <td className="p-3.5 font-semibold text-neutral-900">{c.name}</td>
                  <td className="p-3.5 font-bold text-emerald-700 tabular-nums">
                    {c.meals.toLocaleString()} meals
                  </td>
                  <td className="p-3.5 font-medium text-neutral-700 tabular-nums">
                    {c.kg.toLocaleString()} kg
                  </td>
                  <td className="p-3.5 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        c.rank === 1
                          ? 'text-amber-700 bg-amber-50 border border-amber-200'
                          : 'text-neutral-700 bg-neutral-100 border border-neutral-200'
                      }`}
                    >
                      {c.rank === 1 ? 'Gold Star Donor' : 'Certified Donor'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
