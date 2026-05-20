import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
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

  const [toast, setToast] = useState('');

  const [flashTime, setFlashTime] = useState({ h: 5, m: 23, s: 45 });

  // Save cart
  useEffect(() => {
    localStorage.setItem('nepalium-cart', JSON.stringify(cart));
  }, [cart]);

  // Save wishlist
  useEffect(() => {
    localStorage.setItem('nepalium-wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Flash sale timer
  useEffect(() => {
    const timer = setInterval(() => {
      setFlashTime(t => {
        let { h, m, s } = t;

        if (s > 0) s--;
        else if (m > 0) { m--; s = 59; }
        else if (h > 0) { h--; m = 59; s = 59; }

        return { h, m, s };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // ADD TO CART
  const addToCart = (product, quality = 'Standard') => {
    setCart(prev => {
      const existing = prev.find(
        item => item.id === product.id && item.selectedQuality === quality
      );

      if (existing) {
        return prev.map(item =>
          item.id === product.id && item.selectedQuality === quality
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prev, { ...product, quantity: 1, selectedQuality: quality }];
    });

    setToast('Added to cart: ' + product.name);
    setTimeout(() => setToast(''), 2000);
  };

  // WISHLIST
  const toggleWishlist = (id) => {
    setWishlist(prev => {
      const exists = prev.includes(id);
      const updated = exists
        ? prev.filter(i => i !== id)
        : [...prev, id];

      setToast(exists ? 'Removed from wishlist' : 'Added to wishlist');
      setTimeout(() => setToast(''), 1500);

      return updated;
    });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // NAVIGATION
  const navigate = (v, data) => {
    setView(v);

    if (data?.product) setSelectedProduct(data.product);

    window.scrollTo(0, 0);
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
    <div className="min-vh-100 d-flex flex-column">

      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onNavigate={navigate}
      />

      <main className="flex-grow-1">

        {/* HOME */}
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

        {/* SHOP */}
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

        {/* PRODUCT */}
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
            <h3 className="fw-bold mb-3">Shopping Cart ({cartCount})</h3>

            {cart.length === 0 ? (
              <p className="text-muted">Your cart is empty</p>
            ) : (
              cart.map((item, index) => (
                <div key={index} className="border rounded p-3 mb-2">
                  <div className="d-flex justify-content-between">
                    <div>
                      <b>{item.name}</b>
                      <div className="small text-muted">
                        {item.selectedQuality}
                      </div>
                    </div>

                    <div>
                      Rs. {item.price * item.quantity}
                    </div>
                  </div>

                  <div className="mt-2 d-flex gap-2 align-items-center">
                    <button
                      onClick={() =>
                        setCart(prev =>
                          prev.map((c, i) =>
                            i === index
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
                        setCart(prev =>
                          prev.map((c, i) =>
                            i === index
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
              ))
            )}

            <h4 className="mt-3">Total: Rs. {cartTotal}</h4>
          </div>
        )}

      </main>

      {/* TOAST */}
      {toast && (
        <div className="position-fixed bottom-0 end-0 m-3 bg-dark text-white p-2 rounded">
          {toast}
        </div>
      )}
    </div>
  );
}