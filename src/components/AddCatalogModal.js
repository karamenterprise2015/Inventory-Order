'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, PackagePlus, FolderPlus, AlertCircle, Check } from 'lucide-react';

const UNIT_PRESETS = ['', 'box', 'packet', 'jar', 'can', 'kg', 'pcs'];
const EMOJI_PRESETS = ['📦', '🥖', '🧀', '🥫', '🫒', '🍟', '🌶️', '🧈', '🍔', '🥤', '🍕', '🧂'];

export default function AddCatalogModal({
  isOpen,
  onClose,
  categories,
  onProductAdded,
  onCategoryAdded,
}) {
  const [mode, setMode] = useState('product'); // 'product' | 'category'
  const [isDesktop, setIsDesktop] = useState(false);

  // Product form state
  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productUnit, setProductUnit] = useState('packet');
  const [productPrice, setProductPrice] = useState('');
  const [productImage, setProductImage] = useState('');

  // Category form state
  const [categoryName, setCategoryName] = useState('');
  const [categoryEmoji, setCategoryEmoji] = useState('📦');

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
    }
  }, [isOpen]);

  const handleAddProduct = async (e) => {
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
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: productName.trim(),
          category: productCategory,
          unit: productUnit.trim() || null,
          price: productPrice !== '' ? Number(productPrice) : null,
          image: productImage.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setProductName('');
        setProductPrice('');
        setProductImage('');
        onProductAdded(data.item);
        onClose();
      } else {
        setErrorMsg(data.error || 'Failed to add product.');
      }
    } catch {
      setErrorMsg('Network error while adding product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      setErrorMsg('Please enter a category name.');
      return;
    }
    const alreadyExists = categories.some(
      (c) => c.name.toLowerCase() === categoryName.trim().toLowerCase()
    );
    if (alreadyExists) {
      setErrorMsg('This category already exists.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: categoryName.trim(),
          emoji: categoryEmoji || '📦',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCategoryName('');
        setProductCategory(data.category.name);
        onCategoryAdded(data.category);
        setMode('product');
      } else {
        setErrorMsg(data.error || 'Failed to add category.');
      }
    } catch {
      setErrorMsg('Network error while adding category.');
    } finally {
      setSubmitting(false);
    }
  };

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
                <p style={styles.subtitle}>Add new products & categories to Supabase</p>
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
                <span>Add Product</span>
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
                <span>Add Category</span>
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
                <form id="add-product-form" onSubmit={handleAddProduct} style={styles.form}>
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
              ) : (
                <form id="add-category-form" onSubmit={handleAddCategory} style={styles.form}>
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

                  <div style={styles.existingSection}>
                    <span style={styles.existingLabel}>Existing Categories ({categories.length})</span>
                    <div style={styles.existingList}>
                      {categories.map((cat) => (
                        <span key={cat.name} style={styles.existingChip}>
                          {cat.emoji} {cat.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </form>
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
                      ? 'Add Product'
                      : 'Add Category'}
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
    width: '440px', maxWidth: '100vw', height: '100vh',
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
  form: {
    display: 'flex', flexDirection: 'column', gap: '16px',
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
  existingSection: {
    marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--border)',
  },
  existingLabel: {
    display: 'block', fontSize: '12px', fontWeight: '700',
    color: 'var(--text-secondary)', marginBottom: '10px',
  },
  existingList: {
    display: 'flex', flexWrap: 'wrap', gap: '6px',
  },
  existingChip: {
    padding: '5px 10px', borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--surface-secondary)', border: '1px solid var(--border)',
    fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)',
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
