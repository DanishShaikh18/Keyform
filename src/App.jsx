import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Bag from './pages/Bag.jsx';
import Coupons from './pages/Coupons.jsx';
import Checkout from './pages/Checkout.jsx';
import Success from './pages/Success.jsx';

export default function App() {
  return (
    <ShopProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Catalogue />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ShopProvider>
  );
}
