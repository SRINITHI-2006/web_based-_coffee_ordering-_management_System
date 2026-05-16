import { useEffect, useState } from "react";
import { getActiveCategories, getAllMenuItems, searchMenuItems } from "../services/menuService";
import { FaSearch, FaShoppingCart, FaClock } from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { toast } from "react-toastify";

export default function MenuPage() {
const [categories, setCategories] = useState([]);
const [items, setItems] = useState([]);
const [filteredItems, setFilteredItems] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [searchQuery, setSearchQuery] = useState("");
const [selectedCategoryId, setSelectedCategoryId] = useState("all");
const { addToCart } = useCart();

const loadMenu = async () => {
setLoading(true);
setError("");
try {
const [categoryData, itemData] = await Promise.all([
getActiveCategories(),
getAllMenuItems()
]);

console.log("Loaded categories:", categoryData);
console.log("Loaded items:", itemData);

setCategories(categoryData);
setItems(itemData);
// Filter items to show only available ones
const availableItems = itemData.filter(item => item.available || item.isAvailable);
setFilteredItems(availableItems);
} catch (e) {
setError("Failed to load menu. Please try again later.");
console.error("Menu loading error:", e);
} finally {
setLoading(false);
}
};

useEffect(() => {
loadMenu();
}, []);

useEffect(() => {
// Filter items based on availability first
let filtered = items.filter(item => item.available || item.isAvailable);

if (selectedCategoryId !== "all") {
filtered = filtered.filter(item => item.category.id.toString() === selectedCategoryId);
}

if (searchQuery) {
filtered = filtered.filter(item =>
item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
(item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
);
}

setFilteredItems(filtered);
}, [selectedCategoryId, searchQuery, items]);

const handleSearch = async (e) => {
e.preventDefault();
if (!searchQuery.trim()) {
loadMenu();
return;
}

setLoading(true);
setError("");
try {
const searchResults = await searchMenuItems(searchQuery);
// Filter to show only available items
const availableResults = searchResults.filter(item => item.available || item.isAvailable);
setFilteredItems(availableResults);
toast.info(`Found ${availableResults.length} available items.`);
} catch (e) {
toast.error("Search failed.");
} finally {
setLoading(false);
}
};

const isItemAvailable = (item) => {
return item.available || item.isAvailable;
};

const isCategoryActive = (category) => {
return category.active || category.isActive;
};

return (
<div className="menu-page">
<div className="menu-header">
<h1 className="section-title text-center">Our Menu</h1>
<p className="text-center muted" style={{ marginBottom: 30 }}>Discover our delicious selection of coffee, beverages, and delights</p>
</div>

{/* Search and Filter Bar */}
<form className="menu-filter-bar" onSubmit={handleSearch} style={{
background: 'var(--card)',
border: '1px solid var(--border)',
borderRadius: '16px',
padding: '20px',
marginBottom: '30px',
display: 'flex',
flexWrap: 'wrap',
gap: '15px',
alignItems: 'flex-end'
}}>
<div className="filter-group" style={{ flex: '1', minWidth: '200px' }}>
<label>Search Items</label>
<input
type="text"
placeholder="Search menu items..."
value={searchQuery}
onChange={(e) => setSearchQuery(e.target.value)}
className="input"
style={{ background: 'var(--ui-bg)' }}
/>
</div>
<div className="filter-group" style={{ minWidth: '180px' }}>
<label>Filter by Category</label>
<select className="input" value={selectedCategoryId} onChange={(e) => setSelectedCategoryId(e.target.value)}>
<option value="all">All Categories</option>
{categories.filter(isCategoryActive).map(cat => (
<option key={cat.id} value={cat.id}>{cat.categoryName}</option>
))}
</select>
</div>
<div className="filter-group">
<button className="btn" type="submit" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
<FaSearch /> Search
</button>
</div>
</form>

{/* Category Tabs */}
<div className="category-tabs" style={{
display: 'flex',
flexWrap: 'wrap',
gap: '10px',
marginBottom: '30px',
justifyContent: 'center'
}}>
<button
className={`category-tab ${selectedCategoryId === "all" ? "active" : ""}`}
onClick={() => setSelectedCategoryId("all")}
style={{
padding: '8px 16px',
border: selectedCategoryId === "all" ? '2px solid var(--brand)' : '1px solid var(--border)',
background: selectedCategoryId === "all" ? 'var(--brand)' : 'var(--card)',
color: selectedCategoryId === "all" ? 'white' : 'var(--text)',
borderRadius: '20px',
cursor: 'pointer',
transition: 'all 0.2s ease'
}}
>
All Items
</button>
{categories.filter(isCategoryActive).map(category => (
<button
key={category.id}
className={`category-tab ${selectedCategoryId === category.id.toString() ? "active" : ""}`}
onClick={() => setSelectedCategoryId(category.id.toString())}
style={{
padding: '8px 16px',
border: selectedCategoryId === category.id.toString() ? '2px solid var(--brand)' : '1px solid var(--border)',
background: selectedCategoryId === category.id.toString() ? 'var(--brand)' : 'var(--card)',
color: selectedCategoryId === category.id.toString() ? 'white' : 'var(--text)',
borderRadius: '20px',
cursor: 'pointer',
transition: 'all 0.2s ease'
}}
>
{category.categoryName}
</button>
))}
</div>

{/* Loading and Error States */}
{loading ? (
<div className="loading-state" style={{ textAlign: 'center', padding: '40px' }}>
<p className="muted">Loading delicious items...</p>
</div>
) : error ? (
<div className="error-state" style={{ textAlign: 'center', padding: '40px' }}>
<p className="badge danger">{error}</p>
</div>
) : (
/* Menu Items Grid */
<div className="enhanced-menu-grid" style={{
display: 'grid',
gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
gap: '24px'
}}>
{filteredItems.length === 0 ? (
<div style={{
gridColumn: '1 / -1',
textAlign: 'center',
padding: '40px'
}}>
<p className="muted">No available items found. Please check back later or contact the restaurant.</p>
</div>
) : (
filteredItems.map(item => (
<div key={item.id} className="enhanced-menu-card" style={{
background: 'var(--card)',
border: '1px solid var(--border)',
borderRadius: '16px',
overflow: 'hidden',
transition: 'all 0.3s ease',
boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
':hover': {
transform: 'translateY(-5px)',
boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)'
}
}}>
{/* Item Image */}
<div className="menu-card-image" style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
<img
src={item.imageUrl || 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg'}
alt={item.itemName}
style={{
width: '100%',
height: '100%',
objectFit: 'cover',
transition: 'transform 0.3s ease'
}}
onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
/>
<div className="category-badge" style={{
position: 'absolute',
top: '10px',
left: '10px',
background: 'rgba(111, 59, 255, 0.9)',
color: 'white',
padding: '4px 8px',
borderRadius: '12px',
fontSize: '0.75rem',
fontWeight: '600'
}}>
{item.category?.categoryName || 'No Category'}
</div>
</div>

{/* Item Content */}
<div className="menu-card-content" style={{ padding: '20px' }}>
<div className="item-header" style={{ marginBottom: '10px' }}>
<h3 style={{
margin: '0 0 5px 0',
color: 'var(--text)',
fontSize: '1.2rem',
fontWeight: '600'
}}>
{item.itemName}
</h3>
<p className="muted" style={{
fontSize: '0.9rem',
lineHeight: '1.4',
margin: '0 0 12px 0'
}}>
{item.description || 'Delicious item from our menu'}
</p>
</div>

{/* Item Details */}
<div className="item-details" style={{
display: 'flex',
alignItems: 'center',
justifyContent: 'space-between',
marginBottom: '15px'
}}>
<div className="price-section">
<span className="price" style={{
fontSize: '1.4rem',
fontWeight: 'bold',
color: 'var(--brand-2)'
}}>
₹{item.price}
</span>
</div>
<div className="prep-time" style={{
display: 'flex',
alignItems: 'center',
gap: '4px',
color: 'var(--muted)',
fontSize: '0.85rem'
}}>
<FaClock />
{item.preparationTime || 15} min
</div>
</div>

{/* Add to Cart Button */}
<button
className="btn full-width"
onClick={() => addToCart(item)}
disabled={!isItemAvailable(item)}
style={{
display: 'flex',
alignItems: 'center',
justifyContent: 'center',
gap: '8px',
width: '100%',
padding: '12px'
}}
>
<FaShoppingCart />
Add to Cart
</button>
</div>
</div>
))
)}
</div>
)}
</div>
);
}