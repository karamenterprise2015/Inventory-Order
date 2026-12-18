// Vercel-compatible database with Supabase integration
// For production, ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set

import { supabase } from './supabase.js';

const INITIAL_ITEMS = [
  // Bakery
  { id: '1', name: 'Burger Bun', category: 'Bakery', unit: null, image: 'https://natashaskitchen.com/wp-content/uploads/2024/05/Burger-Buns-4.jpg', price: 6.75 },
  { id: '2', name: 'Pizza ', category: 'Bakery', unit: null, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKeb7exNWkqx2mBz9hpgLmvlNqI5kUGkRiEosYy_1lMw&s=10', price: 190 },
  { id: '3', name: 'Jambo', category: 'Bakery', unit: null, image: 'https://www.girlversusdough.com/wp-content/uploads/2025/05/sandwich-bread-two-slices.jpg', price: 57 },

  // Milk Products
  { id: '4', name: 'Cheese Block', category: 'Milk Products', unit: 'box', image: 'https://5.imimg.com/data5/SELLER/Default/2026/2/582570991/TM/FK/AZ/89400533/image.jpeg', price: 6798.33 },
  { id: '5', name: 'Cheese Slice', category: 'Milk Products', unit: 'box', image: 'https://www.bbassets.com/media/uploads/p/l/40005949_4-go-cheese-slice-plain.jpg', price: 5440.01 },
  { id: '6', name: 'Mozrella Chesse', category: 'Milk Products', unit: 'packet', image: 'https://5.imimg.com/data5/SELLER/Default/2022/3/BA/VN/QF/1442638/40126254-2-1-amul-pizza-cheese-mozzarella-diced.jpg', price: 560 },
  { id: '7', name: 'Gouda', category: 'Milk Products', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCS0ToFqulGdWqPyEiq9d71Wab962yz7y3UUEAEGLauQ&s', price: 230.60 },

  // Traditional Sauces
  { id: '8', name: 'White Cheese', category: 'Traditional Sauces', unit: 'box', image: 'https://m.media-amazon.com/images/I/61i+xZXRZ2L._AC_UF894,1000_QL80_.jpg', price: 1900.21 },
  { id: '9', name: 'Schezwan Sauce', category: 'Traditional Sauces', unit: 'box', image: 'https://objectstorage.ap-hyderabad-1.oraclecloud.com/n/axg29whcmhb3/b/tbn-prod-assets/o/PRODUCT_1696394336616.webp', price: 1839.60 },
  { id: '10', name: 'Thousand Island', category: 'Traditional Sauces', unit: 'box', image: 'https://rukminim2.flixcart.com/image/480/640/xif0q/sauce-ketchup/5/m/x/1-thousand-dressing-1kg-pouch-1-sauce-veeba-original-imagucjx5frgqmm9.jpeg?q=90', price: 2045.11 },
  { id: '11', name: 'Pizza Sauce', category: 'Traditional Sauces', unit: 'box', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPv7HxAHbKAHqCEbh-jFkncUBJnr_GNZTdGJdKHgf5SA&s=10', price: 1359.67 },

  // Sauces & Dressings
  { id: '12', name: 'Momo Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzk0a-EvqPOTuKpLnsD2TdZRRSdwH9Ebwoz2tcXuqQzVScZ8MMKvpQOTtS&s=10', price: 195.39 },
  { id: '13', name: 'Creamy Garlic Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://5.imimg.com/data5/SELLER/Default/2024/12/471753006/AX/NX/JP/126961935/veeba-garlic-mayonnaise.jpg', price: 196.39 },
  { id: '14', name: 'Tandoori Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQ5Ep05V1xQPC-1YtNkOc97Sz02cQW7ukjQEVrAnY9d8Z6Gnc92a-709vV&s=10', price: 231.85 },
  { id: '15', name: 'Mexican Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://assets.hyperpure.com/data/images/products/76346bedc39b74f0db8927c6c46ab637.png', price: 220.01 },
  { id: '16', name: 'Mayonnaise', category: 'Sauces & Dressings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPTaRmOYiLhFgK5RGEV_CSvEtDpabWyDnT9bzRuQjywTkYuSELABS9fLA&s=10', price: 102.32 },
  { id: '17', name: 'Chipotle Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUEhwtmdU1xLZe76akZnCT9EnKgVGBopM-5OD40N2CnCgYeauDuvshysI&s=10', price: 240.01 },
  { id: '18', name: 'Customized Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6jvFtBuTjezcbiHQN57KIwm0kjLC35Z1VV4Cr2gNb-KwT2U7n39KjTHE&s=10', price: 254.71 },
  { id: '19', name: 'Makhni Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2VcFpI0Yc-44bBng9q-VwAbhGtnYA2QglmdtRDWviLw&s=10', price: 229.75 },
  { id: '20', name: 'Peri Peri', category: 'Sauces & Dressings', unit: 'packet', image: 'https://assets.hyperpure.com/data/images/products/b119d62ac06254c71c88a59807ee4a23.png', price: 238.00 },
  { id: '21', name: 'Korean Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://5.imimg.com/data5/SELLER/Default/2025/7/532155818/TV/XZ/LQ/123815550/1kg-korean-barbeque-chilli-sauce.png', price: null },
  { id: '22', name: 'Shahi Hyderabadi Sauce', category: 'Sauces & Dressings', unit: 'packet', image: 'https://cdn.rodeodigital.com/common/master/nyork/nyk6243698.jpg', price: null },

  // Toppings
  { id: '23', name: 'Black Olives', category: 'Toppings', unit: 'jar', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRp3rbaW0gq8v72wtto_EYKtMA1M6LNj5Himn5Exm1JPA&s', price: 179.90 },
  { id: '24', name: 'Jalapeno', category: 'Toppings', unit: 'jar', image: 'https://www.kiranapoorti.com/image/cache/catalog/SARWAR%20JALAPINOS-225x225.jpeg', price: 100 },

  // Frozen/Prepared Foods
  { id: '25', name: 'Tikki', category: 'Frozen/Prepared Foods', unit: 'box', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvjJXD77qjfaFYWCFh_u0R8ge0ClCc21YRtpC_frUI5Q&s=10', price: 900 },
  { id: '26', name: 'French Fries', category: 'Frozen/Prepared Foods', unit: 'box', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS8KIENaZXAqzthNmim8Q0rteZHRZP4zt8XPsjdfSeXkmspBCfCXsBhmcA&s=10', price: 1481.97 },
  { id: '27', name: 'Corn', category: 'Frozen/Prepared Foods', unit: 'box', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5nrBTErra1HdFfQQQ6tjjiVd4hB7h9PZA5WQOurHTavnqjEpbEL-CXPS_&s=10', price: 1260.00 },

  // Packaging/Boxes
  { id: '28', name: 'Pizza Box', category: 'Packaging/Boxes', unit: 'box', image: 'https://m.media-amazon.com/images/I/717u+nWAaTL._AC_UF894,1000_QL80_.jpg', price: 475.01 },
  { id: '29', name: 'Parcel Ketchup', category: 'Packaging/Boxes', unit: 'box', image: 'https://m.media-amazon.com/images/I/71nqJAlHjnL._AC_UF894,1000_QL80_.jpg', price: 1125 },
  { id: '30', name: 'Ketchup', category: 'Packaging/Boxes', unit: 'can', image: 'https://www.bbassets.com/media/uploads/p/l/40032979_4-heinz-tomato-ketchup.jpg', price: 195 },

  // Spices/Seasonings
  { id: '31', name: 'Peri Peri Masala', category: 'Spices/Seasonings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1rr9FY5j2eam3mJb62JHrZCQCAv89AXWwX0kwR-Uriw&s=10', price: 160.50 },
  { id: '32', name: 'Parcel Oregano', category: 'Spices/Seasonings', unit: 'packet', image: 'https://5.imimg.com/data5/DB/RX/ZI/SELLER-1442638/vkl-oregano-seasoning-sachet-0-8gm-pouch.jpg', price: 172.30 },
  { id: '33', name: 'Parcel Chilli Flakes', category: 'Spices/Seasonings', unit: 'packet', image: 'https://5.imimg.com/data5/SELLER/Default/2023/8/339475399/NY/CM/AW/93581834/chilli-flakes-sachet-500x500.jpg', price: 162.50 },
  { id: '34', name: 'Oregano', category: 'Spices/Seasonings', unit: 'packet', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTt7rE7c01frkhQi4y1iqgvI9NTbB9Oyo3Fw6kf2Y1vQw&s=10', price: 175 },
  { id: '35', name: 'Chilli Flakes', category: 'Spices/Seasonings', unit: 'packet', image: 'https://m.media-amazon.com/images/I/613boUkik6L.jpg', price: 150 },

  // Oils & Fats
  { id: '36', name: 'Oil', category: 'Oils & Fats', unit: 'box', image: 'https://m.media-amazon.com/images/I/71XEWRivd9L._AC_UF350,350_QL80_.jpg', price: 1821.00 },
];

const INITIAL_CATEGORIES = [
  { name: 'Bakery', emoji: '🥖' },
  { name: 'Milk Products', emoji: '🧀' },
  { name: 'Traditional Sauces', emoji: '🥫' },
  { name: 'Sauces & Dressings', emoji: '🥫' },
  { name: 'Toppings', emoji: '🫒' },
  { name: 'Frozen/Prepared Foods', emoji: '🍟' },
  { name: 'Packaging/Boxes', emoji: '📦' },
  { name: 'Spices/Seasonings', emoji: '🌶️' },
  { name: 'Oils & Fats', emoji: '🧈' },
];

// In-memory storage (resets on server restart) - fallback if Supabase not configured
let itemsFallback = [...INITIAL_ITEMS];
let categoriesFallback = [...INITIAL_CATEGORIES];
let orders = [];

export const db = {
  getItems: async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, category, unit, image, price')
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Supabase getItems error:', error);
        throw error;
      }

      if (!data || data.length === 0) {
        return itemsFallback;
      }

      return data.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        unit: item.unit,
        image: item.image,
        price: item.price !== null && item.price !== undefined ? Number(item.price) : null,
      }));
    } catch (error) {
      console.warn('Supabase products fallback to INITIAL_ITEMS:', error.message);
      return itemsFallback;
    }
  },

  createItem: async (itemData) => {
    const newItemId = `PRD-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const parsedPrice = itemData.price !== null && itemData.price !== undefined && itemData.price !== ''
      ? Number(itemData.price)
      : null;

    try {
      const { data: maxRows } = await supabase
        .from('products')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1);

      const nextSortOrder = (maxRows && maxRows.length > 0 ? Number(maxRows[0].sort_order) : 36) + 1;

      const payload = {
        id: newItemId,
        name: itemData.name,
        category: itemData.category,
        unit: itemData.unit || null,
        image: itemData.image || 'https://placehold.co/400x400/f8f5f1/e67e22?text=Product',
        price: parsedPrice,
        sort_order: nextSortOrder,
      };

      const { data, error } = await supabase
        .from('products')
        .insert(payload)
        .select('id, name, category, unit, image, price')
        .single();

      if (error) {
        console.error('Supabase createItem error:', error);
        throw error;
      }

      return {
        id: data.id,
        name: data.name,
        category: data.category,
        unit: data.unit,
        image: data.image,
        price: data.price !== null && data.price !== undefined ? Number(data.price) : null,
      };
    } catch (error) {
      console.warn('Supabase createItem fallback:', error.message);
      const fallbackItem = {
        id: newItemId,
        name: itemData.name,
        category: itemData.category,
        unit: itemData.unit || null,
        image: itemData.image || 'https://placehold.co/400x400/f8f5f1/e67e22?text=Product',
        price: parsedPrice,
      };
      itemsFallback.push(fallbackItem);
      return fallbackItem;
    }
  },

  updateItem: async (itemId, itemData) => {
    const parsedPrice = itemData.price !== null && itemData.price !== undefined && itemData.price !== ''
      ? Number(itemData.price)
      : null;

    try {
      const payload = {
        name: itemData.name,
        category: itemData.category,
        unit: itemData.unit || null,
        image: itemData.image || 'https://placehold.co/400x400/f8f5f1/e67e22?text=Product',
        price: parsedPrice,
      };

      const { data, error } = await supabase
        .from('products')
        .update(payload)
        .eq('id', itemId)
        .select('id, name, category, unit, image, price')
        .single();

      if (error) {
        console.error('Supabase updateItem error:', error);
        throw error;
      }

      return {
        id: data.id,
        name: data.name,
        category: data.category,
        unit: data.unit,
        image: data.image,
        price: data.price !== null && data.price !== undefined ? Number(data.price) : null,
      };
    } catch (error) {
      console.warn('Supabase updateItem fallback:', error.message);
      const idx = itemsFallback.findIndex(i => i.id === itemId);
      if (idx > -1) {
        itemsFallback[idx] = {
          ...itemsFallback[idx],
          name: itemData.name,
          category: itemData.category,
          unit: itemData.unit || null,
          image: itemData.image || itemsFallback[idx].image,
          price: parsedPrice,
        };
        return itemsFallback[idx];
      }
      return null;
    }
  },

  deleteItem: async (itemId) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .delete()
        .eq('id', itemId)
        .select('id')
        .single();

      if (error) {
        console.error('Supabase deleteItem error:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.warn('Supabase deleteItem fallback:', error.message);
      const idx = itemsFallback.findIndex(i => i.id === itemId);
      if (idx > -1) {
        return itemsFallback.splice(idx, 1)[0];
      }
      return null;
    }
  },

  getCategories: async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('name, emoji')
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Supabase getCategories error:', error);
        throw error;
      }

      if (!data || data.length === 0) {
        return categoriesFallback;
      }

      return data.map(cat => ({
        name: cat.name,
        emoji: cat.emoji || '📦',
      }));
    } catch (error) {
      console.warn('Supabase categories fallback:', error.message);
      return categoriesFallback;
    }
  },

  createCategory: async (catData) => {
    const cleanName = catData.name.trim();
    const cleanEmoji = (catData.emoji || '📦').trim() || '📦';

    try {
      const { data: maxRows } = await supabase
        .from('categories')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1);

      const nextSortOrder = (maxRows && maxRows.length > 0 ? Number(maxRows[0].sort_order) : 9) + 1;

      const { data, error } = await supabase
        .from('categories')
        .insert({
          name: cleanName,
          emoji: cleanEmoji,
          sort_order: nextSortOrder,
        })
        .select('name, emoji')
        .single();

      if (error) {
        console.error('Supabase createCategory error:', error);
        throw error;
      }

      return { name: data.name, emoji: data.emoji || '📦' };
    } catch (error) {
      console.warn('Supabase createCategory fallback:', error.message);
      const exists = categoriesFallback.some(c => c.name.toLowerCase() === cleanName.toLowerCase());
      if (!exists) {
        const newCat = { name: cleanName, emoji: cleanEmoji };
        categoriesFallback.push(newCat);
        return newCat;
      }
      return categoriesFallback.find(c => c.name.toLowerCase() === cleanName.toLowerCase());
    }
  },

  updateCategory: async (oldName, catData) => {
    const cleanNewName = catData.name.trim();
    const cleanEmoji = (catData.emoji || '📦').trim() || '📦';

    try {
      const { data, error } = await supabase
        .from('categories')
        .update({ name: cleanNewName, emoji: cleanEmoji })
        .eq('name', oldName)
        .select('name, emoji')
        .single();

      if (error) {
        console.error('Supabase updateCategory error:', error);
        throw error;
      }

      if (oldName !== cleanNewName) {
        await supabase
          .from('products')
          .update({ category: cleanNewName })
          .eq('category', oldName);
      }

      return { name: data.name, emoji: data.emoji || '📦' };
    } catch (error) {
      console.warn('Supabase updateCategory fallback:', error.message);
      const idx = categoriesFallback.findIndex(c => c.name === oldName);
      if (idx > -1) {
        categoriesFallback[idx] = { name: cleanNewName, emoji: cleanEmoji };
      }
      if (oldName !== cleanNewName) {
        itemsFallback = itemsFallback.map(i =>
          i.category === oldName ? { ...i, category: cleanNewName } : i
        );
      }
      return { name: cleanNewName, emoji: cleanEmoji };
    }
  },

  deleteCategory: async (categoryName) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .delete()
        .eq('name', categoryName)
        .select('name')
        .single();

      if (error) {
        console.error('Supabase deleteCategory error:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.warn('Supabase deleteCategory fallback:', error.message);
      const idx = categoriesFallback.findIndex(c => c.name === categoryName);
      if (idx > -1) {
        return categoriesFallback.splice(idx, 1)[0];
      }
      return null;
    }
  },

  getOrders: async () => {
    // Try Supabase first
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getOrders error:', error);
        throw error;
      }

      // Transform Supabase data to match expected format
      return data.map(order => ({
        id: order.id,
        personName: order.person_name,
        notes: order.notes,
        items: order.items,
        totalItems: order.total_items,
        status: order.status,
        createdAt: order.created_at,
        cancelledAt: order.cancelled_at
      }));
    } catch (error) {
      console.error('Supabase error, using in-memory fallback:', error.message);
      console.error('Full error:', error);
      // Return in-memory orders sorted by creation date descending
      return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },

  createOrder: async (orderData) => {
    const orderStatus = orderData.status === 'Pending' ? 'Pending' : 'Ordered';
    const idPrefix = orderStatus === 'Pending' ? 'PND' : 'ORD';

    // Try Supabase first
    try {
      const newOrder = {
        id: `${idPrefix}-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        person_name: orderData.personName || 'Unnamed Person',
        notes: orderData.notes || '',
        items: orderData.items || [],
        total_items: orderData.items.reduce((sum, item) => sum + item.quantity, 0),
        status: orderStatus,
      };

      const { data, error } = await supabase
        .from('orders')
        .insert(newOrder)
        .select()
        .single();

      if (error) {
        console.error('Supabase createOrder error:', error);
        throw error;
      }

      // Transform back to expected format
      return {
        id: data.id,
        personName: data.person_name,
        notes: data.notes,
        items: data.items,
        totalItems: data.total_items,
        status: data.status,
        createdAt: data.created_at,
        cancelledAt: data.cancelled_at
      };
    } catch (error) {
      console.error('Supabase error, using in-memory fallback:', error.message);
      console.error('Full error:', error);
      // Fallback to in-memory storage
      const newOrder = {
        id: `${idPrefix}-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        personName: orderData.personName || 'Unnamed Person',
        notes: orderData.notes || '',
        items: orderData.items || [],
        totalItems: orderData.items.reduce((sum, item) => sum + item.quantity, 0),
        status: orderStatus,
        createdAt: new Date().toISOString(),
      };

      orders.push(newOrder);
      return newOrder;
    }
  },

  updateOrder: async (orderId, orderData) => {
    const orderStatus = orderData.status === 'Pending' ? 'Pending' : 'Ordered';

    // Try Supabase first
    try {
      const updatePayload = {
        person_name: orderData.personName || 'Unnamed Person',
        notes: orderData.notes || '',
        items: orderData.items || [],
        total_items: orderData.items.reduce((sum, item) => sum + item.quantity, 0),
        status: orderStatus,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('orders')
        .update(updatePayload)
        .eq('id', orderId)
        .select()
        .single();

      if (error) {
        console.error('Supabase updateOrder error:', error);
        throw error;
      }

      // Transform back to expected format
      return {
        id: data.id,
        personName: data.person_name,
        notes: data.notes,
        items: data.items,
        totalItems: data.total_items,
        status: data.status,
        createdAt: data.created_at,
        cancelledAt: data.cancelled_at
      };
    } catch (error) {
      console.warn('Supabase error, using in-memory fallback:', error.message);
      // Fallback to in-memory storage
      const orderIndex = orders.findIndex(order => order.id === orderId);
      if (orderIndex > -1) {
        orders[orderIndex] = {
          ...orders[orderIndex],
          personName: orderData.personName || 'Unnamed Person',
          notes: orderData.notes || '',
          items: orderData.items || [],
          totalItems: orderData.items.reduce((sum, item) => sum + item.quantity, 0),
          status: orderStatus,
          createdAt: new Date().toISOString(),
        };
        return orders[orderIndex];
      }
      return db.createOrder(orderData);
    }
  },

  cancelOrder: async (orderId) => {
    // Try Supabase first
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({
          status: 'Cancelled',
          cancelled_at: new Date().toISOString()
        })
        .eq('id', orderId)
        .select()
        .single();

      if (error) throw error;

      // Transform back to expected format
      return {
        id: data.id,
        personName: data.person_name,
        notes: data.notes,
        items: data.items,
        totalItems: data.total_items,
        status: data.status,
        createdAt: data.created_at,
        cancelledAt: data.cancelled_at
      };
    } catch (error) {
      console.warn('Supabase error, using in-memory fallback:', error.message);
      // Fallback to in-memory storage
      const orderIndex = orders.findIndex(order => order.id === orderId);
      if (orderIndex > -1) {
        orders[orderIndex].status = 'Cancelled';
        orders[orderIndex].cancelledAt = new Date().toISOString();
        return orders[orderIndex];
      }
      return null;
    }
  },

  deleteOrder: async (orderId) => {
    // Try Supabase first
    try {
      const { data, error } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId)
        .select()
        .single();

      if (error) throw error;

      // Transform back to expected format
      return {
        id: data.id,
        personName: data.person_name,
        notes: data.notes,
        items: data.items,
        totalItems: data.total_items,
        status: data.status,
        createdAt: data.created_at,
        cancelledAt: data.cancelled_at
      };
    } catch (error) {
      console.warn('Supabase error, using in-memory fallback:', error.message);
      // Fallback to in-memory storage
      const orderIndex = orders.findIndex(order => order.id === orderId);
      if (orderIndex > -1) {
        const deletedOrder = orders.splice(orderIndex, 1)[0];
        return deletedOrder;
      }
      return null;
    }
  },

  getAnalytics: async (year, month) => {
    // Try Supabase first
    try {
      let query = supabase
        .from('orders')
        .select('*');

      // Filter by year if provided
      if (year) {
        const startDate = new Date(year, 0, 1).toISOString();
        const endDate = new Date(year + 1, 0, 1).toISOString();
        query = query.gte('created_at', startDate).lt('created_at', endDate);
      }

      // Filter by month if provided
      if (month !== undefined) {
        const startDate = new Date(year || new Date().getFullYear(), month, 1).toISOString();
        const endDate = new Date(year || new Date().getFullYear(), month + 1, 1).toISOString();
        query = query.gte('created_at', startDate).lt('created_at', endDate);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Filter out cancelled and pending orders and transform data
      const filteredOrders = data
        .filter(order => order.status !== 'Cancelled' && order.status !== 'Pending')
        .map(order => ({
          id: order.id,
          personName: order.person_name,
          notes: order.notes,
          items: order.items,
          totalItems: order.total_items,
          status: order.status,
          createdAt: order.created_at,
          cancelledAt: order.cancelled_at
        }));

      // Calculate analytics by category and item
      const analytics = {
        totalOrders: filteredOrders.length,
        totalItems: filteredOrders.reduce((sum, order) => sum + order.totalItems, 0),
        byCategory: {},
        byItem: {},
        byPerson: {}
      };

      filteredOrders.forEach(order => {
        // By person
        if (!analytics.byPerson[order.personName]) {
          analytics.byPerson[order.personName] = {
            orders: 0,
            items: 0
          };
        }
        analytics.byPerson[order.personName].orders += 1;
        analytics.byPerson[order.personName].items += order.totalItems;

        // By category and item
        order.items.forEach(item => {
          // By category
          if (!analytics.byCategory[item.category]) {
            analytics.byCategory[item.category] = {
              totalQuantity: 0,
              items: {}
            };
          }
          analytics.byCategory[item.category].totalQuantity += item.quantity;

          // By item within category
          if (!analytics.byCategory[item.category].items[item.name]) {
            analytics.byCategory[item.category].items[item.name] = 0;
          }
          analytics.byCategory[item.category].items[item.name] += item.quantity;

          // By item (global)
          if (!analytics.byItem[item.name]) {
            analytics.byItem[item.name] = {
              category: item.category,
              totalQuantity: 0,
              unit: item.unit
            };
          }
          analytics.byItem[item.name].totalQuantity += item.quantity;
        });
      });

      return analytics;
    } catch (error) {
      console.warn('Supabase error, using in-memory fallback:', error.message);
      // Fallback to in-memory storage
      const filteredOrders = orders.filter(order => {
        if (order.status === 'Cancelled' || order.status === 'Pending') return false;

        const orderDate = new Date(order.createdAt);
        const orderYear = orderDate.getFullYear();
        const orderMonth = orderDate.getMonth();

        if (year && orderYear !== year) return false;
        if (month !== undefined && orderMonth !== month) return false;

        return true;
      });

      // Calculate analytics by category and item
      const analytics = {
        totalOrders: filteredOrders.length,
        totalItems: filteredOrders.reduce((sum, order) => sum + order.totalItems, 0),
        byCategory: {},
        byItem: {},
        byPerson: {}
      };

      filteredOrders.forEach(order => {
        // By person
        if (!analytics.byPerson[order.personName]) {
          analytics.byPerson[order.personName] = {
            orders: 0,
            items: 0
          };
        }
        analytics.byPerson[order.personName].orders += 1;
        analytics.byPerson[order.personName].items += order.totalItems;

        // By category and item
        order.items.forEach(item => {
          // By category
          if (!analytics.byCategory[item.category]) {
            analytics.byCategory[item.category] = {
              totalQuantity: 0,
              items: {}
            };
          }
          analytics.byCategory[item.category].totalQuantity += item.quantity;

          // By item within category
          if (!analytics.byCategory[item.category].items[item.name]) {
            analytics.byCategory[item.category].items[item.name] = 0;
          }
          analytics.byCategory[item.category].items[item.name] += item.quantity;

          // By item (global)
          if (!analytics.byItem[item.name]) {
            analytics.byItem[item.name] = {
              category: item.category,
              totalQuantity: 0,
              unit: item.unit
            };
          }
          analytics.byItem[item.name].totalQuantity += item.quantity;
        });
      });

      return analytics;
    }
  }
};
