import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function ExpenseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expense, setExpense] = useState(null);

  useEffect(() => {
    fetchExpense();
  }, []);

  const fetchExpense = async () => {
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error(error);
    } else {
      setExpense(data);
    }
  };

  const handleDelete = async () => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this expense?"
    );
    if (!confirmDelete) return;

    await supabase.from("expenses").delete().eq("id", id);
    navigate("/expenses");
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (!expense) {
    return (
      <div className="text-center text-sm text-slate-500 mt-10">
        Loading...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">

      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-slate-500 hover:text-slate-800 transition"
      >
        ← Back
      </button>

      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">

        <div>
          <h1 className="text-xl font-semibold text-slate-800">
            {expense.title}
          </h1>

          <p className="text-3xl font-semibold text-[#5B23FF] mt-2">
            ₹ {Number(expense.amount).toLocaleString()}
          </p>
        </div>

        {/* Paid To */}
        {expense.paid_to && (
          <div className="bg-[#F3F0FF] text-[#5B23FF] px-4 py-3 rounded-xl text-sm">
            <span className="text-xs opacity-70 block mb-1">
              Paid To
            </span>
            <span className="font-medium">
              {expense.paid_to}
            </span>
          </div>
        )}
      </div>

      {/* Details Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">

        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Date</span>
          <span className="text-slate-800 font-medium">
            {formatDate(expense.date)}
          </span>
        </div>

        {/* Multi Categories */}
        <div>
          <p className="text-sm text-slate-500 mb-3">
            Categories
          </p>

          <div className="flex flex-wrap gap-2">
            {expense.category?.map((cat, index) => (
              <span
                key={index}
                className="bg-[#F3F0FF] text-[#5B23FF] px-3 py-1 rounded-full text-xs"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bill Image */}
      {expense.image_url && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <p className="text-sm text-slate-500 mb-3">
            Bill Image
          </p>
          <img
            src={expense.image_url}
            alt="Bill"
            className="rounded-xl w-full border border-gray-200"
          />
        </div>
      )}

      {/* Delete */}
      <button
        onClick={handleDelete}
        className="w-full bg-red-500 hover:bg-red-600 transition text-white rounded-xl py-3 font-medium shadow-sm"
      >
        Delete Expense
      </button>

    </div>
  );
}

export default ExpenseDetail;