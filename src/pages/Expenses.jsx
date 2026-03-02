import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching expenses:", error);
    } else {
      setExpenses(data || []);
    }
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 pb-24"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">
            Expenses
          </h1>
          <p className="text-sm text-slate-500">
            All construction expenses
          </p>
        </div>

        <button
          onClick={() => navigate("/add")}
          className="hidden sm:flex items-center gap-2 bg-[#5B23FF] hover:bg-[#4B1EDB] text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-sm"
        >
          <Plus size={16} />
          Add
        </button>
      </div>

      {/* Empty State */}
      {expenses.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <p className="text-slate-500 text-sm">
            No expenses yet.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense) => (
            <div
              key={expense.id}
              onClick={() => navigate(`/expense/${expense.id}`)}
              className="bg-white rounded-2xl border border-gray-100 p-4 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              {/* Row 1: Title + Amount */}
              <div className="flex justify-between items-start">
                <h2 className="text-sm font-semibold text-slate-800">
                  {expense.title}
                </h2>

                <p className="text-sm font-semibold text-[#5B23FF]">
                  ₹ {Number(expense.amount).toLocaleString()}
                </p>
              </div>

              {/* Row 2: Vendor + Date */}
              <div className="mt-1 text-xs text-slate-500 flex flex-wrap gap-2">
                {expense.paid_to && (
                  <span className="text-slate-600 font-medium">
                    {expense.paid_to}
                  </span>
                )}
                <span>•</span>
                <span>{formatDate(expense.date)}</span>
              </div>

              {/* Row 3: Categories */}
              <div className="flex flex-wrap gap-2 mt-3">
                {expense.category?.map((cat, index) => (
                  <span
                    key={index}
                    className="text-[10px] bg-[#F3F0FF] text-[#5B23FF] px-2.5 py-1 rounded-full"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Add Button (Mobile) */}
      <button
        onClick={() => navigate("/add")}
        className="sm:hidden fixed bottom-6 right-6 bg-[#5B23FF] hover:bg-[#4B1EDB] text-white p-4 rounded-full shadow-lg transition"
      >
        <Plus size={20} />
      </button>
    </motion.div>
  );
}

export default Expenses;