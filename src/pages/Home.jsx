import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

function Home() {
  const [totalSpent, setTotalSpent] = useState(0);
  const [thisMonthTotal, setThisMonthTotal] = useState(0);
  const [lastMonthTotal, setLastMonthTotal] = useState(0);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [vendorData, setVendorData] = useState([]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    const { data } = await supabase
      .from("expenses")
      .select("amount, date, category, paid_to");

    if (!data || data.length === 0) {
      setMonthlyData([]);
      setCategoryData([]);
      setVendorData([]);
      return;
    }

    const now = new Date();
    const prevMonthDate = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    const months = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString("default", { month: "short" }),
        month: d.getMonth(),
        year: d.getFullYear(),
        total: 0,
      });
    }

    let total = 0;
    let thisMonth = 0;
    let lastMonth = 0;

    const categoryMap = {};
    const vendorMap = {};

    data.forEach((item) => {
      const amount = Number(item.amount);
      const expenseDate = new Date(item.date);
      const month = expenseDate.getMonth();
      const year = expenseDate.getFullYear();

      total += amount;

      if (month === now.getMonth() && year === now.getFullYear()) {
        thisMonth += amount;
      }

      if (
        month === prevMonthDate.getMonth() &&
        year === prevMonthDate.getFullYear()
      ) {
        lastMonth += amount;
      }

      months.forEach((m) => {
        if (month === m.month && year === m.year) {
          m.total += amount;
        }
      });

      // 🔥 MULTI CATEGORY SUPPORT
      if (Array.isArray(item.category)) {
        item.category.forEach((cat) => {
          const name = cat || "Uncategorized";
          categoryMap[name] = (categoryMap[name] || 0) + amount;
        });
      } else if (item.category) {
        categoryMap[item.category] =
          (categoryMap[item.category] || 0) + amount;
      }

      const vendor = item.paid_to || "Unknown";
      vendorMap[vendor] = (vendorMap[vendor] || 0) + amount;
    });

    const categoryArr = Object.entries(categoryMap).map(
      ([name, value]) => ({ name, value })
    );

    const vendorArr = Object.entries(vendorMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    setTotalSpent(total);
    setThisMonthTotal(thisMonth);
    setLastMonthTotal(lastMonth);
    setMonthlyData(months);
    setCategoryData(categoryArr);
    setVendorData(vendorArr);
  };

  const difference = thisMonthTotal - lastMonthTotal;
  const isIncrease = difference >= 0;

  const COLORS = [
    "#5B23FF",
    "#6367FF",
    "#8B5CF6",
    "#A78BFA",
    "#C4B5FD",
  ];

  return (
    <div className="space-y-8">

      {/* HERO */}
      <div className="bg-linear-to-r from-[#5B23FF] to-[#6367FF] text-white rounded-3xl p-6 shadow-md">
        <p className="text-sm opacity-80">Total Spent</p>
        <h1 className="text-3xl font-semibold mt-1">
          ₹ {totalSpent.toLocaleString()}
        </h1>
        <div className="mt-4 text-sm opacity-90">
          {isIncrease ? "▲" : "▼"} ₹{" "}
          {Math.abs(difference).toLocaleString()} from last month
        </div>
      </div>

      {/* LINE CHART */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <p className="text-sm text-slate-500 mb-4">
          Last 6 Months Spending
        </p>

        <div className="w-full h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <XAxis dataKey="label" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip formatter={(v) => `₹ ${Number(v).toLocaleString()}`} />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#5B23FF"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CATEGORY DONUT */}
      {categoryData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-sm text-slate-500 mb-4">
            Category Distribution
          </p>

          <div className="w-full h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `₹ ${Number(v).toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* VENDOR BAR CHART */}
      {vendorData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-sm text-slate-500 mb-4">
            Top 5 Vendors
          </p>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vendorData}>
                <XAxis dataKey="name" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" />
                <Tooltip formatter={(v) => `₹ ${Number(v).toLocaleString()}`} />
                <Bar dataKey="value" fill="#5B23FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* VENDOR RANK LIST */}
      {vendorData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-sm text-slate-500 mb-4">
            Vendor Ranking
          </p>

          <div className="space-y-3">
            {vendorData.map((vendor, index) => (
              <div
                key={vendor.name}
                className="flex justify-between items-center text-sm"
              >
                <span className="text-slate-700">
                  {index + 1}. {vendor.name}
                </span>
                <span className="font-medium text-[#5B23FF]">
                  ₹ {vendor.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

export default Home;