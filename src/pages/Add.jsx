import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function Add() {
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [categories, setCategories] = useState([]); // ARRAY now
  const [customCategory, setCustomCategory] = useState("");
  const [paidTo, setPaidTo] = useState("");
  const [vendors, setVendors] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const categoryOptions = [
    "Material",
    "Labour",
    "Transport",
    "Interior",
    "Other",
  ];

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    const { data } = await supabase
      .from("expenses")
      .select("paid_to");

    if (!data) return;

    const unique = [
      ...new Set(data.map((d) => d.paid_to).filter(Boolean)),
    ];
    setVendors(unique);
  };

  const toggleCategory = (cat) => {
    const isSelected = categories.includes(cat);

    if (isSelected) {
      setCategories((prev) => prev.filter((c) => c !== cat));
    } else {
      if (categories.length >= 3) {
        alert("Maximum 3 categories allowed");
        return;
      }
      setCategories((prev) => [...prev, cat]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalCategories =
      categories.includes("Other") && customCategory.trim()
        ? [
            ...categories.filter((c) => c !== "Other"),
            customCategory.trim(),
          ]
        : categories;

    if (
      !date ||
      !amount ||
      !title ||
      finalCategories.length === 0 ||
      !paidTo
    ) {
      alert("Please fill all required fields.");
      return;
    }

    setLoading(true);

    let imageUrl = null;

    if (image) {
      const fileExt = image.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("bills")
        .upload(fileName, image);

      if (uploadError) {
        alert("Image upload failed");
        setLoading(false);
        return;
      }

      const { data } = supabase.storage
        .from("bills")
        .getPublicUrl(fileName);

      imageUrl = data.publicUrl;
    }

    const { error } = await supabase.from("expenses").insert([
      {
        date,
        amount: Number(amount),
        title,
        category: finalCategories, // ARRAY INSERT
        paid_to: paidTo,
        image_url: imageUrl,
      },
    ]);

    setLoading(false);

    if (error) {
      alert("Error saving expense");
    } else {
      alert("Expense Saved Successfully");
      setDate("");
      setAmount("");
      setTitle("");
      setCategories([]);
      setCustomCategory("");
      setPaidTo("");
      setImage(null);
    }
  };

  return (
    <div className="pb-28 space-y-6">

      <div>
        <h1 className="text-2xl font-semibold text-slate-800">
          New Expense
        </h1>
        <p className="text-sm text-slate-500">
          Record construction payment
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Date + Amount */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border-b border-gray-300 focus:border-[#5B23FF] focus:outline-none py-2 text-sm"
          />

          <div className="flex items-center border-b border-gray-300 focus-within:border-[#5B23FF]">
            <span className="text-slate-400 mr-1">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
              className="w-full py-2 text-sm focus:outline-none bg-transparent"
            />
          </div>
        </div>

        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Expense Title"
          className="w-full border-b border-gray-300 focus:border-[#5B23FF] focus:outline-none py-2 text-sm"
        />

        {/* Paid To */}
        <div className="relative">
          <input
            type="text"
            value={paidTo}
            onChange={(e) => {
              setPaidTo(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder="Paid To (Vendor / Contractor)"
            className="w-full border-b border-gray-300 focus:border-[#5B23FF] focus:outline-none py-2 text-sm"
          />

          {showSuggestions && paidTo && (
            <div className="absolute w-full bg-white border border-gray-200 rounded-lg mt-1 shadow-md z-10 max-h-40 overflow-y-auto">
              {vendors
                .filter((v) =>
                  v.toLowerCase().includes(paidTo.toLowerCase())
                )
                .map((vendor, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      setPaidTo(vendor);
                      setShowSuggestions(false);
                    }}
                    className="px-3 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                  >
                    {vendor}
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Multi Category Pills */}
        <div>
          <p className="text-sm text-slate-600 mb-3">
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
        </div>

        {/* Custom Category for Other */}
        {categories.includes("Other") && (
          <input
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="Custom Category"
            className="w-full border-b border-gray-300 focus:border-[#5B23FF] focus:outline-none py-2 text-sm"
          />
        )}

        {/* File */}
        <input
          type="file"
          onChange={(e) => setImage(e.target.files[0])}
          className="text-xs"
        />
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