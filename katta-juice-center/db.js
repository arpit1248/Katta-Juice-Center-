// =============================================================
// KATTA JUICE CENTER - Shared Data & Sync Layer (Supabase + Local Fallback)
// =============================================================
(function () {
  const cfg = window.KATTA_CONFIG || {};
  const hasSupabase =
    Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_URL.trim()) &&
    Boolean(cfg.SUPABASE_ANON_KEY && cfg.SUPABASE_ANON_KEY.trim()) &&
    typeof window.supabase !== "undefined";

  const DEFAULT_MENU = [
    { id: 1, name: "Nimbu Pani", price: 20, category: "Fresh & Nimbu", size_tag: "Regular", image_url: "images/nimbu-pani.jpg", is_available: true, sort_order: 1 },
    { id: 2, name: "Soda", price: 20, category: "Fresh & Nimbu", size_tag: "Regular", image_url: "images/soda.jpg", is_available: true, sort_order: 2 },
    { id: 3, name: "Mini Thums Up", price: 20, category: "Cold Drinks", size_tag: "Mini", image_url: "images/thums-up.jpg", is_available: true, sort_order: 3 },
    { id: 4, name: "Mega Thums Up", price: 30, category: "Cold Drinks", size_tag: "Mega", image_url: "images/thums-up.jpg", is_available: true, sort_order: 4 },
    { id: 5, name: "Mini Sprite", price: 20, category: "Cold Drinks", size_tag: "Mini", image_url: "images/sprite.jpg", is_available: true, sort_order: 5 },
    { id: 6, name: "Mini Mojito", price: 30, category: "Mojitos", size_tag: "Mini", image_url: "images/mojito.jpg", is_available: true, sort_order: 6 },
    { id: 7, name: "Mega Mojito", price: 40, category: "Mojitos", size_tag: "Mega", image_url: "images/mojito.jpg", is_available: true, sort_order: 7 }
  ];

  const LS_MENU_KEY = "katta_menu_items_v1";
  const LS_ORDERS_KEY = "katta_orders_v1";
  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("katta_juice_sync") : null;

  let sb = null;
  if (hasSupabase) {
    sb = window.supabase.createClient(cfg.SUPABASE_URL.trim(), cfg.SUPABASE_ANON_KEY.trim());
  }

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWrite(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function ensureLocalSeed() {
    const existing = safeRead(LS_MENU_KEY, null);
    if (!existing || !Array.isArray(existing) || existing.length === 0) {
      safeWrite(LS_MENU_KEY, DEFAULT_MENU);
    }
    if (!safeRead(LS_ORDERS_KEY, null)) {
      safeWrite(LS_ORDERS_KEY, []);
    }
  }

  function notifyLocal(type) {
    if (channel) {
      try { channel.postMessage({ type, ts: Date.now() }); } catch (_) {}
    }
  }

  window.KattaDB = {
    mode: hasSupabase ? "supabase" : "local",

    async getMenuItems() {
      if (hasSupabase) {
        const { data, error } = await sb
          .from("menu_items")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("id", { ascending: true });
        if (error) throw error;
        return data || [];
      }
      ensureLocalSeed();
      return safeRead(LS_MENU_KEY, DEFAULT_MENU);
    },

    async addMenuItem(item) {
      if (hasSupabase) {
        const { data, error } = await sb.from("menu_items").insert([item]).select().single();
        if (error) throw error;
        return data;
      }
      ensureLocalSeed();
      const list = safeRead(LS_MENU_KEY, DEFAULT_MENU);
      const nextId = list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
      const created = { ...item, id: nextId, is_available: item.is_available !== false, sort_order: nextId };
      list.push(created);
      safeWrite(LS_MENU_KEY, list);
      notifyLocal("menu");
      return created;
    },

    async updateMenuItem(id, patch) {
      if (hasSupabase) {
        const { data, error } = await sb.from("menu_items").update(patch).eq("id", id).select().single();
        if (error) throw error;
        return data;
      }
      ensureLocalSeed();
      const list = safeRead(LS_MENU_KEY, DEFAULT_MENU).map((x) => (x.id === id ? { ...x, ...patch } : x));
      safeWrite(LS_MENU_KEY, list);
      notifyLocal("menu");
      return list.find((x) => x.id === id);
    },

    async deleteMenuItem(id) {
      if (hasSupabase) {
        const { error } = await sb.from("menu_items").delete().eq("id", id);
        if (error) throw error;
        return true;
      }
      ensureLocalSeed();
      const list = safeRead(LS_MENU_KEY, DEFAULT_MENU).filter((x) => x.id !== id);
      safeWrite(LS_MENU_KEY, list);
      notifyLocal("menu");
      return true;
    },

    async getOrders() {
      if (hasSupabase) {
        const { data, error } = await sb
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100);
        if (error) throw error;
        return data || [];
      }
      ensureLocalSeed();
      return safeRead(LS_ORDERS_KEY, []);
    },

    async getOrderById(id) {
      if (hasSupabase) {
        const { data, error } = await sb.from("orders").select("*").eq("id", id).single();
        if (error) throw error;
        return data;
      }
      ensureLocalSeed();
      return safeRead(LS_ORDERS_KEY, []).find((o) => o.id === id) || null;
    },

    async createOrder({ customer_name, note, payment_method, items, total_amount }) {
      const todayStr = new Date().toISOString().slice(0, 10);
      if (hasSupabase) {
        const { count } = await sb
          .from("orders")
          .select("*", { count: "exact", head: true })
          .gte("created_at", todayStr + "T00:00:00.000Z");
        const token_number = 101 + (count || 0);
        const payload = {
          token_number,
          customer_name: customer_name.trim(),
          note: (note || "").trim(),
          payment_method,
          items,
          total_amount,
          status: "pending"
        };
        const { data, error } = await sb.from("orders").insert([payload]).select().single();
        if (error) throw error;
        return data;
      }
      ensureLocalSeed();
      const orders = safeRead(LS_ORDERS_KEY, []);
      const todayCount = orders.filter((o) => (o.created_at || "").slice(0, 10) === todayStr).length;
      const newOrder = {
        id: Date.now(),
        token_number: 101 + todayCount,
        customer_name: customer_name.trim(),
        note: (note || "").trim(),
        payment_method,
        items,
        total_amount,
        status: "pending",
        created_at: new Date().toISOString()
      };
      orders.unshift(newOrder);
      safeWrite(LS_ORDERS_KEY, orders);
      notifyLocal("orders");
      return newOrder;
    },

    async updateOrderStatus(id, status) {
      if (hasSupabase) {
        const { data, error } = await sb.from("orders").update({ status }).eq("id", id).select().single();
        if (error) throw error;
        return data;
      }
      ensureLocalSeed();
      const orders = safeRead(LS_ORDERS_KEY, []).map((o) => (o.id === id ? { ...o, status } : o));
      safeWrite(LS_ORDERS_KEY, orders);
      notifyLocal("orders");
      return orders.find((o) => o.id === id);
    },

    subscribe(onOrdersChange, onMenuChange) {
      if (hasSupabase) {
        const sub = sb
          .channel("katta-realtime")
          .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
            if (onOrdersChange) onOrdersChange();
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, () => {
            if (onMenuChange) onMenuChange();
          })
          .subscribe();
        return () => sb.removeChannel(sub);
      }

      const onStorage = (e) => {
        if (e.key === LS_ORDERS_KEY && onOrdersChange) onOrdersChange();
        if (e.key === LS_MENU_KEY && onMenuChange) onMenuChange();
      };
      window.addEventListener("storage", onStorage);

      const onMsg = (e) => {
        if (e.data?.type === "orders" && onOrdersChange) onOrdersChange();
        if (e.data?.type === "menu" && onMenuChange) onMenuChange();
      };
      if (channel) channel.addEventListener("message", onMsg);

      return () => {
        window.removeEventListener("storage", onStorage);
        if (channel) channel.removeEventListener("message", onMsg);
      };
    }
  };
})();
