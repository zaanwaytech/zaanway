"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Upload, Image as ImageIcon, Package, Tag, ShoppingBag, CheckCircle2, AlertCircle } from "lucide-react";

interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
}

interface ProductImage {
  url: string;
  publicPath: string;
  sizeBytes: number;
  mimeType: string;
}

interface ProductOption {
  name: string;
  values: string[];
  required?: boolean;
}

interface ProductItem {
  _id: string;
  categoryId?: string;
  name: string;
  description?: string;
  price: number;
  pricingType: "fixed" | "per_kg" | "per_unit" | "per_quantity" | "custom";
  customPricingLabel?: string;
  quantityPrompt?: string;
  images: ProductImage[];
  options: ProductOption[];
  inStock: boolean;
  isActive: boolean;
}

interface OrderItem {
  _id: string;
  orderId: string;
  customerPhone: string;
  customerName: string;
  productName: string;
  quantity: number;
  unitLabel: string;
  unitPrice: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "processing" | "completed" | "cancelled";
  createdAt: string;
}

export default function EcommerceCatalogManager() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [limits, setLimits] = useState<any>(null);
  const [usage, setUsage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Category form
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  // Product form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodPricingType, setProdPricingType] = useState<ProductItem["pricingType"]>("fixed");
  const [prodCustomLabel, setProdCustomLabel] = useState("");
  const [prodQuantityPrompt, setProdQuantityPrompt] = useState("");
  const [prodCategoryId, setProdCategoryId] = useState("");
  const [prodImages, setProdImages] = useState<ProductImage[]>([]);
  const [prodOptionsText, setProdOptionsText] = useState(""); // e.g. "Size: S, M, L | Colour: Red, Blue"
  const [uploading, setUploading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [catRes, prodRes, ordRes] = await Promise.all([
        fetch("/api/ecommerce/categories"),
        fetch("/api/ecommerce/products"),
        fetch("/api/ecommerce/orders")
      ]);
      const [catData, prodData, ordData] = await Promise.all([catRes.json(), prodRes.json(), ordRes.json()]);
      if (catData.success) setCategories(catData.categories || []);
      if (prodData.success) {
        setProducts(prodData.products || []);
        setLimits(prodData.limits);
        setUsage(prodData.usage);
      }
      if (ordData.success) setOrders(ordData.orders || []);
    } catch (e: any) {
      setStatusMsg({ type: "err", text: e.message || "Failed to load ecommerce data" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setStatusMsg(null);
    const res = await fetch("/api/ecommerce/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName.trim(), description: newCatDesc.trim() })
    });
    const data = await res.json();
    if (!data.success) {
      setStatusMsg({ type: "err", text: data.error });
      return;
    }
    setNewCatName("");
    setNewCatDesc("");
    setCategories((prev) => [...prev, data.category]);
    setStatusMsg({ type: "ok", text: `Category "${data.category.name}" created.` });
  };

  const handleDeleteCategory = async (id: string) => {
    setCategories((prev) => prev.filter((c) => c._id !== id));
    await fetch(`/api/ecommerce/categories?id=${id}`, { method: "DELETE" });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setStatusMsg(null);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/ecommerce/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!data.success) {
          setStatusMsg({ type: "err", text: `Image upload failed: ${data.error || "Unknown error"}` });
          break;
        }
        setProdImages((prev) => [...prev, data.image]);
        setStatusMsg({ type: "ok", text: "Image added successfully!" });
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = async (img: ProductImage) => {
    await fetch(`/api/ecommerce/upload?publicPath=${encodeURIComponent(img.publicPath)}`, { method: "DELETE" });
    setProdImages((prev) => prev.filter((i) => i.publicPath !== img.publicPath));
  };

  const parseOptions = (raw: string): ProductOption[] => {
    if (!raw.trim()) return [];
    return raw
      .split("|")
      .map((part) => {
        const [name, vals] = part.split(":");
        if (!name || !vals) return null;
        return {
          name: name.trim(),
          values: vals.split(",").map((v) => v.trim()).filter(Boolean),
          required: true
        };
      })
      .filter(Boolean) as ProductOption[];
  };

  const resetProductForm = () => {
    setEditingId(null);
    setProdName("");
    setProdDesc("");
    setProdPrice("");
    setProdPricingType("fixed");
    setProdCustomLabel("");
    setProdQuantityPrompt("");
    setProdCategoryId("");
    setProdImages([]);
    setProdOptionsText("");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const payload = {
      id: editingId,
      name: prodName.trim(),
      description: prodDesc.trim(),
      price: Number(prodPrice),
      pricingType: prodPricingType,
      customPricingLabel: prodCustomLabel.trim(),
      quantityPrompt: prodQuantityPrompt.trim(),
      categoryId: prodCategoryId || undefined,
      images: prodImages,
      options: parseOptions(prodOptionsText)
    };

    const res = await fetch("/api/ecommerce/products", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!data.success) {
      setStatusMsg({ type: "err", text: data.error });
      return;
    }
    if (editingId) {
      setProducts((prev) => prev.map((p) => (p._id === editingId ? data.product : p)));
    } else {
      setProducts((prev) => [...prev, data.product]);
    }
    setStatusMsg({ type: "ok", text: editingId ? "Product updated." : "Product added to catalogue." });
    resetProductForm();
  };

  const handleToggleProduct = async (p: ProductItem) => {
    setProducts((prev) => prev.map((item) => (item._id === p._id ? { ...item, isActive: !item.isActive } : item)));
    await fetch("/api/ecommerce/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p._id, isActive: !p.isActive })
    });
  };

  const handleDeleteProduct = async (id: string) => {
    setProducts((prev) => prev.filter((p) => p._id !== id));
    await fetch(`/api/ecommerce/products?id=${id}`, { method: "DELETE" });
  };

  const handleOrderStatus = async (id: string, status: OrderItem["status"]) => {
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    await fetch("/api/ecommerce/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading Ecommerce Catalogue...</div>;
  }

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div
          className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium ${
            statusMsg.type === "ok"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {statusMsg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {limits && usage && (
        <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500">Categories</span>
            <p className="font-bold text-slate-900 text-sm">
              {usage.categoriesCount} / {limits.maxCategories}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Products</span>
            <p className="font-bold text-slate-900 text-sm">
              {usage.productsCount} / {limits.maxProducts}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Uploaded Images</span>
            <p className="font-bold text-slate-900 text-sm">
              {usage.totalImages} / {limits.maxTotalImages}
            </p>
          </div>
        </div>
      )}

      {/* Categories Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <Tag className="w-4 h-4 text-emerald-600" />
          <h3>1. Categories</h3>
        </div>
        <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Category name (e.g. Chocolate Cakes)"
            className="flex-1 min-w-[180px] px-3 py-2 text-sm border border-slate-200 rounded-xl"
            required
          />
          <input
            type="text"
            value={newCatDesc}
            onChange={(e) => setNewCatDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="flex-1 min-w-[180px] px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <div
              key={c._id}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full text-xs font-medium text-slate-700"
            >
              <span>{c.name}</span>
              <button
                type="button"
                onClick={() => handleDeleteCategory(c._id)}
                className="text-slate-400 hover:text-red-600"
                title="Delete category"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Product Add/Edit Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Package className="w-4 h-4 text-emerald-600" />
            <h3>{editingId ? "Edit Product" : "2. Add Product"}</h3>
          </div>
          {editingId && (
            <button type="button" onClick={resetProductForm} className="text-xs text-slate-500 underline">
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={prodName}
            onChange={(e) => setProdName(e.target.value)}
            placeholder="Product name (e.g. Chocolate Truffle Cake)"
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            required
          />
          <select
            value={prodCategoryId}
            onChange={(e) => setProdCategoryId(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
          >
            <option value="">-- Select Category (Optional) --</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            step="0.01"
            value={prodPrice}
            onChange={(e) => setProdPrice(e.target.value)}
            placeholder="Price in ₹ (e.g. 800)"
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            required
          />
          <select
            value={prodPricingType}
            onChange={(e) => setProdPricingType(e.target.value as any)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
          >
            <option value="fixed">Fixed Price (₹)</option>
            <option value="per_kg">Per KG (₹/kg)</option>
            <option value="per_unit">Per Unit (₹/unit)</option>
            <option value="per_quantity">Per Quantity</option>
            <option value="custom">Custom Pricing</option>
          </select>

          {prodPricingType === "custom" && (
            <input
              type="text"
              value={prodCustomLabel}
              onChange={(e) => setProdCustomLabel(e.target.value)}
              placeholder="Custom unit label (e.g. bouquet, box)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          )}

          <input
            type="text"
            value={prodQuantityPrompt}
            onChange={(e) => setProdQuantityPrompt(e.target.value)}
            placeholder="Custom quantity question (optional, e.g. How many KG?)"
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />

          <input
            type="text"
            value={prodOptionsText}
            onChange={(e) => setProdOptionsText(e.target.value)}
            placeholder="Options (e.g. Size: S, M, L | Colour: Red, Blue)"
            className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />

          <textarea
            value={prodDesc}
            onChange={(e) => setProdDesc(e.target.value)}
            placeholder="Product description..."
            rows={2}
            className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />

          {/* Image Upload */}
          <div className="md:col-span-2 space-y-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? "Uploading..." : "Upload Product Images (JPG, PNG, WEBP)"}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageUpload} className="hidden" />
            </label>
            {prodImages.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {prodImages.map((img) => (
                  <div key={img.publicPath} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200">
                    <img src={img.url || img.publicPath} alt="Product" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img)}
                      className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700"
            >
              {editingId ? "Update Product" : "Save Product"}
            </button>
          </div>
        </form>
      </div>

      {/* Product List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h3 className="font-bold text-slate-900">3. Products ({products.length})</h3>
        <div className="divide-y divide-slate-100">
          {products.map((p) => (
            <div key={p._id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {p.images?.[0]?.url || p.images?.[0]?.publicPath ? (
                  <img src={p.images[0].url || p.images[0].publicPath} alt={p.name} className="w-12 h-12 rounded-xl object-cover border" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-sm text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">
                    ₹{p.price} ({p.pricingType})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleProduct(p)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    p.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {p.isActive ? "Active" : "Disabled"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(p._id);
                    setProdName(p.name);
                    setProdDesc(p.description || "");
                    setProdPrice(String(p.price));
                    setProdPricingType(p.pricingType);
                    setProdCustomLabel(p.customPricingLabel || "");
                    setProdQuantityPrompt(p.quantityPrompt || "");
                    setProdCategoryId(p.categoryId || "");
                    setProdImages(p.images || []);
                    setProdOptionsText(
                      (p.options || []).map((o) => `${o.name}: ${o.values.join(", ")}`).join(" | ")
                    );
                  }}
                  className="text-xs text-emerald-600 font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(p._id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <ShoppingBag className="w-4 h-4 text-emerald-600" />
          <h3>4. Orders ({orders.length})</h3>
        </div>
        {orders.length === 0 ? (
          <p className="text-xs text-slate-500">No orders placed yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.slice(0, 10).map((o) => (
              <div key={o._id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">
                    {o.orderId} — {o.productName} ({o.quantity} {o.unitLabel})
                  </p>
                  <p className="text-slate-500">
                    +{o.customerPhone} • Total: ₹{o.totalAmount}
                  </p>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => handleOrderStatus(o._id, e.target.value as any)}
                  className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-xs font-medium"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
