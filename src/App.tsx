import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import NavigationBar from "./components/NavigationBar/NavigationBar";
import LoginPage from "./pages/LoginPage";
import ForumPage from "./pages/ForumPage";
import MarketplacePage from "./pages/MarketplacePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Contributor's Login Page */}
        <Route path="/login" element={<LoginPage />} />

        {/* Community Forum Route */}
        <Route path="/forum" element={<ForumPage />} />

        {/* Vendor Marketplace Route */}
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/vendors" element={<MarketplacePage />} />

        {/* Default / Home Route */}
        <Route
          path="/"
          element={
            <div style={{ minHeight: "100vh", background: "#ead8cc" }}>
              <NavigationBar />
            </div>
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
