import { useEffect, useRef, useState } from 'react';
import { getProductPricing } from '../utils/pricing';

export const CATEGORY_TREE = {
  'Electric Appliances': [
    'Refrigerators',
    'Washing Machines',
    'Microwave Ovens',
    'Mixer Grinders',
    'Electric Kettles',
    'Induction Cooktops',
    'Pop-up Toasters',
    'Irons & Geysers'
  ],
  'Crockery & Tableware': [
    'Dinner Sets',
    'Bone China Tea Sets',
    'Bowls & Platters',
    'Cups & Mugs',
    'Glassware & Tumblers'
  ],
  'Cookware & Kitchen': [
    'Pressure Cookers',
    'Kadhai & Tawa',
    'Non-Stick Cookware',
    'Storage Containers'
  ],
  'Home & Gifting': [
    'Wedding Gift Sets',
    'Flasks & Thermos',
    'Serving Trays'
  ]
};

const STARTER_PRODUCTS = [
  {
    name: 'Dinner set',
    description: 'A full service for the family table, glazed to keep its shine.',
    originalPrice: 5999,
    price: 4999,
    category: 'Crockery & Tableware',
    subCategory: 'Dinner Sets',
    roomColor: '#0b2a22',
    inStock: true
  },
  {
    name: 'Mixer grinder',
    description: 'Heavy-duty motor with stainless steel jars for masalas, chutneys and batters.',
    originalPrice: 3999,
    price: 3299,
    category: 'Electric Appliances',
    subCategory: 'Mixer Grinders',
    roomColor: '#0b2a22',
    inStock: true
  },
  {
    name: 'Electric kettle',
    description: 'Fast-boil stainless steel kettle with auto shut-off for morning chai.',
    originalPrice: 1599,
    price: 1199,
    category: 'Electric Appliances',
    subCategory: 'Electric Kettles',
    roomColor: '#0b2a22',
    inStock: true
  },
  {
    name: 'Pop-up toaster',
    description: 'Even browning slots with removable crumb tray for quick breakfasts.',
    originalPrice: 2299,
    price: 1899,
    category: 'Electric Appliances',
    subCategory: 'Pop-up Toasters',
    roomColor: '#0b2a22',
    inStock: true
  }
];

const DEFAULT_SHOP_FORM = {
  shopName: 'Bartanwala',
  heroTitleLine1: 'For the table,',
  heroTitleLine2: 'and all behind it.',
  tagline: 'Fine crockery and dependable appliances, chosen piece by piece for homes that love to host.',
  visitTitleLine1: 'Come in.',
  visitTitleLine2: 'Stay for chai.',
  whatsappCtaText: 'Message us on WhatsApp',
  storyHeading: 'A house is remembered by the way it serves its guests.',
  storyBody: 'Hold a cup to the light. Feel the weight of a plate. Hear a mixer before you buy it. Visit us and test everything with your own hands.',
  address: 'Main Market, Heritage Chowk',
  hours: '10 am to 8 pm, Monday to Saturday',
  phoneDisplay: '+91 98765 43210',
  whatsappNumber: '919876543210',
  marqueeText: 'Crockery ✦ Electric Appliances ✦ Refrigerators ✦ Washing Machines ✦ Cookware ✦ Mixers ✦ Kettles ✦ '
};

function DiscountPreview({ originalPrice, price }) {
  const preview = getProductPricing({ originalPrice, price });
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap',
        marginBottom: 14,
        fontSize: 13
      }}
    >
      <span style={{ opacity: 0.78 }}>Final: {preview.formattedFinal}</span>
      {preview.hasDiscount && (
        <>
          <del style={{ opacity: 0.6 }}>Original: {preview.formattedOriginal}</del>
          <span className="price-discount-badge sm">{preview.discountPercent}% OFF</span>
        </>
      )}
    </div>
  );
}

