# KATTA JUICE CENTER — Digital Ordering System

Is folder me **Customer** aur **Owner** ke liye 2 bilkul alag-alag files hain jo aapas me linked hain:
- `customer.html` — Sirf Customer ke liye (Menu, Cart, Name, Cash/UPI Payment, Live Order Status). Isme Owner ka koi button ya access nahi hai.
- `owner.html` — Sirf Owner ke liye (PIN Lock, Live Orders, Accept / Delivered buttons, Menu Add/Edit, Daily Total).
- `config.js` — Ek hi file jahan aap apna Supabase URL, Key, UPI ID aur Owner PIN set karte hain.
- `supabase_setup.sql` — Supabase database setup script.
- `images/` — Drinks ki photos.

---

## Option 1: Apne Computer par Turant Test Karein (Bina Setup Ke)

1. Is ZIP ko extract karein (ek folder me rakhein).
2. `customer.html` ko browser me open karein (Tab 1).
3. `owner.html` ko browser ke dusre tab me open karein (Tab 2).
   - Default Owner PIN: **`1234`** (aap `config.js` me badal sakte hain).
4. Tab 1 (`customer.html`) se koi drink order karein — wo turant Tab 2 (`owner.html`) me dikh jayega!

*(Note: Local Mode sirf ek hi computer/browser me kaam karta hai. Phone se order lekar computer par dekhne ke liye niche Option 2 follow karein.)*

---

## Option 2: Phone se Computer Live Link (Supabase Setup — 5 Minute)

1. **Free Supabase Account Banayein:**
   - [https://supabase.com](https://supabase.com) par jayein aur **New Project** banayein.
2. **Database Tables Banayein:**
   - Supabase dashboard me left side **SQL Editor** kholein -> **New Query** -> `supabase_setup.sql` file ka poora code paste karein -> **Run** dabayein.
3. **Keys Copy Karein:**
   - Supabase me **Project Settings (gear icon) -> API** me jayein.
   - Wahan se **Project URL** aur **anon public key** copy karein.
4. **`config.js` Update Karein:**
   - `config.js` ko Notepad / VS Code me kholein aur `SUPABASE_URL` aur `SUPABASE_ANON_KEY` paste karke save karein.
   - Chahein to `UPI_ID` (jaise `"katta@okicici"`) aur `OWNER_PIN` bhi update kar lein.
5. **Online Host Karein (Free):**
   - [https://app.netlify.com/drop](https://app.netlify.com/drop) par jaakar poora `katta-juice-center` folder drag-and-drop kar dein.
   - Aapko ek live link milega:
     - Customers ko dene ke liye / QR Code ke liye: `https://aapka-link.netlify.app/customer.html`
     - Apne computer/phone ke liye: `https://aapka-link.netlify.app/owner.html`
