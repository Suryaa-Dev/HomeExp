import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function Add() {
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [categories, setCategories] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [customInput, setCustomInput] = useState("");
  const [paidTo, setPaidTo] = useState("");
  const [vendors, setVendors] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVendors();
    fetchCategories();
  }, []);

  // Fetch Vendors
  const fetchVendors = async () => {
    const { data } = await supabase.from("expenses").select("paid_to");
    if (!data) return;

    const unique = [...new Set(data.map((d) => d.paid_to).filter(Boolean))];
    setVendors(unique);
  };

  // Fetch Categories (array column)
  const fetchCategories = async () => {
    const { data } = await supabase.from("expenses").select("category");
    if (!data) return;

    const flattened = data.flatMap((item) => item.category || []);
    const unique = [...new Set(flattened)];

    if (unique.length === 0) {
      setAvailableCategories([
        "Material",
        "Labour",
        "Transport",
        "Interior",
      ]);
    } else {
      setAvailableCategories(unique);
    }
  };

  const categoryOptions = [...availableCategories, "Other"];

  // Toggle category
  const toggleCategory = (cat) => {
    const isSelected = categories.includes(cat);

    if (isSelected) {
      setCategories((prev) => prev.filter((c) => c !== cat));
    } else {
      if (categories.length + customCategories.length >= 3) {
        alert("Maximum 3 categories allowed");
        return;
      }
      setCategories((prev) => [...prev, cat]);
    }
  };

  // Add custom category
  const addCustomCategory = () => {
    if (!customInput.trim()) return;

    if (categories.length + customCategories.length >= 3) {
      alert("Maximum 3 categories allowed");
      return;
    }

    const newCategory = customInput.trim();

    if (availableCategories.includes(newCategory)) {
      alert("Category already exists");
      return;
    }

    setCustomCategories((prev) => [...prev, newCategory]);
    setCustomInput("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalCategories = [
      ...categories.filter((c) => c !== "Other"),
      ...customCategories,
    ];

    if (!date || !amount || !title || !paidTo || finalCategories.length === 0) {
      alert("Please fill all required fields.");
      return;
    }

    setLoading(true);

    let imageUrl = null;

    if (image) {
      const fileExt = image.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;

      const { error } = await supabase.storage
        .from("bills")
        .upload(fileName, image);

      if (!error) {
        const { data } = supabase.storage
          .from("bills")
          .getPublicUrl(fileName);
        imageUrl = data.publicUrl;
      }
    }

    const { error } = await supabase.from("expenses").insert([
      {
        date,
        amount: Number(amount),
        title,
        category: finalCategories,
        paid_to: paidTo,
        image_url: imageUrl,
      },
    ]);

    setLoading(false);

    if (!error) {
      setDate("");
      setAmount("");
      setTitle("");
      setCategories([]);
      setCustomCategories([]);
      setCustomInput("");
      setPaidTo("");
      setImage(null);

      await fetchCategories();

      alert("Expense Saved Successfully");
    } else {
      alert("Error saving expense");
    }
  };

  return (
    <div className="pb-28 space-y-6">

      <div>
        <h1 className="text-2xl font-semibold text-slate-800">
          Add Expense
        </h1>
        <p className="text-sm text-slate-500">
          Record construction payment
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Basic Info */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">

          <input
            type="text"
            placeholder="Expense Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-lg font-medium focus:outline-none border-b border-gray-200 pb-2 focus:border-[#5B23FF]"
          />

          <div className="grid grid-cols-2 gap-4">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#5B23FF]"
            />

            <div className="flex items-center border border-gray-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-[#5B23FF]">
              <span className="text-slate-400 mr-2">₹</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount"
                className="w-full py-2 text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Vendor */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <input
            type="text"
            value={paidTo}
            onChange={(e) => setPaidTo(e.target.value)}
            placeholder="Paid To (Vendor)"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#5B23FF]"
          />
        </div>

        {/* Categories */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">

          <p className="text-sm font-medium text-slate-700">
            Categories (Max 3)
          </p>

          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((cat) => {
              const isSelected = categories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs transition ${
                    isSelected
                      ? "bg-[#5B23FF] text-white"
                      : "bg-gray-100 text-slate-700"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {categories.includes("Other") && (
            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Add custom category"
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#5B23FF]"
              />
              <button
                type="button"
                onClick={addCustomCategory}
                className="bg-[#5B23FF] text-white px-4 rounded-xl text-sm"
              >
                Add
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {customCategories.map((cat, i) => (
              <span
                key={i}
                className="bg-[#F3F0FF] text-[#5B23FF] px-3 py-1 rounded-full text-xs"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>

        {/* Bill Upload */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <p className="text-sm font-medium text-slate-700">
            Upload Bill (Optional)
          </p>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl p-6 cursor-pointer hover:border-[#5B23FF] transition">
            <span className="text-sm text-slate-500">
              Click to upload bill image
            </span>
            <span className="text-xs text-slate-400 mt-1">
              JPG, PNG supported
            </span>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="hidden"
            />
          </label>

          {image && (
            <div>
              <p className="text-xs text-slate-500 mb-2">
                Preview:
              </p>
              <img
                src={URL.createObjectURL(image)}
                alt="Preview"
                className="w-full max-h-60 object-cover rounded-xl border border-gray-200"
              />
            </div>
          )}
        </div>

      </form>

      {/* Floating Save */}
      <div className="fixed bottom-20 left-0 right-0 flex justify-center px-4">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full max-w-md bg-[#5B23FF] hover:bg-[#4B1EDB] text-white py-3 rounded-2xl shadow-lg font-medium disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save Expense"}
        </button>
      </div>

    </div>
  );
}

export default Add;
