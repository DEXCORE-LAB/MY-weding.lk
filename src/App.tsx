import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import NavigationBar from "./components/NavigationBar/NavigationBar";
import LoginPage from "./pages/LoginPage";
import ForumPage from "./pages/ForumPage";
import WeddingGalleryPage from "./pages/WeddingGalleryPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Contributor's Login Page */}
        <Route path="/login" element={<LoginPage />} />

        {/* Community Forum Route */}
        <Route path="/forum" element={<ForumPage />} />

        {/* Wedding Gallery Routes (Couple Dashboard - Wedding Gallery) */}
        <Route path="/gallery" element={<WeddingGalleryPage />} />
        <Route
          path="/gallery/add-review"
          element={<WeddingGalleryPage initialAddReviewOpen={true} />}
        />
        <Route
          path="/couple-dashboard/gallery"
          element={<WeddingGalleryPage />}
        />
        <Route
          path="/couple-dashboard/gallery/add-review"
          element={<WeddingGalleryPage initialAddReviewOpen={true} />}
        />
        <Route
          path="/wedding-gallery"
          element={<Navigate to="/gallery" replace />}
        />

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
