'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, PackagePlus, FolderPlus, AlertCircle, Check,
  Pencil, Trash2, Search
} from 'lucide-react';

const UNIT_PRESETS = ['', 'box', 'packet', 'jar', 'can', 'kg', 'pcs'];
const EMOJI_PRESETS = ['📦', '🥖', '🧀', '🥫', '🫒', '🍟', '🌶️', '🧈', '🍔', '🥤', '🍕', '🧂'];

export default function AddCatalogModal({
  isOpen,
  onClose,
  items = [],
  categories = [],
  onProductAdded,
  onProductUpdated,
  onProductDeleted,
  onCategoryAdded,
  onCategoryUpdated,
  onCategoryDeleted,
}) {
  const [mode, setMode] = useState('product'); // 'product' | 'category'
  const [isDesktop, setIsDesktop] = useState(false);

  // Product form state
  const [editingProductId, setEditingProductId] = useState(null);
  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productUnit, setProductUnit] = useState('packet');
  const [productPrice, setProductPrice] = useState('');
  const [productImage, setProductImage] = useState('');
  const [productFilter, setProductFilter] = useState('');
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState(null);

  // Category form state
  const [editingCategoryName, setEditingCategoryName] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryEmoji, setCategoryEmoji] = useState('📦');
  const [confirmDeleteCategoryName, setConfirmDeleteCategoryName] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1025);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (categories.length > 0 && !productCategory) {
      setProductCategory(categories[0].name);
    }
  }, [categories, productCategory]);

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg('');
      setConfirmDeleteProductId(null);
      setConfirmDeleteCategoryName(null);
    }
  }, [isOpen]);

  const resetProductForm = () => {
    setEditingProductId(null);
    setProductName('');
    setProductCategory(categories[0]?.name || '');
    setProductUnit('packet');
    setProductPrice('');
    setProductImage('');
    setErrorMsg('');
  };

  const resetCategoryForm = () => {
    setEditingCategoryName(null);
    setCategoryName('');
    setCategoryEmoji('📦');
    setErrorMsg('');
  };

  const startEditProduct = (item) => {
    setMode('product');
    setEditingProductId(item.id);
    setProductName(item.name || '');
    setProductCategory(item.category || categories[0]?.name || '');
    setProductUnit(item.unit || '');
    setProductPrice(item.price !== null && item.price !== undefined ? String(item.price) : '');
    setProductImage(item.image || '');
    setErrorMsg('');
    setConfirmDeleteProductId(null);
  };

  const startEditCategory = (cat) => {
    setMode('category');
    setEditingCategoryName(cat.name);
    setCategoryName(cat.name);
    setCategoryEmoji(cat.emoji || '📦');
    setErrorMsg('');
    setConfirmDeleteCategoryName(null);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productName.trim()) {
      setErrorMsg('Please enter a product name.');
      return;
    }
    if (!productCategory) {
      setErrorMsg('Please select or create a category.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    const isEditing = Boolean(editingProductId);
    try {
      const res = await fetch('/api/items', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEditing ? { id: editingProductId } : {}),
          name: productName.trim(),
          category: productCategory,
          unit: productUnit.trim() || null,
          price: productPrice !== '' ? Number(productPrice) : null,
          image: productImage.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (isEditing) {
          onProductUpdated?.(data.item);
        } else {
          onProductAdded?.(data.item);
        }
        resetProductForm();
        if (!isEditing) onClose();
      } else {
        setErrorMsg(data.error || `Failed to ${isEditing ? 'update' : 'add'} product.`);
      }
    } catch {
      setErrorMsg(`Network error while ${isEditing ? 'updating' : 'adding'} product.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (itemId) => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/items?id=${encodeURIComponent(itemId)}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        onProductDeleted?.(itemId);
        if (editingProductId === itemId) resetProductForm();
        setConfirmDeleteProductId(null);
      } else {
        setErrorMsg(data.error || 'Failed to delete product.');
      }
    } catch {
      setErrorMsg('Network error while deleting product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const cleanName = categoryName.trim();
    if (!cleanName) {
      setErrorMsg('Please enter a category name.');
      return;
    }

    const isEditing = Boolean(editingCategoryName);
    const duplicate = categories.some(
      (c) =>
        c.name.toLowerCase() === cleanName.toLowerCase() &&
        (!isEditing || c.name.toLowerCase() !== editingCategoryName.toLowerCase())
    );
    if (duplicate) {
      setErrorMsg('This category already exists.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEditing ? { oldName: editingCategoryName } : {}),
          name: cleanName,
          emoji: categoryEmoji || '📦',
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (isEditing) {
          onCategoryUpdated?.(editingCategoryName, data.category);
          resetCategoryForm();
        } else {
          onCategoryAdded?.(data.category);
          setProductCategory(data.category.name);
          resetCategoryForm();
          setMode('product');
        }
      } else {
        setErrorMsg(data.error || `Failed to ${isEditing ? 'update' : 'add'} category.`);
      }
    } catch {
      setErrorMsg(`Network error while ${isEditing ? 'updating' : 'adding'} category.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (catName) => {
    const count = items.filter((i) => i.category === catName).length;
    if (count > 0) {
      setErrorMsg(`Cannot delete "${catName}" because ${count} ${count === 1 ? 'product uses' : 'products use'} it. Edit or delete those products first.`);
      setConfirmDeleteCategoryName(null);
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/categories?name=${encodeURIComponent(catName)}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        onCategoryDeleted?.(catName);
        if (editingCategoryName === catName) resetCategoryForm();
        setConfirmDeleteCategoryName(null);
      } else {
        setErrorMsg(data.error || 'Failed to delete category.');
      }
    } catch {
      setErrorMsg('Network error while deleting category.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredExistingProducts = items.filter((i) =>
    i.name.toLowerCase().includes(productFilter.toLowerCase()) ||
    i.category.toLowerCase().includes(productFilter.toLowerCase())
  );

  const drawerVariants = isDesktop
    ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={styles.overlay}
          />
          <motion.div
            {...drawerVariants}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={isDesktop ? styles.drawerDesktop : styles.drawerMobile}
          >
            {!isDesktop && (
              <div style={styles.handleBar} onClick={onClose}>
                <div style={styles.handleLine} />
              </div>
            )}

            {/* Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.title}>Manage Catalog</h2>
                <p style={styles.subtitle}>Add, edit, or delete products & categories</p>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                style={styles.closeButton}
                onClick={onClose}
                aria-label="Close"
              >
                <X size={20} strokeWidth={2.5} />
              </motion.button>
            </div>

            {/* Mode Switcher */}
            <div style={styles.tabsWrap}>
              <button
                type="button"
                onClick={() => { setMode('product'); setErrorMsg(''); }}
                style={{
                  ...styles.tabBtn,
                  backgroundColor: mode === 'product' ? 'var(--accent)' : 'transparent',
                  color: mode === 'product' ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                <PackagePlus size={16} />
                <span>Products ({items.length})</span>
              </button>
              <button
                type="button"
                onClick={() => { setMode('category'); setErrorMsg(''); }}
                style={{
                  ...styles.tabBtn,
                  backgroundColor: mode === 'category' ? 'var(--accent)' : 'transparent',
                  color: mode === 'category' ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                <FolderPlus size={16} />
                <span>Categories ({categories.length})</span>
              </button>
            </div>

            {/* Scroll Content */}
            <div style={styles.scrollContent} className="no-scrollbar">
              {errorMsg && (
                <div style={styles.errorBanner}>
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {mode === 'product' ? (
                <>
                  {editingProductId && (
                    <div style={styles.editingBanner}>
                      <span>Editing product</span>
                      <button type="button" onClick={resetProductForm} style={styles.cancelEditBtn}>
                        Cancel Edit
                      </button>
                    </div>
                  )}

                  <form id="add-product-form" onSubmit={handleSaveProduct} style={styles.form}>
                    <div style={styles.inputGroup}>
                      <label htmlFor="new-product-name" style={styles.label}>
                        Product Name <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="new-product-name"
                        type="text"
                        placeholder="e.g. Paneer Tikka Patty"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        style={styles.input}
                      />
                    </div>

                    <div style={styles.inputGroup}>
                      <div style={styles.labelRow}>
                        <label htmlFor="new-product-category" style={styles.label}>
                          Category <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => { setMode('category'); setErrorMsg(''); }}
                          style={styles.inlineLink}
                        >
                          + New Category
                        </button>
                      </div>
                      <select
                        id="new-product-category"
                        value={productCategory}
                        onChange={(e) => setProductCategory(e.target.value)}
                        style={styles.input}
                      >
                        {categories.map((cat) => (
                          <option key={cat.name} value={cat.name}>
                            {cat.emoji} {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={styles.inputGroup}>
                      <label htmlFor="new-product-unit" style={styles.label}>
                        Unit (Optional)
                      </label>
                      <div style={styles.chipsRow}>
                        {UNIT_PRESETS.map((u) => (
                          <button
                            key={u || 'none'}
                            type="button"
                            onClick={() => setProductUnit(u)}
                            style={{
                              ...styles.chipBtn,
                              backgroundColor: productUnit === u ? 'var(--accent-light)' : 'var(--surface-secondary)',
                              color: productUnit === u ? 'var(--accent)' : 'var(--text-secondary)',
                              borderColor: productUnit === u ? 'var(--accent)' : 'var(--border)',
                            }}
                          >
                            {u || 'None'}
                          </button>
                        ))}
                      </div>
                      <input
                        id="new-product-unit"
                        type="text"
                        placeholder="Or type custom unit (e.g. bottle)"
                        value={productUnit}
                        onChange={(e) => setProductUnit(e.target.value)}
                        style={styles.input}
                      />
                    </div>

                    <div style={styles.inputGroup}>
                      <label htmlFor="new-product-price" style={styles.label}>
                        Price in ₹ (Optional)
                      </label>
                      <input
                        id="new-product-price"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 250"
                        value={productPrice}
                        onChange={(e) => setProductPrice(e.target.value)}
                        style={styles.input}
                      />
                    </div>

                    <div style={styles.inputGroup}>
                      <label htmlFor="new-product-image" style={styles.label}>
                        Image URL (Optional)
                      </label>
                      <input
                        id="new-product-image"
                        type="url"
                        placeholder="https://example.com/product.jpg"
                        value={productImage}
                        onChange={(e) => setProductImage(e.target.value)}
                        style={styles.input}
                      />
                    </div>
                  </form>

                  {/* Existing Products List for Edit / Delete */}
                  <div style={styles.manageSection}>
                    <div style={styles.manageHeader}>
                      <span style={styles.existingLabel}>Existing Products</span>
                      <div style={styles.filterWrap}>
                        <Search size={13} color="var(--text-muted)" />
                        <input
                          type="text"
                          placeholder="Filter..."
                          value={productFilter}
                          onChange={(e) => setProductFilter(e.target.value)}
                          style={styles.filterInput}
                        />
                      </div>
                    </div>

                    <div style={styles.manageList}>
                      {filteredExistingProducts.map((item) => (
                        <div key={item.id} style={styles.manageRow}>
                          <img src={item.image} alt={item.name} style={styles.manageThumb} loading="lazy" />
                          <div style={styles.manageInfo}>
                            <span style={styles.manageName}>{item.name}</span>
                            <span style={styles.manageMeta}>
                              {item.category}
                              {item.unit ? ` · ${item.unit}` : ''}
                              {item.price ? ` · ₹${Number(item.price).toFixed(0)}` : ''}
                            </span>
                          </div>
                          {confirmDeleteProductId === item.id ? (
                            <div style={styles.confirmBtns}>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(item.id)}
                                disabled={submitting}
                                style={styles.confirmYesBtn}
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProductId(null)}
                                style={styles.confirmNoBtn}
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div style={styles.rowActions}>
                              <button
                                type="button"
                                onClick={() => startEditProduct(item)}
                                style={styles.rowEditBtn}
                                aria-label={`Edit ${item.name}`}
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProductId(item.id)}
                                style={styles.rowDeleteBtn}
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {editingCategoryName && (
                    <div style={styles.editingBanner}>
                      <span>Editing category: <strong>{editingCategoryName}</strong></span>
                      <button type="button" onClick={resetCategoryForm} style={styles.cancelEditBtn}>
                        Cancel Edit
                      </button>
                    </div>
                  )}

                  <form id="add-category-form" onSubmit={handleSaveCategory} style={styles.form}>
                    <div style={styles.inputGroup}>
                      <label htmlFor="new-category-name" style={styles.label}>
                        Category Name <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="new-category-name"
                        type="text"
                        placeholder="e.g. Beverages"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        style={styles.input}
                      />
                    </div>

                    <div style={styles.inputGroup}>
                      <label htmlFor="new-category-emoji" style={styles.label}>
                        Icon / Emoji
                      </label>
                      <div style={styles.chipsRow}>
                        {EMOJI_PRESETS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setCategoryEmoji(em)}
                            style={{
                              ...styles.emojiBtn,
                              backgroundColor: categoryEmoji === em ? 'var(--accent-light)' : 'var(--surface-secondary)',
                              borderColor: categoryEmoji === em ? 'var(--accent)' : 'var(--border)',
                            }}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                      <input
                        id="new-category-emoji"
                        type="text"
                        value={categoryEmoji}
                        onChange={(e) => setCategoryEmoji(e.target.value)}
                        style={styles.input}
                      />
                    </div>
                  </form>

                  {/* Existing Categories List for Edit / Delete */}
                  <div style={styles.manageSection}>
                    <span style={styles.existingLabel}>Existing Categories ({categories.length})</span>
                    <div style={styles.manageList}>
                      {categories.map((cat) => {
                        const count = items.filter((i) => i.category === cat.name).length;
                        return (
                          <div key={cat.name} style={styles.manageRow}>
                            <span style={styles.catEmojiBox}>{cat.emoji}</span>
                            <div style={styles.manageInfo}>
                              <span style={styles.manageName}>{cat.name}</span>
                              <span style={styles.manageMeta}>{count} {count === 1 ? 'product' : 'products'}</span>
                            </div>
                            {confirmDeleteCategoryName === cat.name ? (
                              <div style={styles.confirmBtns}>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(cat.name)}
                                  disabled={submitting}
                                  style={styles.confirmYesBtn}
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCategoryName(null)}
                                  style={styles.confirmNoBtn}
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <div style={styles.rowActions}>
                                <button
                                  type="button"
                                  onClick={() => startEditCategory(cat)}
                                  style={styles.rowEditBtn}
                                  aria-label={`Edit ${cat.name}`}
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCategoryName(cat.name)}
                                  style={styles.rowDeleteBtn}
                                  aria-label={`Delete ${cat.name}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div style={styles.footer}>
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                form={mode === 'product' ? 'add-product-form' : 'add-category-form'}
                disabled={submitting}
                style={styles.submitBtn}
              >
                <Check size={18} strokeWidth={2.5} />
                <span>
                  {submitting
                    ? 'Saving...'
                    : mode === 'product'
                      ? (editingProductId ? 'Save Product Changes' : 'Add Product')
                      : (editingCategoryName ? 'Save Category Changes' : 'Add Category')}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(26, 22, 19, 0.4)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    zIndex: 2000,
  },
  drawerDesktop: {
    position: 'fixed',
    top: 0, right: 0,
    width: '460px', maxWidth: '100vw', height: '100vh',
    backgroundColor: 'var(--surface)',
    borderLeft: '1px solid var(--border)',
    boxShadow: '-12px 0 48px rgba(0, 0, 0, 0.1)',
    display: 'flex', flexDirection: 'column',
    zIndex: 2001,
  },
  drawerMobile: {
    position: 'fixed',
    bottom: 0, left: 0, right: 0,
    backgroundColor: 'var(--surface)',
    borderTopLeftRadius: 'var(--radius-xl)',
    borderTopRightRadius: 'var(--radius-xl)',
    paddingBottom: 'calc(10px + env(safe-area-inset-bottom))',
    boxShadow: '0 -8px 40px rgba(0, 0, 0, 0.12)',
    maxHeight: '90vh',
    display: 'flex', flexDirection: 'column',
    zIndex: 2001,
  },
  handleBar: {
    width: '100%', height: '28px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  handleLine: {
    width: '40px', height: '4px', borderRadius: '2px', backgroundColor: 'var(--border)',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '18px 24px', borderBottom: '1px solid var(--border)',
  },
  title: {
    fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)',
    fontFamily: 'var(--font-heading)', margin: 0,
  },
  subtitle: {
    fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginTop: '2px',
  },
  closeButton: {
    width: '36px', height: '36px', borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--surface-secondary)', color: 'var(--text-secondary)',
    border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  tabsWrap: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px',
    padding: '12px 24px', borderBottom: '1px solid var(--border)',
    backgroundColor: 'var(--surface-secondary)',
  },
  tabBtn: {
    height: '40px', borderRadius: 'var(--radius-full)', border: 'none',
    fontSize: '13px', fontWeight: '700', fontFamily: 'var(--font-heading)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
    cursor: 'pointer', transition: 'all 0.15s ease',
  },
  scrollContent: {
    flex: 1, overflowY: 'auto', padding: '20px 24px',
  },
  errorBanner: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '10px 14px', marginBottom: '16px',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--danger-light)', color: 'var(--danger)',
    fontSize: '13px', fontWeight: '600',
  },
  editingBanner: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '10px 14px', marginBottom: '14px',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--accent-light)', color: 'var(--accent)',
    fontSize: '13px', fontWeight: '700',
  },
  cancelEditBtn: {
    background: 'var(--surface)', color: 'var(--text-primary)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-full)',
    padding: '4px 10px', fontSize: '11px', fontWeight: '700', cursor: 'pointer',
  },
  form: {
    display: 'flex', flexDirection: 'column', gap: '14px',
  },
  inputGroup: {
    display: 'flex', flexDirection: 'column', gap: '6px',
  },
  labelRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  label: {
    fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)',
    fontFamily: 'var(--font-heading)',
  },
  inlineLink: {
    background: 'none', border: 'none', padding: 0,
    fontSize: '12px', fontWeight: '700', color: 'var(--accent)', cursor: 'pointer',
  },
  input: {
    padding: '11px 14px', borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--border)', backgroundColor: 'var(--surface)',
    fontSize: '14px', color: 'var(--text-primary)', fontFamily: 'inherit',
  },
  chipsRow: {
    display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '4px',
  },
  chipBtn: {
    padding: '6px 12px', borderRadius: 'var(--radius-full)',
    border: '1.5px solid var(--border)', fontSize: '12px', fontWeight: '700',
    cursor: 'pointer',
  },
  emojiBtn: {
    width: '36px', height: '36px', borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--border)', fontSize: '18px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  manageSection: {
    marginTop: '22px', paddingTop: '18px', borderTop: '1px solid var(--border)',
  },
  manageHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    gap: '10px', marginBottom: '12px',
  },
  existingLabel: {
    display: 'block', fontSize: '13px', fontWeight: '800',
    color: 'var(--text-primary)', fontFamily: 'var(--font-heading)',
  },
  filterWrap: {
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '5px 10px', borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--surface-secondary)', border: '1px solid var(--border)',
    width: '150px',
  },
  filterInput: {
    border: 'none', background: 'transparent', outline: 'none',
    fontSize: '12px', color: 'var(--text-primary)', width: '100%',
  },
  manageList: {
    display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px',
  },
  manageRow: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '10px 12px', borderRadius: 'var(--radius-md)',
    backgroundColor: 'var(--surface-secondary)', border: '1px solid var(--border)',
  },
  manageThumb: {
    width: '38px', height: '38px', borderRadius: 'var(--radius-sm)',
    objectFit: 'cover', flexShrink: 0,
  },
  catEmojiBox: {
    width: '36px', height: '36px', borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--surface)', border: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '18px', flexShrink: 0,
  },
  manageInfo: {
    flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
  },
  manageName: {
    fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  manageMeta: {
    fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '500',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  rowActions: {
    display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0,
  },
  rowEditBtn: {
    width: '32px', height: '32px', borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--accent-light)', color: 'var(--accent)',
    border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  rowDeleteBtn: {
    width: '32px', height: '32px', borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--danger-light)', color: 'var(--danger)',
    border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  confirmBtns: {
    display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0,
  },
  confirmYesBtn: {
    padding: '5px 9px', borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--danger)', color: '#fff',
    border: 'none', fontSize: '11px', fontWeight: '700', cursor: 'pointer',
  },
  confirmNoBtn: {
    padding: '5px 9px', borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--surface)', color: 'var(--text-secondary)',
    border: '1px solid var(--border)', fontSize: '11px', fontWeight: '700', cursor: 'pointer',
  },
  footer: {
    padding: '16px 24px', borderTop: '1px solid var(--border)', backgroundColor: 'var(--surface)',
  },
  submitBtn: {
    width: '100%', height: '48px', borderRadius: 'var(--radius-full)',
    background: 'var(--accent-gradient)', color: '#ffffff',
    fontSize: '15px', fontWeight: '800', fontFamily: 'var(--font-heading)',
    border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    boxShadow: '0 4px 16px rgba(230, 126, 34, 0.25)',
  },
};
