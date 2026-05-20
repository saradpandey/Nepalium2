import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import {
  products,
  categories,
  nepalProvinces,
  districtsByProvince,
  sellers,
  getRelatedProducts
} from './data/products';

export default function App() {
  const [view, setView] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(products[0]);

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('nepalium-cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('nepalium-wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProvince, setSelectedProvince] = useState('All');
  const [showToast, setShowToast] = useState('');
  const [flashTime, setFlashTime] = useState({ h: 5, m: 23, s: 45 });
  const [authMode, setAuthMode] = useState('login');

  // Save cart
  useEffect(() => {
    localStorage.setItem('nepalium-cart', JSON.stringify(cart));
  }, [cart]);

  // Save wishlist
  useEffect(() => {
    localStorage.setItem('nepalium-wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Flash timer
  useEffect(() => {
    const timer = setInterval(() => {
      setFlashTime((t) => {
        let { h, m, s } = t;
        if (s > 0) s--;
        else if (m > 0) { m--; s = 59; }
        else if (h > 0) { h--; m = 59; s = 59; }
        return { h, m, s };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const addToCart = (product, quality = 'Standard') => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.selectedQuality === quality
      );

      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.selectedQuality === quality
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prev, { ...product, quantity: 1, selectedQuality: quality }];
    });

    setShowToast(`✓ Added to cart: ${product.name}`);
    setTimeout(() => setShowToast(''), 2500);
  };

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const isAdding = !prev.includes(id);
      const updated = isAdding
        ? [...prev, id]
        : prev.filter((i) => i !== id);

      setShowToast(isAdding ? '♥ Added to wishlist' : 'Removed from wishlist');
      setTimeout(() => setShowToast(''), 2000);

      return updated;
    });
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navigate = (v, data) => {
    setView(v);
    if (data?.product) setSelectedProduct(data.product);
    if (data?.category) setSelectedCategory(data.category);
    if (data?.province) setSelectedProvince(data.province);
    window.scrollTo(0, 0);
  };

  const handleSearch = () => {
    if (searchQuery.trim()) navigate('shop');
  };

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    navigate('product', { product });
  };

  const handleBuyNow = (product) => {
    addToCart(product);
    navigate('checkout');
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: '#fafafa' }}>
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onNavigate={navigate}
        onSearch={handleSearch}
      />

      <main className="flex-grow-1">
        {view === 'home' && (
          <HomePage
            products={products}
            categories={categories}
            flashTime={flashTime}
            onAddToCart={addToCart}
            onViewProduct={handleViewProduct}
            onToggleWishlist={toggleWishlist}
            wishlist={wishlist}
            onNavigate={navigate}
            onSelectCategory={setSelectedCategory}
            onSelectProvince={setSelectedProvince}
          />
        )}

        {view === 'shop' && (
          <ShopPage
            products={products}
            categories={categories}
            provinces={nepalProvinces}
            districtsByProvince={districtsByProvince}
            onAddToCart={addToCart}
            onViewProduct={handleViewProduct}
            onToggleWishlist={toggleWishlist}
            wishlist={wishlist}
            initialCategory={selectedCategory}
            initialProvince={selectedProvince}
            searchQuery={searchQuery}
          />
        )}

        {view === 'product' && (
          <ProductDetailPage
            product={selectedProduct}
            relatedProducts={getRelatedProducts(selectedProduct)}
            onAddToCart={addToCart}
            onBuyNow={handleBuyNow}
            onToggleWishlist={toggleWishlist}
            wishlist={wishlist}
            onViewProduct={handleViewProduct}
          />
        )}

        {/* CART */}
        {view === 'cart' && (
          <div className="container my-4">
            <h2 className="fw-bold mb-4">Shopping Cart ({cartCount} items)</h2>

            {cart.length === 0 ? (
              <div className="text-center py-5 bg-white rounded-4 border">
                <div className="display-1 mb-3 opacity-25">🛒</div>
                <h5>Your cart is empty</h5>
                <p className="text-muted mb-4">Add products from store</p>
                <button className="btn btn-primary" onClick={() => navigate('shop')}>
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="row g-4">
                <div className="col-lg-8">
                  <div className="bg-white rounded-4 border">
                    {cart.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className={`p-3 ${idx !== cart.length - 1 ? 'border-bottom' : ''}`}
                      >
                        <div className="d-flex gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="rounded-3"
                            style={{ width: 100, height: 100, objectFit: 'cover' }}
                          />

                          <div className="flex-grow-1">
                            <h6>{item.name}</h6>
                            <div className="text-muted small">
                              {item.selectedQuality} • {item.seller}
                            </div>

                            <div className="fw-bold text-success">
                              Rs. {item.price}
                            </div>

                            <div className="d-flex gap-2 mt-2">
                              <button
                                onClick={() =>
                                  setCart((prev) =>
                                    prev.map((c, i) =>
                                      i === idx
                                        ? { ...c, quantity: Math.max(1, c.quantity - 1) }
                                        : c
                                    )
                                  )
                                }
                              >
                                -
                              </button>

                              <span>{item.quantity}</span>

                              <button
                                onClick={() =>
                                  setCart((prev) =>
                                    prev.map((c, i) =>
                                      i === idx
                                        ? { ...c, quantity: c.quantity + 1 }
                                        : c
                                    )
                                  )
                                }
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-lg-4">
                  <div className="bg-white p-4 border rounded-4">
                    <h6>Order Summary</h6>
                    <div>Total: Rs. {cartTotal}</div>
                    <button
                      className="btn btn-primary w-100 mt-3"
                      onClick={() => navigate('checkout')}
                    >
                      Checkout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* LOGIN (shortened UI kept same logic) */}
        {view === 'login' && (
          <div className="container my-5 text-center">
            <h2>{authMode === 'login' ? 'Login' : 'Signup'}</h2>
            <button className="btn btn-primary" onClick={() => navigate('home')}>
              Back Home
            </button>
          </div>
        )}
      </main>

      {/* Toast */}
      {showToast && <div className="toast-nepal">{showToast}</div>}
    </div>
  );
}