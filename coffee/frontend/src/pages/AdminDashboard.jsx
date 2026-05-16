import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { generateStaffAccessToken } from "../services/authService";
import { addTable, getAllTables, updateTable } from "../services/tableService";
import {
  getAdminMenuCategories, addMenuCategory, updateMenuCategory,
  softDeleteMenuCategory, addMenuItem, updateMenuItem,
  softDeleteMenuItem, getAdminMenuItems, refundPayment, getAllPayments,
} from "../services/adminService";
import {
  FaPlus, FaTable, FaUserCog, FaUtensils,
  FaEdit, FaTrash, FaEye, FaEyeSlash, FaMoneyBillWave, FaSearch,
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function AdminDashboard({ tab }) {
  const { user } = useAuth();

  // Tokens
  const [chefToken, setChefToken] = useState("");
  const [waiterToken, setWaiterToken] = useState("");
  const [loadingTokens, setLoadingTokens] = useState(false);

  // Tables
  const [tables, setTables] = useState([]);
  const [tableForm, setTableForm] = useState({
    tableNumber: "", seatingCapacity: 2,
    locationZone: "Indoor", isAvailable: true, tableType: "REGULAR",
  });
  const [showAddTableForm, setShowAddTableForm] = useState(false);
  const [loadingTables, setLoadingTables] = useState(true);

  // Menu
  const [categories, setCategories] = useState([]);
  const [categoryForm, setCategoryForm] = useState({
    categoryName: "", description: "", displayOrder: 0, active: true,
  });
  const [items, setItems] = useState([]);
  const [itemForm, setItemForm] = useState({
    itemName: "", description: "", price: 0,
    preparationTime: 15, imageUrl: "", available: true, categoryId: "",
  });
  const [editingItem, setEditingItem] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [showAddItemForm, setShowAddItemForm] = useState(false);
  const [showAddCategoryForm, setShowAddCategoryForm] = useState(false);

  // Payments / Refunds
  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredPayments, setFilteredPayments] = useState([]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    if (tab === "tables") loadTables();
    else if (tab === "menu") loadMenuData();
    else if (tab === "refunds") loadPayments();
  }, [user, tab]);

  // ── Tokens ──────────────────────────────────────────────────────────────────
  const genToken = async (role) => {
    setLoadingTokens(true);
    try {
      const code = await generateStaffAccessToken(user.token, role);
      if (role === "CHEF") setChefToken(code);
      if (role === "WAITER") setWaiterToken(code);
      toast.success(`Generated new ${role} token!`);
    } catch (e) {
      toast.error(e?.response?.data || "Failed to generate token");
    } finally {
      setLoadingTokens(false);
    }
  };

  // ── Tables ───────────────────────────────────────────────────────────────────
  const loadTables = async () => {
    setLoadingTables(true);
    try {
      const data = await getAllTables(user.token);
      setTables(data || []);
    } catch { toast.error("Failed to load tables."); }
    finally { setLoadingTables(false); }
  };

  const addTableHandler = async (e) => {
    e.preventDefault();
    try {
      await addTable(user.token, {
        ...tableForm,
        tableNumber: parseInt(tableForm.tableNumber),
        seatingCapacity: parseInt(tableForm.seatingCapacity),
      });
      setTableForm({ tableNumber: "", seatingCapacity: 2, locationZone: "Indoor", isAvailable: true, tableType: "REGULAR" });
      setShowAddTableForm(false);
      await loadTables();
      toast.success("Table added!");
    } catch (e) { toast.error(e?.response?.data || "Failed to add table."); }
  };

  const toggleAvail = async (table) => {
    try {
      await updateTable(user.token, table.id, { ...table, isAvailable: !table.isAvailable });
      await loadTables();
      toast.success("Table availability updated.");
    } catch (e) { toast.error(e?.response?.data || "Update failed."); }
  };

  // ── Menu ─────────────────────────────────────────────────────────────────────
  const loadMenuData = async () => {
    setLoadingMenu(true);
    try {
      const [categoryData, itemData] = await Promise.all([
        getAdminMenuCategories(),
        getAdminMenuItems(),
      ]);
      setCategories(categoryData || []);
      setItems(itemData || []);
    } catch { toast.error("Failed to load menu data."); }
    finally { setLoadingMenu(false); }
  };

  const addCategoryHandler = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        categoryName: categoryForm.categoryName,
        description: categoryForm.description,
        displayOrder: categoryForm.displayOrder,
        active: true,
      };
      if (editingCategory) {
        await updateMenuCategory(editingCategory.id, payload);
        toast.success("Category updated!");
        setEditingCategory(null);
      } else {
        await addMenuCategory(payload);
        toast.success("Category added!");
      }
      setCategoryForm({ categoryName: "", description: "", displayOrder: 0, active: true });
      setShowAddCategoryForm(false);
      await loadMenuData();
    } catch (e) { toast.error(e?.response?.data || "Failed to save category."); }
  };

  const editCategory = (category) => {
    setEditingCategory(category);
    setCategoryForm({
      categoryName: category.categoryName,
      description: category.description || "",
      displayOrder: category.displayOrder || 0,
      active: category.active,
    });
    setShowAddCategoryForm(true);
  };

  const deleteCategoryHandler = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await softDeleteMenuCategory(id);
      toast.success("Category deleted!");
      await loadMenuData();
    } catch (e) { toast.error(e?.response?.data || "Failed to delete category."); }
  };

  const addMenuItemHandler = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        itemName: itemForm.itemName,
        description: itemForm.description,
        price: parseFloat(itemForm.price),
        preparationTime: parseInt(itemForm.preparationTime),
        imageUrl: itemForm.imageUrl,
        available: true,
        category: { id: parseInt(itemForm.categoryId) },
      };
      if (editingItem) {
        await updateMenuItem(editingItem.id, payload);
        toast.success("Item updated!");
        setEditingItem(null);
      } else {
        await addMenuItem(payload);
        toast.success("Item added!");
      }
      setItemForm({ itemName: "", description: "", price: 0, preparationTime: 15, imageUrl: "", available: true, categoryId: "" });
      setShowAddItemForm(false);
      await loadMenuData();
    } catch (e) { toast.error(e?.response?.data || "Failed to save item."); }
  };

  const editMenuItem = (item) => {
    setEditingItem(item);
    setItemForm({
      itemName: item.itemName,
      description: item.description || "",
      price: item.price,
      preparationTime: item.preparationTime || 15,
      imageUrl: item.imageUrl || "",
      available: item.available,
      categoryId: item.category?.id || "",
    });
    setShowAddItemForm(true);
  };

  const toggleItemAvailability = async (item) => {
    try {
      await updateMenuItem(item.id, { ...item, available: !item.available, category: { id: item.category.id } });
      await loadMenuData();
      toast.success("Item availability updated!");
    } catch (e) { toast.error(e?.response?.data || "Failed to update item."); }
  };

  const deleteMenuItemHandler = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await softDeleteMenuItem(id);
      toast.success("Item deleted!");
      await loadMenuData();
    } catch (e) { toast.error(e?.response?.data || "Failed to delete item."); }
  };

  // ── Payments / Refunds ───────────────────────────────────────────────────────
  const loadPayments = async () => {
    setLoadingPayments(true);
    try {
      const data = await getAllPayments();
      setPayments(data || []);
      setFilteredPayments(data || []);
    } catch { toast.error("Failed to load payments."); }
    finally { setLoadingPayments(false); }
  };

  const handleRefund = async (paymentId) => {
    if (!window.confirm("Process this refund?")) return;
    try {
      await refundPayment(paymentId);
      toast.success("Refund processed!");
      await loadPayments();
    } catch (e) {
      toast.error(e?.response?.data || "Refund failed.");
    }
  };

  /**
   * FIX: PaymentResponse DTO has foodOrderId (not foodOrder.id) and
   * does NOT have a customer field. Search by id, foodOrderId, transactionId only.
   */
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPayments(payments);
      return;
    }
    const term = searchTerm.toLowerCase();
    const filtered = payments.filter((p) => {
      const payId = `PAY${String(p.id).padStart(4, "0")}`.toLowerCase();
      const ordId = p.foodOrderId ? `ORD${String(p.foodOrderId).padStart(4, "0")}`.toLowerCase() : "";
      const txn = (p.transactionId || "").toLowerCase();
      return payId.includes(term) || ordId.includes(term) || txn.includes(term);
    });
    setFilteredPayments(filtered);
  }, [searchTerm, payments]);

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const isCategoryActive = (c) => c.active;
  const isItemAvailable = (i) => i.available;

  // ── Render ───────────────────────────────────────────────────────────────────
  const renderContent = () => {
    switch (tab) {

      case "tokens":
        return (
          <div className="card">
            <h2 className="section-title"><FaUserCog /> Staff Access Tokens</h2>
            <p className="muted">Generate one-time access tokens for Chefs and Waiters to register.</p>
            <div className="actions" style={{ marginTop: 20, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn" disabled={loadingTokens} onClick={() => genToken("CHEF")}>
                Generate Chef Token
              </button>
              <button className="btn secondary" disabled={loadingTokens} onClick={() => genToken("WAITER")}>
                Generate Waiter Token
              </button>
            </div>
            {(chefToken || waiterToken) && (
              <div className="card" style={{ marginTop: 20, background: "var(--ui-bg)" }}>
                {chefToken && <p>Chef Token: <span className="kbd">{chefToken}</span></p>}
                {waiterToken && <p>Waiter Token: <span className="kbd">{waiterToken}</span></p>}
                <p className="muted" style={{ marginTop: 8 }}>Share privately. One-time use only.</p>
              </div>
            )}
          </div>
        );

      case "tables":
        return (
          <div className="card">
            <div className="flex-between">
              <h2 className="section-title"><FaTable /> Restaurant Tables</h2>
              <button className="btn" onClick={() => setShowAddTableForm(!showAddTableForm)}>
                <FaPlus /> {showAddTableForm ? "Hide Form" : "Add Table"}
              </button>
            </div>

            {showAddTableForm && (
              <form onSubmit={addTableHandler} style={{ marginTop: 20, padding: 20, background: "var(--ui-bg)", borderRadius: 12 }}>
                <div className="form-row">
                  <div>
                    <label>Table Number</label>
                    <input className="input" type="number" value={tableForm.tableNumber}
                      onChange={(e) => setTableForm({ ...tableForm, tableNumber: e.target.value })} required />
                  </div>
                  <div>
                    <label>Seating Capacity</label>
                    <input className="input" type="number" value={tableForm.seatingCapacity}
                      onChange={(e) => setTableForm({ ...tableForm, seatingCapacity: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div>
                    <label>Location Zone</label>
                    <select className="input" value={tableForm.locationZone}
                      onChange={(e) => setTableForm({ ...tableForm, locationZone: e.target.value })}>
                      <option>Indoor</option><option>Window</option><option>Garden</option><option>Outdoor</option>
                    </select>
                  </div>
                  <div>
                    <label>Table Type</label>
                    <select className="input" value={tableForm.tableType}
                      onChange={(e) => setTableForm({ ...tableForm, tableType: e.target.value })}>
                      <option value="REGULAR">REGULAR</option>
                      <option value="VIP">VIP</option>
                      <option value="OUTDOOR">OUTDOOR</option>
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: 15, display: "flex", gap: 10 }}>
                  <button className="btn" type="submit">Add Table</button>
                  <button className="btn secondary" type="button" onClick={() => setShowAddTableForm(false)}>Cancel</button>
                </div>
              </form>
            )}

            {loadingTables ? <p className="muted text-center">Loading tables...</p> : (
              <div style={{ marginTop: 20, overflowX: "auto" }}>
                <table className="table">
                  <thead>
                    <tr><th>ID</th><th>Number</th><th>Capacity</th><th>Zone</th><th>Type</th><th>Available</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {tables.length === 0 && <tr><td colSpan={7} className="muted text-center">No tables found.</td></tr>}
                    {tables.map((t) => (
                      <tr key={t.id}>
                        <td>{t.id}</td><td>{t.tableNumber}</td><td>{t.seatingCapacity}</td>
                        <td>{t.locationZone}</td><td>{t.tableType}</td>
                        <td><span className={`badge ${t.isAvailable ? "success" : "danger"}`}>{t.isAvailable ? "Yes" : "No"}</span></td>
                        <td><button className="btn secondary btn-sm" onClick={() => toggleAvail(t)}>Toggle</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      case "menu":
        return (
          <div>
            <h2 className="section-title text-center"><FaUtensils /> Menu Management</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>

              {/* Categories */}
              <div className="card">
                <div className="flex-between" style={{ marginBottom: 20 }}>
                  <h3 style={{ margin: 0 }}><FaUtensils /> Categories</h3>
                  <button className="btn btn-sm" onClick={() => {
                    setShowAddCategoryForm(!showAddCategoryForm);
                    if (showAddCategoryForm) { setEditingCategory(null); setCategoryForm({ categoryName: "", description: "", displayOrder: 0, active: true }); }
                  }}>
                    <FaPlus /> {showAddCategoryForm ? "Hide" : "Add"}
                  </button>
                </div>

                {showAddCategoryForm && (
                  <form onSubmit={addCategoryHandler} style={{ marginBottom: 20, padding: 16, background: "var(--ui-bg)", borderRadius: 8 }}>
                    <label>Category Name</label>
                    <input className="input" placeholder="e.g. Hot Beverages" value={categoryForm.categoryName}
                      onChange={(e) => setCategoryForm({ ...categoryForm, categoryName: e.target.value })} required />
                    <label>Description</label>
                    <input className="input" placeholder="Brief description" value={categoryForm.description}
                      onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} />
                    <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                      <button className="btn btn-sm" type="submit">{editingCategory ? "Update" : "Add"} Category</button>
                      <button className="btn secondary btn-sm" type="button" onClick={() => { setShowAddCategoryForm(false); setEditingCategory(null); }}>Cancel</button>
                    </div>
                  </form>
                )}

                <div style={{ maxHeight: 400, overflowY: "auto" }}>
                  {loadingMenu ? <p className="muted text-center">Loading...</p> :
                    categories.length === 0 ? <p className="muted text-center">No categories yet.</p> :
                      categories.map((c) => (
                        <div key={c.id} style={{ marginBottom: 12, padding: 12, background: "var(--ui-bg)", borderRadius: 8, border: "1px solid var(--border)" }}>
                          <div className="flex-between" style={{ marginBottom: 6 }}>
                            <h4 style={{ margin: 0 }}>{c.categoryName}</h4>
                            <span className={`badge ${isCategoryActive(c) ? "success" : "danger"}`}>{isCategoryActive(c) ? "Active" : "Inactive"}</span>
                          </div>
                          <p className="muted" style={{ fontSize: "0.85rem", margin: "4px 0 8px" }}>{c.description || "No description"}</p>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button className="btn secondary btn-sm" onClick={() => editCategory(c)}><FaEdit /></button>
                            <button className="btn danger btn-sm" onClick={() => deleteCategoryHandler(c.id)}><FaTrash /></button>
                          </div>
                        </div>
                      ))
                  }
                </div>
              </div>

              {/* Menu Items */}
              <div className="card">
                <div className="flex-between" style={{ marginBottom: 20 }}>
                  <h3 style={{ margin: 0 }}><FaUtensils /> Menu Items</h3>
                  <button className="btn btn-sm" onClick={() => {
                    setShowAddItemForm(!showAddItemForm);
                    if (showAddItemForm) { setEditingItem(null); setItemForm({ itemName: "", description: "", price: 0, preparationTime: 15, imageUrl: "", available: true, categoryId: "" }); }
                  }}>
                    <FaPlus /> {showAddItemForm ? "Hide" : "Add"}
                  </button>
                </div>

                {showAddItemForm && (
                  <form onSubmit={addMenuItemHandler} style={{ marginBottom: 20, padding: 16, background: "var(--ui-bg)", borderRadius: 8 }}>
                    <div className="form-row">
                      <div>
                        <label>Item Name</label>
                        <input className="input" placeholder="e.g. Cappuccino" value={itemForm.itemName}
                          onChange={(e) => setItemForm({ ...itemForm, itemName: e.target.value })} required />
                      </div>
                      <div>
                        <label>Price (₹)</label>
                        <input className="input" type="number" step="0.01" value={itemForm.price}
                          onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} required />
                      </div>
                    </div>
                    <div className="form-row">
                      <div>
                        <label>Category</label>
                        <select className="input" value={itemForm.categoryId}
                          onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })} required>
                          <option value="">Select Category</option>
                          {categories.filter(isCategoryActive).map((c) => (
                            <option key={c.id} value={c.id}>{c.categoryName}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label>Prep Time (min)</label>
                        <input className="input" type="number" value={itemForm.preparationTime}
                          onChange={(e) => setItemForm({ ...itemForm, preparationTime: e.target.value })} />
                      </div>
                    </div>
                    <label>Image URL</label>
                    <input className="input" placeholder="https://..." value={itemForm.imageUrl}
                      onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })} />
                    <label>Description</label>
                    <textarea className="input" rows={2} value={itemForm.description}
                      onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
                    <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                      <button className="btn btn-sm" type="submit">{editingItem ? "Update" : "Add"} Item</button>
                      <button className="btn secondary btn-sm" type="button" onClick={() => { setShowAddItemForm(false); setEditingItem(null); }}>Cancel</button>
                    </div>
                  </form>
                )}

                <div style={{ maxHeight: 500, overflowY: "auto" }}>
                  {loadingMenu ? <p className="muted text-center">Loading...</p> :
                    items.length === 0 ? <p className="muted text-center">No items yet.</p> :
                      items.map((item) => (
                        <div key={item.id} style={{ marginBottom: 12, border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", background: "var(--ui-bg)" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12 }}>
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.itemName} style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 6 }} onError={(e) => { e.target.style.display = "none"; }} />
                            ) : (
                              <div style={{ width: 60, height: 60, background: "var(--border)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6 }}>
                                <FaUtensils />
                              </div>
                            )}
                            <div style={{ flex: 1 }}>
                              <div className="flex-between" style={{ marginBottom: 4 }}>
                                <h4 style={{ margin: 0 }}>{item.itemName}</h4>
                                <span className={`badge ${isItemAvailable(item) ? "success" : "danger"}`}>{isItemAvailable(item) ? "Available" : "Unavailable"}</span>
                              </div>
                              <p className="muted" style={{ fontSize: "0.8rem", margin: "2px 0" }}>
                                {item.category?.categoryName || "No Category"} • ₹{item.price} • {item.preparationTime || 15} min
                              </p>
                              <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                                <button className="btn secondary btn-sm" onClick={() => editMenuItem(item)}><FaEdit /></button>
                                <button className={`btn btn-sm ${isItemAvailable(item) ? "warning" : "success"}`} onClick={() => toggleItemAvailability(item)}>
                                  {isItemAvailable(item) ? <FaEyeSlash /> : <FaEye />}
                                </button>
                                <button className="btn danger btn-sm" onClick={() => deleteMenuItemHandler(item.id)}><FaTrash /></button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                  }
                </div>
              </div>
            </div>
          </div>
        );

      case "refunds":
        return (
          <div className="card">
            <h2 className="section-title"><FaMoneyBillWave /> Payment Refunds</h2>
            <p className="muted">Process refunds for completed payments.</p>

            {/* Search */}
            <div style={{ display: "flex", gap: 12, margin: "20px 0", alignItems: "flex-end" }}>
              <div style={{ flex: 1 }}>
                <label>Search by Payment ID, Order ID or Transaction ID</label>
                <input className="input" placeholder="e.g. PAY0001, ORD0001, txn_..."
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <button className="btn" onClick={() => setSearchTerm("")} style={{ marginBottom: 2 }}>
                <FaSearch /> Clear
              </button>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Completed", status: "COMPLETED", color: "var(--success)" },
                { label: "Refunded", status: "REFUNDED", color: "var(--warning)" },
                { label: "Failed", status: "FAILED", color: "var(--danger)" },
              ].map(({ label, status, color }) => (
                <div key={status} style={{ background: "var(--ui-bg)", padding: 16, borderRadius: 12, border: "1px solid var(--border)", textAlign: "center" }}>
                  <h4 style={{ margin: "0 0 8px", color }}>{label}</h4>
                  <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: "bold" }}>
                    {payments.filter((p) => p.paymentStatus === status).length}
                  </p>
                </div>
              ))}
              <div style={{ background: "var(--ui-bg)", padding: 16, borderRadius: 12, border: "1px solid var(--border)", textAlign: "center" }}>
                <h4 style={{ margin: "0 0 8px", color: "var(--brand-2)" }}>Total Amount</h4>
                <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: "bold" }}>
                  ₹{payments.reduce((s, p) => s + parseFloat(p.paymentAmount || 0), 0).toFixed(2)}
                </p>
              </div>
            </div>

            {/* Table */}
            {loadingPayments ? <p className="muted text-center">Loading payments...</p> : (
              <div style={{ overflowX: "auto" }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Payment ID</th>
                      <th>Order ID</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Status</th>
                      <th>Transaction ID</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.length === 0 ? (
                      <tr><td colSpan={8} className="muted text-center">No payments found.</td></tr>
                    ) : filteredPayments.map((p) => (
                      <tr key={p.id}>
                        <td>PAY{String(p.id).padStart(4, "0")}</td>
                        {/* FIX: use p.foodOrderId directly — PaymentResponse has foodOrderId not foodOrder.id */}
                        <td>{p.foodOrderId ? `ORD${String(p.foodOrderId).padStart(4, "0")}` : "N/A"}</td>
                        <td>₹{parseFloat(p.paymentAmount || 0).toFixed(2)}</td>
                        <td><span className="badge">{p.paymentMethod || "N/A"}</span></td>
                        <td>
                          <span className={`badge ${
                            p.paymentStatus === "COMPLETED" ? "success" :
                            p.paymentStatus === "REFUNDED" ? "warning" :
                            p.paymentStatus === "FAILED" ? "danger" : ""
                          }`}>{p.paymentStatus}</span>
                        </td>
                        <td>
                          <code style={{ fontSize: "0.75rem", background: "var(--ui-bg)", padding: "2px 6px", borderRadius: 4 }}>
                            {p.transactionId || "N/A"}
                          </code>
                        </td>
                        <td>{p.paymentDatetime ? new Date(p.paymentDatetime).toLocaleDateString() : "N/A"}</td>
                        <td>
                          {p.paymentStatus === "COMPLETED" ? (
                            <button className="btn danger btn-sm" onClick={() => handleRefund(p.id)}>
                              <FaMoneyBillWave /> Refund
                            </button>
                          ) : p.paymentStatus === "REFUNDED" ? (
                            <span className="badge warning">Refunded</span>
                          ) : (
                            <span className="badge">Not Eligible</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="card">
            <h2 className="section-title">Admin Dashboard</h2>
            <p className="muted">Select a section from the sidebar.</p>
          </div>
        );
    }
  };

  return <div style={{ minHeight: "100vh" }}>{renderContent()}</div>;
}