export default function AdminPanel({
  apiBase,
  products,
  settings,
  categoryCovers = {},
  refreshData,
  onExit
}) {
  const [token, setToken] = useState(() => localStorage.getItem('bw_token') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const addFileInputRef = useRef(null);
  const coverFileInputRef = useRef(null);

  const defaultCat = 'Electric Appliances';

  const [addForm, setAddForm] = useState({
    name: '',
    description: '',
    originalPrice: '',
    price: '',
    category: defaultCat,
    subCategory: CATEGORY_TREE[defaultCat][0],
    roomColor: '#0b2a22',
    inStock: true
  });
  const [addImageFile, setAddImageFile] = useState(null);
  const [addStatus, setAddStatus] = useState('');
  const [seeding, setSeeding] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    originalPrice: '',
    price: '',
    category: defaultCat,
    subCategory: CATEGORY_TREE[defaultCat][0],
    roomColor: '#0b2a22',
    inStock: true
  });
  const [editImageFile, setEditImageFile] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editStatus, setEditStatus] = useState('');

  const [shopForm, setShopForm] = useState({ ...DEFAULT_SHOP_FORM, ...settings });
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  const [coverCat, setCoverCat] = useState(defaultCat);
  const [coverFile, setCoverFile] = useState(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverStatus, setCoverStatus] = useState('');

  useEffect(() => {
    setShopForm({ ...DEFAULT_SHOP_FORM, ...settings });
  }, [settings]);

  const forceRelogin = (msg) => {
    localStorage.removeItem('bw_token');
    setToken('');
    setLoginError(msg || 'Please log in again.');
  };

  const login = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch(apiBase + '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token) {
        localStorage.setItem('bw_token', data.token);
        setToken(data.token);
        setPassword('');
      } else {
        setLoginError(data.error || 'Incorrect password.');
      }
    } catch {
      setLoginError('Cannot reach backend at ' + apiBase + '. Start your backend server first.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSeedStarterProducts = async () => {
    const currentToken = localStorage.getItem('bw_token') || token;
    if (!currentToken) {
      forceRelogin('Please log in again.');
      return;
    }
    setSeeding(true);
    setAddStatus('');
    try {
      for (const item of STARTER_PRODUCTS) {
        const fd = new FormData();
        Object.entries(item).forEach(([k, v]) => fd.append(k, v));
        const res = await fetch(apiBase + '/api/products', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + currentToken },
          body: fd
        });
        if (res.status === 401 || res.status === 403) {
          forceRelogin('Session expired. Please log in again.');
          setSeeding(false);
          return;
        }
        if (!res.ok) {
          throw new Error('Server error ' + res.status);
        }
      }
      await refreshData();
      setAddStatus('Loaded starter products into catalog.');
    } catch {
      setAddStatus(
        'Cannot reach ' + apiBase + '. Start your backend server on port 5000 and try again.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleAddCategoryChange = (newCat) => {
    const subs = CATEGORY_TREE[newCat] || ['General'];
    setAddForm((prev) => ({
      ...prev,
      category: newCat,
      subCategory: subs[0]
    }));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setAddStatus('');
    const currentToken = localStorage.getItem('bw_token') || token;
    const fd = new FormData();
    Object.entries(addForm).forEach(([k, v]) => fd.append(k, v));
    if (addImageFile) {
      fd.append('image', addImageFile);
    }

    try {
      const res = await fetch(apiBase + '/api/products', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + currentToken },
        body: fd
      });

      if (res.status === 401 || res.status === 403) {
        forceRelogin('Session expired. Please log in again.');
        return;
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setAddStatus(err.error || 'Could not add product.');
        return;
      }

      const addedName = addForm.name;
      setAddForm({
        name: '',
        description: '',
        originalPrice: '',
        price: '',
        category: defaultCat,
        subCategory: CATEGORY_TREE[defaultCat][0],
        roomColor: '#0b2a22',
        inStock: true
      });
      setAddImageFile(null);
      if (addFileInputRef.current) addFileInputRef.current.value = '';
      await refreshData();
      setAddStatus('Added "' + addedName + '" to catalog.');
    } catch {
      setAddStatus('Cannot reach ' + apiBase + '. Start your backend server on port 5000.');
    }
  };

  const openInlineEdit = (p) => {
    setEditStatus('');
    if (editingId === p._id) {
      setEditingId(null);
      return;
    }
    const cat = CATEGORY_TREE[p.category] ? p.category : defaultCat;
    const subs = CATEGORY_TREE[cat];
    setEditingId(p._id);
    setEditForm({
      name: p.name || '',
      description: p.description || '',
      originalPrice: p.originalPrice ?? '',
      price: p.price ?? '',
      category: cat,
      subCategory: subs.includes(p.subCategory) ? p.subCategory : subs[0],
      roomColor: p.roomColor || '#0b2a22',
      inStock: p.inStock !== false
    });
    setEditImageFile(null);
  };

  const handleEditCategoryChange = (newCat) => {
    const subs = CATEGORY_TREE[newCat] || ['General'];
    setEditForm((prev) => ({
      ...prev,
      category: newCat,
      subCategory: subs[0]
    }));
  };

  const saveInlineEdit = async (e, productId) => {
    e.preventDefault();
    setSavingEdit(true);
    setEditStatus('');
    const currentToken = localStorage.getItem('bw_token') || token;
    const fd = new FormData();
    Object.entries(editForm).forEach(([k, v]) => fd.append(k, v));
    if (editImageFile) {
      fd.append('image', editImageFile);
    }

    try {
      const res = await fetch(apiBase + '/api/products/' + productId, {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + currentToken },
        body: fd
      });

      if (res.status === 401 || res.status === 403) {
        forceRelogin('Session expired. Please log in again.');
        return;
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setEditStatus(err.error || 'Could not update product.');
        return;
      }

      setEditingId(null);
      setEditImageFile(null);
      await refreshData();
    } catch {
      setEditStatus('Cannot reach ' + apiBase + '. Start your backend server on port 5000.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCoverUpload = async (e) => {
    e.preventDefault();
    setCoverStatus('');

    if (!coverFile) {
      setCoverStatus('Please select a category cover image file first.');
      return;
    }

    const currentToken = localStorage.getItem('bw_token') || token;
    if (!currentToken) {
      forceRelogin('No login session found. Please log in again.');
      return;
    }

    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append('category', coverCat);
      fd.append('image', coverFile);

      const res = await fetch(apiBase + '/api/category-cover', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + currentToken },
        body: fd
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401 || res.status === 403) {
        forceRelogin(data.error || 'Session expired. Please log in again.');
        return;
      }

      if (!res.ok) {
        setCoverStatus(data.error || 'Upload failed (HTTP ' + res.status + ').');
        return;
      }

      setCoverFile(null);
      if (coverFileInputRef.current) {
        coverFileInputRef.current.value = '';
      }
      await refreshData();
      setCoverStatus('Updated cover for "' + coverCat + '".');
    } catch {
      setCoverStatus('Cannot reach ' + apiBase + '. Start your backend server on port 5000.');
    } finally {
      setUploadingCover(false);
    }
  };

  const toggleStock = async (p) => {
    const currentToken = localStorage.getItem('bw_token') || token;
    try {
      const res = await fetch(apiBase + '/api/products/' + p._id, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + currentToken
        },
        body: JSON.stringify({ inStock: !p.inStock })
      });
      if (res.status === 401 || res.status === 403) {
        forceRelogin('Session expired. Please log in again.');
        return;
      }
      refreshData();
    } catch {
      setAddStatus('Cannot reach ' + apiBase + '. Start your backend server on port 5000.');
    }
  };

  const deleteProduct = async (id) => {
    const currentToken = localStorage.getItem('bw_token') || token;
    try {
      const res = await fetch(apiBase + '/api/products/' + id, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + currentToken }
      });
      if (res.status === 401 || res.status === 403) {
        forceRelogin('Session expired. Please log in again.');
        return;
      }
      if (editingId === id) setEditingId(null);
      refreshData();
    } catch {
      setAddStatus('Cannot reach ' + apiBase + '. Start your backend server on port 5000.');
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSettingsSavedMsg('');
    const currentToken = localStorage.getItem('bw_token') || token;
    try {
      const res = await fetch(apiBase + '/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + currentToken
        },
        body: JSON.stringify(shopForm)
      });
      if (res.status === 401 || res.status === 403) {
        forceRelogin('Session expired. Please log in again.');
        return;
      }
      if (res.ok) {
        await refreshData();
        setSettingsSavedMsg('Saved all hero, story, visit, and shop details.');
      } else {
        setSettingsSavedMsg('Could not save settings.');
      }
    } catch {
      setSettingsSavedMsg(
        'Cannot reach ' + apiBase + '. Start your backend server on port 5000.'
      );
    }
  };

  if (!token) {
    return (
      <div
        className="admin-wrap"
        style={{ minHeight: '100vh', display: 'grid', placeContent: 'center' }}
      >
        <form className="admin-card" onSubmit={login} style={{ width: 360 }}>
          <h3 style={{ fontSize: 28, marginBottom: 16 }}>Bartanwala CMS</h3>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              marginBottom: 14,
              cursor: 'pointer',
              opacity: 0.85
            }}
          >
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              style={{ width: 'auto', margin: 0 }}
            />
            Show password
          </label>

          {loginError && (
            <p
              style={{
                color: '#ffb4a2',
                fontSize: 13,
                lineHeight: 1.45,
                marginBottom: 14
              }}
            >
              {loginError}
            </p>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" type="submit" disabled={loggingIn}>
              {loggingIn ? 'Logging in...' : 'Login'}
            </button>
            <button className="btn" type="button" onClick={onExit}>
              Back to Shop
            </button>
          </div>
        </form>
      </div>
    );
  }

  const addSubCategories = CATEGORY_TREE[addForm.category] || ['General'];

  return (
    <div className="admin-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 42 }}>Store Manager</h2>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn" onClick={onExit}>
            View Live Store
          </button>
          <button
            className="btn"
            onClick={() => {
              localStorage.removeItem('bw_token');
              setToken('');
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: 28 }}>
        <h3 style={{ fontSize: 28, marginBottom: 16 }}>Manage Catalog ({products.length})</h3>

        {products.length === 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap'
            }}
          >
            <p style={{ opacity: 0.78 }}>No products in catalog yet.</p>
            <button
              className="btn"
              type="button"
              disabled={seeding}
              onClick={handleSeedStarterProducts}
            >
              {seeding ? 'Loading Starter Products...' : 'Load Starter Products'}
            </button>
          </div>
        )}

        {addStatus && products.length === 0 && (
          <p
            style={{
              color: addStatus.startsWith('Loaded') ? '#a7f3d0' : '#ffb4a2',
              fontSize: 13,
              marginTop: 12
            }}
          >
            {addStatus}
          </p>
        )}

        {products.map((p) => {
          const isEditingThis = editingId === p._id;
          const rowSubCategories = CATEGORY_TREE[editForm.category] || ['General'];
          const pricing = getProductPricing(p);

          return (
            <div
              key={p._id}
              style={{
                borderBottom: '1px solid #8885',
                padding: '20px 0'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  {p.imageUrl ? (
                    <img
                      src={apiBase + p.imageUrl}
                      alt={p.name}
                      style={{
                        width: 60,
                        height: 60,
                        objectFit: 'cover',
                        borderRadius: 6,
                        border: '1px solid #cbac6e66'
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 6,
                        border: '1px dashed #cbac6e55',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 11,
                        opacity: 0.65,
                        textAlign: 'center'
                      }}
                    >
                      No Photo
                    </div>
                  )}
                  <div>
                    <strong style={{ fontSize: 17 }}>{p.name}</strong> —{' '}
                    <span style={{ color: 'var(--ch-gleam)', fontWeight: 600 }}>
                      {pricing.formattedFinal}
                    </span>
                    {pricing.hasDiscount && (
                      <>
                        {' '}
                        <del style={{ fontSize: 13, opacity: 0.65 }}>
                          {pricing.formattedOriginal}
                        </del>{' '}
                        <span className="price-discount-badge sm">
                          {pricing.discountPercent}% OFF
                        </span>
                      </>
                    )}
                    <small style={{ display: 'block', opacity: 0.75, marginTop: 2 }}>
                      {p.category} {p.subCategory ? '› ' + p.subCategory : ''} •{' '}
                      {p.inStock ? 'In Stock' : 'Out of Stock'}
                    </small>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button className="btn" type="button" onClick={() => openInlineEdit(p)}>
                    {isEditingThis ? 'Close Editor' : 'Edit / Photo'}
                  </button>
                  <button className="btn" type="button" onClick={() => toggleStock(p)}>
                    {p.inStock ? 'Mark Sold Out' : 'Mark In Stock'}
                  </button>
                  <button className="btn" type="button" onClick={() => deleteProduct(p._id)}>
                    Delete
                  </button>
                </div>
              </div>

              {isEditingThis && (
                <form
                  onSubmit={(e) => saveInlineEdit(e, p._id)}
                  style={{
                    marginTop: 18,
                    padding: 20,
                    background: '#0b2a22',
                    border: '1px solid #cbac6e',
                    borderRadius: 8
                  }}
                >
                  <h4 style={{ fontSize: 20, marginBottom: 14, color: 'var(--ch)' }}>
                    Editing: {p.name}
                  </h4>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: 14
                    }}
                  >
                    <div>
                      <label>Product Name</label>
                      <input
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <label>Original Price (Cut Price, Rs.)</label>
                      <input
                        type="number"
                        placeholder="Optional MRP"
                        value={editForm.originalPrice}
                        onChange={(e) =>
                          setEditForm({ ...editForm, originalPrice: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label>Final Price (Selling Price, Rs.)</label>
                      <input
                        type="number"
                        value={editForm.price}
                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <label>Main Category</label>
                      <select
                        value={editForm.category}
                        onChange={(e) => handleEditCategoryChange(e.target.value)}
                      >
                        {Object.keys(CATEGORY_TREE).map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label>Sub-Category</label>
                      <select
                        value={editForm.subCategory}
                        onChange={(e) =>
                          setEditForm({ ...editForm, subCategory: e.target.value })
                        }
                      >
                        {rowSubCategories.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label>Stage Mood Color</label>
                      <input
                        type="color"
                        value={editForm.roomColor}
                        onChange={(e) =>
                          setEditForm({ ...editForm, roomColor: e.target.value })
                        }
                        style={{ height: 42 }}
                      />
                    </div>

                    <div>
                      <label>Upload / Replace Product Photo</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setEditImageFile(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>

                  <DiscountPreview
                    originalPrice={editForm.originalPrice}
                    price={editForm.price}
                  />

                  <label>Description</label>
                  <textarea
                    rows={2}
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    required
                  />

                  {editStatus && (
                    <p style={{ color: '#ffb4a2', fontSize: 13, marginBottom: 12 }}>
                      {editStatus}
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn" type="submit" disabled={savingEdit}>
                      {savingEdit ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      className="btn"
                      type="button"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>

      <div className="admin-grid">
        <form className="admin-card" onSubmit={handleAddProduct}>
          <h3 style={{ fontSize: 26, marginBottom: 16 }}>Add New Product</h3>

          <label>Product Name</label>
          <input
            value={addForm.name}
            onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
            required
          />

          <label>Description</label>
          <textarea
            rows={2}
            value={addForm.description}
            onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
            required
          />

          <label>Original Price (Cut Price, Rs.)</label>
          <input
            type="number"
            placeholder="e.g. 5999 (optional)"
            value={addForm.originalPrice}
            onChange={(e) => setAddForm({ ...addForm, originalPrice: e.target.value })}
          />

          <label>Final Price (Selling Price, Rs.)</label>
          <input
            type="number"
            placeholder="e.g. 4999"
            value={addForm.price}
            onChange={(e) => setAddForm({ ...addForm, price: e.target.value })}
            required
          />

          <DiscountPreview
            originalPrice={addForm.originalPrice}
            price={addForm.price}
          />

          <label>Main Category</label>
          <select
            value={addForm.category}
            onChange={(e) => handleAddCategoryChange(e.target.value)}
          >
            {Object.keys(CATEGORY_TREE).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <label>Sub-Category</label>
          <select
            value={addForm.subCategory}
            onChange={(e) => setAddForm({ ...addForm, subCategory: e.target.value })}
          >
            {addSubCategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          <label>Stage Background Mood Color</label>
          <input
            type="color"
            value={addForm.roomColor}
            onChange={(e) => setAddForm({ ...addForm, roomColor: e.target.value })}
            style={{ height: 42 }}
          />

          <label>Product Photo</label>
          <input
            ref={addFileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => setAddImageFile(e.target.files?.[0] || null)}
          />

          {addStatus && products.length > 0 && (
            <p
              style={{
                color: addStatus.startsWith('Added') ? '#a7f3d0' : '#ffb4a2',
                fontSize: 13,
                marginBottom: 12
              }}
            >
              {addStatus}
            </p>
          )}

          <button className="btn" type="submit">
            Add Product
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <form className="admin-card" onSubmit={handleCoverUpload}>
            <h3 style={{ fontSize: 26, marginBottom: 16 }}>3D Category Panel Covers</h3>

            <label>Select Category Panel</label>
            <select
              value={coverCat}
              onChange={(e) => {
                setCoverCat(e.target.value);
                setCoverStatus('');
              }}
            >
              {Object.keys(CATEGORY_TREE).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {categoryCovers[coverCat] && (
              <div style={{ marginBottom: 14 }}>
                <img
                  src={apiBase + categoryCovers[coverCat]}
                  alt={coverCat}
                  style={{
                    width: 96,
                    height: 96,
                    objectFit: 'cover',
                    borderRadius: 6,
                    border: '1px solid #cbac6e'
                  }}
                />
              </div>
            )}

            <label>Upload Cover Image for {coverCat}</label>
            <input
              ref={coverFileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                setCoverFile(e.target.files?.[0] || null);
                setCoverStatus('');
              }}
            />

            {coverStatus && (
              <p
                style={{
                  color: coverStatus.startsWith('Updated cover') ? '#a7f3d0' : '#ffb4a2',
                  fontSize: 13,
                  marginBottom: 12
                }}
              >
                {coverStatus}
              </p>
            )}

            <button className="btn" type="submit" disabled={uploadingCover}>
              {uploadingCover ? 'Uploading...' : 'Update Panel Cover'}
            </button>
          </form>

          <form className="admin-card" onSubmit={saveSettings}>
            <h3 style={{ fontSize: 26, marginBottom: 16 }}>Hero, Story, Visit &amp; Shop Details</h3>

            <label>Hero Headline — Line 1</label>
            <input
              value={shopForm.heroTitleLine1 || ''}
              onChange={(e) => setShopForm({ ...shopForm, heroTitleLine1: e.target.value })}
            />

            <label>Hero Headline — Line 2 (Gold Italic)</label>
            <input
              value={shopForm.heroTitleLine2 || ''}
              onChange={(e) => setShopForm({ ...shopForm, heroTitleLine2: e.target.value })}
            />

            <label>Hero Tagline</label>
            <input
              value={shopForm.tagline || ''}
              onChange={(e) => setShopForm({ ...shopForm, tagline: e.target.value })}
            />

            <label>Visit Section Heading — Line 1</label>
            <input
              value={shopForm.visitTitleLine1 || ''}
              onChange={(e) => setShopForm({ ...shopForm, visitTitleLine1: e.target.value })}
            />

            <label>Visit Section Heading — Line 2 (Italic)</label>
            <input
              value={shopForm.visitTitleLine2 || ''}
              onChange={(e) => setShopForm({ ...shopForm, visitTitleLine2: e.target.value })}
            />

            <label>WhatsApp Button Text</label>
            <input
              value={shopForm.whatsappCtaText || ''}
              onChange={(e) => setShopForm({ ...shopForm, whatsappCtaText: e.target.value })}
            />

            <label>Story Section Quote Heading</label>
            <input
              value={shopForm.storyHeading || ''}
              onChange={(e) => setShopForm({ ...shopForm, storyHeading: e.target.value })}
            />

            <label>Story Section Description</label>
            <textarea
              rows={3}
              value={shopForm.storyBody || ''}
              onChange={(e) => setShopForm({ ...shopForm, storyBody: e.target.value })}
            />

            <label>Shop Address</label>
            <input
              value={shopForm.address || ''}
              onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })}
            />

            <label>Opening Hours</label>
            <input
              value={shopForm.hours || ''}
              onChange={(e) => setShopForm({ ...shopForm, hours: e.target.value })}
            />

            <label>Display Phone Number</label>
            <input
              value={shopForm.phoneDisplay || ''}
              onChange={(e) => setShopForm({ ...shopForm, phoneDisplay: e.target.value })}
            />

            <label>WhatsApp Number (Country code + digits only, e.g. 919876543210)</label>
            <input
              value={shopForm.whatsappNumber || ''}
              onChange={(e) => setShopForm({ ...shopForm, whatsappNumber: e.target.value })}
            />

            <label>Scrolling Marquee Text</label>
            <input
              value={shopForm.marqueeText || ''}
              onChange={(e) => setShopForm({ ...shopForm, marqueeText: e.target.value })}
            />

            {settingsSavedMsg && (
              <p
                style={{
                  color: settingsSavedMsg.startsWith('Saved') ? '#a7f3d0' : '#ffb4a2',
                  fontSize: 13,
                  marginBottom: 12
                }}
              >
                {settingsSavedMsg}
              </p>
            )}

            <button className="btn" type="submit">
              Update Shop Info
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}