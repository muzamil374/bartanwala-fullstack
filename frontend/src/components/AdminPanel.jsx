import React, { useState } from 'react';

export default function AdminPanel({
  apiBaseUrl,
  resolveAssetUrl,
  categories,
  settings,
  categoryCovers,
  products,
  onDataUpdated,
  onExitAdmin
}) {
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(() => sessionStorage.getItem('bw_admin_token') || '');
  const [authError, setAuthError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [formSettings, setFormSettings] = useState(() => ({ ...settings }));
  const [coverCategory, setCoverCategory] = useState(
    categories?.[0]?.name || 'Electric Appliances'
  );
  const [coverFile, setCoverFile] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    originalPrice: '',
    price: '',
    category: categories?.[0]?.name || 'Electric Appliances',
    subCategory: '',
    inStock: true
  });
  const [productFile, setProductFile] = useState(null);

  function apiUrl(route) {
    return apiBaseUrl ? `${apiBaseUrl}${route}` : route;
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    setStatusMsg('');
    try {
      const res = await fetch(apiUrl('/api/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok || !data.token) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem('bw_admin_token', data.token);
      setToken(data.token);
      setPassword('');
      setFormSettings({ ...settings });
      setStatusMsg('Signed in. Updates save directly to your server.');
    } catch (err) {
      setAuthError(err.message || 'Invalid password');
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setStatusMsg('');
    try {
      const res = await fetch(apiUrl('/api/settings'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formSettings)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings');
      await onDataUpdated();
      setStatusMsg('Shop settings saved to server.');
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  }

  async function handleUploadCover(e) {
    e.preventDefault();
    setStatusMsg('');
    if (!coverFile) {
      setStatusMsg('Please choose an image file first.');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('category', coverCategory);
      fd.append('image', coverFile);

      const res = await fetch(apiUrl('/api/category-cover'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload cover');
      setCoverFile(null);
      await onDataUpdated();
      setStatusMsg(`Updated cover for ${coverCategory}.`);
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  }

  async function handleAddProduct(e) {
    e.preventDefault();
    setStatusMsg('');
    try {
      const fd = new FormData();
      fd.append('name', newProduct.name);
      fd.append('description', newProduct.description);
      fd.append('originalPrice', newProduct.originalPrice);
      fd.append('price', newProduct.price);
      fd.append('category', newProduct.category);
      fd.append('subCategory', newProduct.subCategory);
      fd.append('inStock', String(newProduct.inStock));
      if (productFile) fd.append('image', productFile);

      const res = await fetch(apiUrl('/api/products'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add product');

      setNewProduct({
        name: '',
        description: '',
        originalPrice: '',
        price: '',
        category: categories?.[0]?.name || 'Electric Appliances',
        subCategory: '',
        inStock: true
      });
      setProductFile(null);
      await onDataUpdated();
      setStatusMsg('Product added to catalog.');
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  }

  async function handleDeleteProduct(id) {
    setStatusMsg('');
    try {
      const res = await fetch(apiUrl(`/api/products/${id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete product');
      await onDataUpdated();
      setStatusMsg('Product deleted.');
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  }

  if (!token) {
    return (
      <div className="admin-wrap" style={{ maxWidth: '460px', paddingTop: '80px' }}>
        <div className="admin-card">
          <h1 className="serif" style={{ fontSize: '36px', color: 'var(--ch-gleam)' }}>
            Store Manager
          </h1>
          <p style={{ fontSize: '14px', opacity: 0.8, marginTop: '6px' }}>
            Sign in to update covers, products, and shop details on your server.
          </p>

          <form onSubmit={handleLogin} style={{ marginTop: '18px' }}>
            <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Admin Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter admin password"
            />
            {authError && (
              <p style={{ color: '#fca5a5', fontSize: '13px', marginBottom: '12px' }}>
                {authError}
              </p>
            )}
            <div className="nav-actions">
              <button type="submit" className="btn">
                Sign In
              </button>
              <button type="button" className="btn" onClick={onExitAdmin}>
                View Live Store
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-wrap">
      <div className="admin-top">
        <h1 className="serif" style={{ fontSize: '42px', color: 'var(--ch-gleam)' }}>
          Store Manager
        </h1>
        <div className="nav-actions">
          <button type="button" className="btn" onClick={onExitAdmin}>
            View Live Store
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              sessionStorage.removeItem('bw_admin_token');
              setToken('');
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="panel-3d-slab" style={{ padding: '14px 18px', marginBottom: '18px', color: 'var(--ch-gleam)' }}>
          {statusMsg}
        </div>
      )}

      <div className="panel-3d-slab" style={{ padding: '20px 24px' }}>
        <h2 className="serif" style={{ fontSize: '30px', color: 'var(--ch-gleam)' }}>
          Manage Catalog ({products.length})
        </h2>
        {products.length > 0 && (
          <div style={{ marginTop: '14px', display: 'grid', gap: '10px' }}>
            {products.map((p) => (
              <div
                key={p?._id || p?.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(232, 207, 151, 0.2)'
                }}
              >
                <div>
                  <strong>{p?.name}</strong>{' '}
                  <span style={{ fontSize: '13px', opacity: 0.75 }}>
                    — {p?.category} • Rs. {Number(p?.price || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <button type="button" className="btn" onClick={() => handleDeleteProduct(p._id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="admin-grid">
        <form onSubmit={handleAddProduct} className="admin-card">
          <h2 className="serif" style={{ fontSize: '30px', color: 'var(--ch-gleam)', marginBottom: '10px' }}>
            Add New Product
          </h2>

          <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Product Name</label>
          <input
            type="text"
            required
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
          />

          <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Description</label>
          <textarea
            rows={2}
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
          />

          <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>
            Original Price (Cut Price, Rs.)
          </label>
          <input
            type="number"
            min="0"
            placeholder="e.g. 5999 (optional)"
            value={newProduct.originalPrice}
            onChange={(e) => setNewProduct({ ...newProduct, originalPrice: e.target.value })}
          />

          <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>
            Final Price (Selling Price, Rs.)
          </label>
          <input
            type="number"
            required
            min="0"
            placeholder="e.g. 4999"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
          />

          <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Category</label>
          <select
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Product Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProductFile(e.target.files?.[0] || null)}
          />

          <button type="submit" className="btn">
            Add Product
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <form onSubmit={handleUploadCover} className="admin-card">
            <h2 className="serif" style={{ fontSize: '30px', color: 'var(--ch-gleam)', marginBottom: '10px' }}>
              3D Category Panel Covers
            </h2>

            <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Select Category Panel</label>
            <select
              value={coverCategory}
              onChange={(e) => setCoverCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>
              Upload Cover Image for {coverCategory}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            />

            {categoryCovers?.[coverCategory] && (
              <div style={{ marginBottom: '16px', maxWidth: '180px', aspectRatio: '1/1', borderRadius: '10px', overflow: 'hidden' }}>
                <img
                  src={resolveAssetUrl(categoryCovers[coverCategory])}
                  alt={coverCategory}
                  className="media-frame-img"
                />
              </div>
            )}

            <button type="submit" className="btn">
              Update Panel Cover
            </button>
          </form>

          <form onSubmit={handleSaveSettings} className="admin-card">
            <h2 className="serif" style={{ fontSize: '30px', color: 'var(--ch-gleam)', marginBottom: '10px' }}>
              Hero, Story, Visit & Shop Details
            </h2>

            <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Hero Headline — Line 1</label>
            <input
              type="text"
              value={formSettings.heroTitleLine1 || ''}
              onChange={(e) =>
                setFormSettings({ ...formSettings, heroTitleLine1: e.target.value })
              }
            />

            <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>
              Hero Headline — Line 2 (Gold Italic)
            </label>
            <input
              type="text"
              value={formSettings.heroTitleLine2 || ''}
              onChange={(e) =>
                setFormSettings({ ...formSettings, heroTitleLine2: e.target.value })
              }
            />

            <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>WhatsApp Number</label>
            <input
              type="text"
              placeholder="919876543210"
              value={formSettings.whatsappNumber || ''}
              onChange={(e) =>
                setFormSettings({ ...formSettings, whatsappNumber: e.target.value })
              }
            />

            <label style={{ fontSize: '13px', color: 'var(--ch-bright)' }}>Shop Address</label>
            <input
              type="text"
              value={formSettings.address || ''}
              onChange={(e) => setFormSettings({ ...formSettings, address: e.target.value })}
            />

            <button type="submit" className="btn">
              Save Shop Details
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
