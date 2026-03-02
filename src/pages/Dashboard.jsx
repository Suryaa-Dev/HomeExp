import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { motion } from "framer-motion";

function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [expenses, fromDate, toDate, categories, search]);

  const fetchExpenses = async () => {
    const { data } = await supabase
      .from("expenses")
      .select("*")
      .order("date", { ascending: false });

    setExpenses(data || []);
    setFiltered(data || []);
  };

  const applyFilters = () => {
    let data = [...expenses];

    if (fromDate) data = data.filter((e) => e.date >= fromDate);
    if (toDate) data = data.filter((e) => e.date <= toDate);

    // Multi-category filter (match ANY selected)
    if (categories.length > 0) {
      data = data.filter((e) =>
        e.category?.some((cat) => categories.includes(cat))
      );
    }

    if (search) {
      data = data.filter(
        (e) =>
          e.title.toLowerCase().includes(search.toLowerCase()) ||
          (e.paid_to &&
            e.paid_to.toLowerCase().includes(search.toLowerCase()))
      );
    }

    setFiltered(data);
  };

  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setCategories([]);
    setSearch("");
  };

  const totalAmount = filtered.reduce(
    (sum, e) => sum + Number(e.amount),
    0
  );

  const exportPDF = () => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString("en-IN");

    doc.setFontSize(18);
    doc.setTextColor(91, 35, 255);
    doc.text("Construction Expense Report", 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${today}`, 14, 26);

    if (fromDate || toDate) {
      doc.text(
        `Date Range: ${fromDate || "Start"} - ${toDate || "End"}`,
        14,
        32
      );
    }

    doc.text(`Total Records: ${filtered.length}`, 14, 38);
    doc.text(
      `Total Amount: ₹ ${totalAmount.toLocaleString()}`,
      14,
      44
    );

    autoTable(doc, {
      startY: 52,
      head: [["Title", "Paid To", "Amount", "Categories", "Date"]],
      body: filtered.map((e) => [
        e.title,
        e.paid_to || "-",
        `₹ ${Number(e.amount).toLocaleString()}`,
        e.category?.join(", ") || "-",
        e.date,
      ]),
      styles: { fontSize: 9 },
      headStyles: {
        fillColor: [91, 35, 255],
      },
    });

    doc.save("construction-expense-report.pdf");
  };

  // Extract unique categories from arrays
  const uniqueCategories = [
    ...new Set(
      expenses.flatMap((e) => e.category || [])
    ),
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">
          Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          Complete expense records
        </p>
      </div>

      {/* Search + Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">

        <input
          type="text"
          placeholder="Search by title or vendor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#5B23FF] outline-none"
        />

        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(true)}
            className="flex-1 bg-gray-100 text-slate-700 rounded-xl py-2 text-sm hover:bg-gray-200 transition"
          >
            Filter
          </button>

          <button
            onClick={exportPDF}
            className="flex-1 bg-[#5B23FF] hover:bg-[#4B1EDB] text-white rounded-xl py-2 text-sm transition"
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/30 flex items-end justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-t-3xl p-6 space-y-5">

            <h2 className="text-lg font-semibold text-slate-800">
              Filter Expenses
            </h2>

            <div>
              <p className="text-sm text-slate-600 mb-2">
                Categories
              </p>

              <div className="grid grid-cols-2 gap-2">

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCategories([])}
                  className={`rounded-full px-3 py-2 text-xs border ${
                    categories.length === 0
                      ? "bg-[#5B23FF] text-white border-[#5B23FF]"
                      : "bg-gray-100 text-slate-700 border-gray-200"
                  }`}
                >
                  All
                </motion.button>

                {uniqueCategories.map((cat) => {
                  const isSelected = categories.includes(cat);

                  return (
                    <motion.button
                      key={cat}
                      whileTap={{ scale: 0.95 }}
                      onClick={() =>
                        setCategories((prev) =>
                          isSelected
                            ? prev.filter((c) => c !== cat)
                            : [...prev, cat]
                        )
                      }
                      className={`rounded-full px-3 py-2 text-xs border ${
                        isSelected
                          ? "bg-[#5B23FF] text-white border-[#5B23FF]"
                          : "bg-gray-100 text-slate-700 border-gray-200"
                      }`}
                    >
                      {cat}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#5B23FF] outline-none"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#5B23FF] outline-none"
              />
            </div>

            <div className="flex gap-3 pt-3">
              <button
                onClick={resetFilters}
                className="flex-1 bg-gray-100 text-slate-700 rounded-xl py-2 text-sm"
              >
                Reset
              </button>

              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 bg-[#5B23FF] text-white rounded-xl py-2 text-sm"
              >
                Apply
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        <div className="max-h-105 overflow-y-auto">

          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-slate-600 sticky top-0 z-10">
              <tr>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">Paid To</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-left px-4 py-3">Categories</th>
                <th className="text-left px-4 py-3">Date</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((e, index) => (
                <tr
                  key={e.id}
                  className={`border-t ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 transition`}
                >
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {e.title}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {e.paid_to || "-"}
                  </td>

                  <td className="px-4 py-3 text-right font-semibold text-[#5B23FF]">
                    ₹ {Number(e.amount).toLocaleString()}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {e.category?.map((cat, i) => (
                        <span
                          key={i}
                          className="bg-[#F3F0FF] text-[#5B23FF] px-2 py-1 rounded-full text-xs"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {e.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex justify-between text-sm">
        <span className="text-slate-600">
          Records: <strong>{filtered.length}</strong>
        </span>
        <span>
          Total:{" "}
          <strong className="text-[#5B23FF]">
            ₹ {totalAmount.toLocaleString()}
          </strong>
        </span>
      </div>

    </div>
  );
}

export default Dashboard;