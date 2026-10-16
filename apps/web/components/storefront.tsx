"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  note: string;
  image: string;
  position?: string;
};

const photo = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

const categories = [
  { name: "فخار وسيراميك", filter: "فخار", image: photo("photo-1578749556568-bc2c40e68b61", 720), count: "قطع تحمل أثر اليد" },
  { name: "إضاءة", filter: "إضاءة", image: photo("photo-1507473885765-e6ed057f782c", 720), count: "ضوء يهدّئ المساء" },
  { name: "منسوجات", filter: "منسوجات", image: photo("photo-1600210492486-724fe5c67fb0", 720), count: "ملمس طبيعي كل يوم" },
  { name: "ركن القهوة", filter: "فخار", image: photo("photo-1495474472287-4d71bcdd2085", 720), count: "طقوس تبدأ على مهل" },
];

function Icon({ name, size = 21 }: { name: "search" | "user" | "heart" | "bag" | "menu" | "close" | "plus" | "minus" | "arrow"; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5.5 20c.7-3.2 3-5 6.5-5s5.8 1.8 6.5 5" /></>,
    heart: <path d="M20.5 8.8c0 4.1-8.5 10-8.5 10s-8.5-5.9-8.5-10A4.4 4.4 0 0 1 12 6.6a4.4 4.4 0 0 1 8.5 2.2Z" />,
    bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Storefront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [newsletter, setNewsletter] = useState("");
  const [newsletterState, setNewsletterState] = useState("");
  const featuredPicks = useMemo(() => products.slice(0, 3), [products]);

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem("riwaq-cart") || "{}")); } catch { setCart({}); }
    const api=process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
    fetch(`${api}/products`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((rows) => setProducts(rows.map((row: any) => ({ id: row.variant_id, slug: row.slug, name: row.name, category: row.category, price: Number(row.price), note: row.variant, image: row.image, position: "center" }))))
      .catch(() => setProducts([]));
    fetch(`${api}/account/wishlist`, { credentials: "include" }).then((response) => response.ok ? response.json() : []).then((rows) => setFavorites(rows.map((row: any) => row.variant_id))).catch(() => setFavorites([]));
  }, []);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesQuery = `${product.name} ${product.category} ${product.note}`.includes(query.trim());
    const matchesCategory = activeCategory === "الكل" || product.category.includes(activeCategory) || activeCategory.includes(product.category);
    const matchesWishlist = !wishlistOnly || favorites.includes(product.id);
    return matchesQuery && matchesCategory && matchesWishlist;
  }), [query, activeCategory, wishlistOnly, favorites]);

  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartItems = products.filter((product) => cart[product.id]);
  const total = cartItems.reduce((sum, product) => sum + product.price * cart[product.id], 0);

  function addToCart(productId: string) {
    setCart((current) => { const next = { ...current, [productId]: (current[productId] ?? 0) + 1 }; localStorage.setItem("riwaq-cart", JSON.stringify(next)); return next; });
    setCartOpen(true);
  }

  function changeQuantity(productId: string, difference: number) {
    setCart((current) => {
      const nextQuantity = (current[productId] ?? 0) + difference;
      const next = { ...current };
      if (nextQuantity <= 0) delete next[productId];
      else next[productId] = nextQuantity;
      localStorage.setItem("riwaq-cart", JSON.stringify(next));
      return next;
    });
  }

  function chooseCategory(category: string) {
    setActiveCategory(category);
    setWishlistOnly(false);
    setMobileMenuOpen(false);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  }

  function submitNewsletter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newsletter.includes("@")) {
      setNewsletterState("أدخل بريدًا إلكترونيًا صحيحًا.");
      return;
    }
    setNewsletterState("شكرًا لك. نموذج الاشتراك تجريبي ولا يرسل بياناتك.");
    setNewsletter("");
  }

  return (
    <main className="min-h-screen bg-[#f5f3ee] text-[#272b25]">
      <div className="announcement"><span>اختيارات هادئة للبيت والحياة اليومية</span><a href="#story">اكتشف حكاية رِواق <Icon name="arrow" size={15} /></a></div>
      <header className="site-header">
        <button className="icon-button mobile-menu-button" aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}><Icon name={mobileMenuOpen ? "close" : "menu"} /></button>
        <a className="brand" href="#top" aria-label="رِواق، الصفحة الرئيسية"><span className="brand-mark">ر</span><span>رِواق<small>بيتٌ على مهل</small></span></a>
        <nav className={`main-nav ${mobileMenuOpen ? "is-open" : ""}`} aria-label="التصفح الرئيسي">
          <a href="#categories" onClick={() => setMobileMenuOpen(false)}>التصنيفات</a>
          <a href="#products" onClick={() => setMobileMenuOpen(false)}>تسوقي الآن</a>
          <a href="#story" onClick={() => setMobileMenuOpen(false)}>حكاية رِواق</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button mobile-search-button" aria-label={mobileSearchOpen ? "إغلاق البحث" : "فتح البحث"} onClick={() => setMobileSearchOpen((value) => !value)}><Icon name={mobileSearchOpen ? "close" : "search"} /></button>
          <button className="icon-button account-button" aria-label="حساب العميل" title="الحساب التجريبي" onClick={() => setAccountOpen(true)}><Icon name="user" /></button>
          <button className={`icon-button favorite-header ${wishlistOnly ? "is-active" : ""}`} aria-label={`قائمة المفضلة، ${favorites.length} منتجات`} aria-pressed={wishlistOnly} onClick={() => { setWishlistOnly((value) => !value); setActiveCategory("الكل"); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}><Icon name="heart" /><span className="count-dot">{favorites.length}</span></button>
          <button className="icon-button bag-button" aria-label={`السلة، ${cartCount} منتجات`} onClick={() => setCartOpen(true)}><Icon name="bag" /><span className="count-dot">{cartCount}</span></button>
        </div>
        <label className={`search-box ${mobileSearchOpen ? "mobile-search-open" : ""}`}><Icon name="search" size={18} /><input aria-label="ابحثي في المنتجات" placeholder="عن ماذا تبحثين؟" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} /></label>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <span className="eyebrow"><i /> مساحةٌ تشبهك</span>
          <h1>للبيت الذي<br />يشبه <em>سكينتك.</em></h1>
          <p>تفاصيل صُنعت لتبقى قريبة. قطع بسيطة، خامات صادقة، وحضور هادئ يكبر مع أيامك.</p>
          <a className="button button-dark" href="#products">اكتشفي اختياراتنا <Icon name="arrow" size={17} /></a>
          <span className="hero-caption">مختارات رِواق · الموسم الأول</span>
        </div>
        <div className="hero-visual">
          <img src={photo("photo-1616486338812-3dadae4b4ace", 1800)} alt="زاوية جلوس هادئة بألوان طبيعية وخامات دافئة" fetchPriority="high" />
          <div className="hero-stamp"><span>رِواق</span><small>تفاصيل تصنع سكينة المكان</small></div>
          <div className="hero-index">01 <span /> 04</div>
        </div>
        <div className="hero-side-note">البيت ليس مكانًا فقط — إنّه شعور</div>
      </section>

      <section className="category-section section-wrap" id="categories">
        <div className="section-heading">
          <div><span className="eyebrow">تسوقي حسب المساحة</span><h2>كل زاوية، لها حكاية</h2></div>
          <p>أشياء صغيرة تجعل يومك أكثر ألفة.</p>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <button key={category.name} className={`category-card category-card-${index + 1}`} onClick={() => chooseCategory(category.filter)}>
              <img src={category.image} alt="" loading="lazy" />
              <span className="category-overlay"><small>{category.count}</small><strong>{category.name}</strong><i><Icon name="arrow" size={16} /></i></span>
            </button>
          ))}
        </div>
      </section>

      <section className="products-section section-wrap" id="products">
        <div className="section-heading product-heading">
          <div><span className="eyebrow">{wishlistOnly ? "قائمة المفضلة" : "قطعنا المفضلة"}</span><h2>{wishlistOnly ? "قطع احتفظتِ بها" : "مختارة لتدوم"}</h2></div>
          <div className="product-controls" aria-label="تصفية المنتجات">
            {["الكل", "فخار", "إضاءة", "منسوجات"].map((category) => <button key={category} className={activeCategory === category ? "filter-chip active" : "filter-chip"} onClick={() => setActiveCategory(category)}>{category}</button>)}
          </div>
        </div>
        {query && <p className="search-feedback">نتائج البحث عن «{query}»</p>}
        {wishlistOnly && !query && <p className="search-feedback">القطع التي أضفتِها إلى قائمتك.</p>}
        {filteredProducts.length ? <div className="product-grid">
          {filteredProducts.map((product, index) => (
            <article className="product-card" key={product.id}>
              <div className="product-image-wrap">
                <img src={product.image} alt={product.name} loading="lazy" style={{ objectPosition: product.position }} />
                <span className="product-index">0{index + 1}</span>
                <button className={`favorite-product ${favorites.includes(product.id) ? "is-favorite" : ""}`} aria-label={favorites.includes(product.id) ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} للمفضلة`} onClick={async () => { const response=await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1"}/account/wishlist/${product.id}`,{method:"POST",credentials:"include"});if(!response.ok){setAccountOpen(true);return}const result=await response.json();setFavorites(current=>result.saved?[...current,product.id]:current.filter(id=>id!==product.id)); }}><Icon name="heart" size={19} /></button>
                <button className="quick-add" onClick={() => addToCart(product.id)}><Icon name="plus" size={17} /><span>أضيفي إلى السلة</span></button>
              </div>
              <div className="product-meta"><div><h3>{product.name}</h3><span>{product.note}</span></div><b>{product.price} <small>ر.س</small></b></div>
            </article>
          ))}
        </div> : <div className="empty-search"><p>{wishlistOnly && favorites.length === 0 ? "لم تضيفي أي قطعة إلى المفضلة بعد." : "لم نجد قطعًا تطابق بحثك."}</p><button onClick={() => { setQuery(""); setActiveCategory("الكل"); setWishlistOnly(false); }}>عرض كل المنتجات</button></div>}
        <a className="text-link" href="#categories">تصفحي كل القطع <Icon name="arrow" size={16} /></a>
      </section>

      <section className="editorial" id="story">
        <div className="editorial-image"><img src={photo("photo-1600210492486-724fe5c67fb0", 1400)} alt="تفاصيل منزلية دافئة تجمع الضوء والخشب والنسيج الطبيعي" loading="lazy" /></div>
        <div className="editorial-copy"><span className="eyebrow">من فكرة إلى ركنك</span><h2>ليس أكثر.<br /><em>بل أقرب إليك.</em></h2><p>نؤمن أن الأشياء الجميلة لا تحتاج أن تملأ المكان. يكفي أن تصل إليه كما لو أنها كانت تنتظره.</p><a className="text-link" href="#categories">تعرّفي على رِواق <Icon name="arrow" size={16} /></a><span className="editorial-number">حكاية ٠١</span></div>
      </section>

      <section className="best-section section-wrap">
        <div className="section-heading"><div><span className="eyebrow">تشكيلة العرض التجريبي</span><h2>قطعٌ يكتمل بها الركن</h2></div><a className="text-link best-all-link" href="#products">كل القطع <Icon name="arrow" size={16} /></a></div>
        <div className="best-grid">{featuredPicks.map((product, index) => <a className="best-card" href={`/products/${product.slug}`} key={product.id}>
          <div className="best-image"><img src={product.image} alt={product.name} loading="lazy" /><span>٠{index + 1}</span></div>
          <div className="best-meta"><div><strong>{product.name}</strong><small>{product.note}</small></div><span>{product.price} ر.س</span></div>
        </a>)}</div>
        <p className="demo-caption">منتجات وأسعار افتراضية للعرض؛ لا تمثل بيانات مبيعات حقيقية.</p>
      </section>

      <section className="campaign-section">
        <img src={photo("photo-1495474472287-4d71bcdd2085", 1600)} alt="فنجان قهوة في لحظة هادئة" loading="lazy" />
        <div className="campaign-copy"><span className="eyebrow">تفاصيل الصباح</span><h2>للقهوة<br />وقتٌ يليق بها.</h2><p>أكواب وأشياء صغيرة تجعل بداية اليوم أقرب إلى طقسك الخاص.</p><a className="button button-light" href="#products" onClick={() => setActiveCategory("فخار")}>اكتشفي ركن القهوة <Icon name="arrow" size={17} /></a></div>
      </section>

      <section className="demo-notes section-wrap">
        <div className="section-heading"><div><span className="eyebrow">من دفتر رِواق</span><h2>كلماتٌ عن المكان</h2></div><span className="demo-caption">نصوص تخيلية للعرض، ليست آراء عملاء حقيقيين.</span></div>
        <div className="demo-note-grid"><article><span>٠١</span><p>“أحيانًا، يكفي ضوءٌ دافئ وركنٌ صغير لنشعر أن اليوم صار أهدأ.”</p><small>نص تجريبي · رِواق</small></article><article><span>٠٢</span><p>“الأشياء التي نحبها لا تملأ البيت؛ تمنحه معنىً يشبهنا.”</p><small>نص تجريبي · رِواق</small></article></div>
      </section>

      <section className="quote-section">
        <span className="quote-mark">“</span><p>للمساحة التي نعود إليها كل يوم،<br />اختاري ما يجعلها أقرب.</p><span className="quote-credit">من دفتر رِواق · كلمات العلامة</span>
      </section>

      <section className="newsletter-section">
        <div><span className="eyebrow">رسائل خفيفة، على مهل</span><h2>بعض الإلهام<br />إلى بريدك.</h2><p>أفكار للمساحة، وقطع جديدة حين تصل.</p></div>
        <form className="newsletter-form" onSubmit={submitNewsletter}>
          <label htmlFor="newsletter-email">بريدك الإلكتروني</label>
          <div><input id="newsletter-email" type="email" value={newsletter} onChange={(event) => setNewsletter(event.target.value)} placeholder="name@example.com" required /><button type="submit" aria-label="الاشتراك"><Icon name="arrow" /></button></div>
          <small>{newsletterState || "هذا نموذج تجريبي؛ لا يتم حفظ بريدك أو إرساله."}</small>
        </form>
      </section>

      <footer className="site-footer">
        <div className="footer-top"><a className="brand footer-brand" href="#top"><span className="brand-mark">ر</span><span>رِواق<small>بيتٌ على مهل</small></span></a><p>تفاصيل تصنع سكينة المكان.</p><a href="#top" className="back-top">العودة للأعلى ↑</a></div>
        <div className="footer-bottom"><span>© ٢٠٢٦ رِواق · متجر تجريبي ببيانات اصطناعية</span><span>الأسعار بالريال السعودي · الدفع غير متاح في هذه النسخة</span><span>صُنع بهدوء</span></div>
      </footer>

      {cartOpen && <div className="drawer-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div className="drawer-header"><div><span className="eyebrow">اختياراتك</span><h2 id="cart-title">حقيبة رِواق <small>({cartCount})</small></h2></div><button className="icon-button" aria-label="إغلاق السلة" onClick={() => setCartOpen(false)}><Icon name="close" /></button></div>
          {cartItems.length ? <>
            <div className="drawer-items">{cartItems.map((product) => <div className="drawer-item" key={product.id}><img src={product.image} alt="" /><div className="drawer-item-info"><strong>{product.name}</strong><span>{product.price} ر.س</span><div className="quantity-control"><button aria-label="تقليل الكمية" onClick={() => changeQuantity(product.id, -1)}><Icon name="minus" size={14} /></button><span>{cart[product.id]}</span><button aria-label="زيادة الكمية" onClick={() => changeQuantity(product.id, 1)}><Icon name="plus" size={14} /></button></div></div><button className="remove-item" onClick={() => setCart((current) => { const next = { ...current }; delete next[product.id]; return next; })}>حذف</button></div>)}</div>
            <div className="drawer-summary"><div><span>المجموع</span><strong>{total} ر.س</strong></div><p>هذه تجربة تجريبية. لا يوجد دفع أو إنشاء طلب حقيقي.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>متابعة التسوق</button></div>
          </> : <div className="empty-cart"><div className="empty-bag"><Icon name="bag" size={28} /></div><h3>حقيبتك تنتظر شيئًا مميزًا</h3><p>تصفحي القطع التي اختيرت لتعيش معك.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>اكتشفي القطع</button></div>}
        </aside>
      </div>}
      {accountOpen && <div className="drawer-layer account-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountOpen(false); }}><section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title"><button className="icon-button account-close" aria-label="إغلاق" onClick={() => setAccountOpen(false)}><Icon name="close" /></button><div className="empty-bag"><Icon name="user" size={28} /></div><span className="eyebrow">أهلًا بك في رِواق</span><h2 id="account-title">مساحتك في رِواق</h2><p>سجّل الدخول لمتابعة طلباتك وإدارة قائمة الأمنيات، أو أنشئ حسابًا جديدًا.</p><a className="button button-dark" href="/account">دخول إلى حسابي</a><a className="text-link" href="/register">إنشاء حساب جديد</a></section></div>}
    </main>
  );
}
