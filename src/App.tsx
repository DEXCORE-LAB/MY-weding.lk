import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import ForumPage from "./pages/ForumPage";
import WeddingTasksPage from "./pages/WeddingTasksPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Wedding Tasks Page (Couple Dashboard) */}
        <Route path="/" element={<WeddingTasksPage />} />
        <Route path="/tasks" element={<WeddingTasksPage />} />

        {/* Community Forum Route */}
        <Route path="/forum" element={<ForumPage />} />

        {/* Contributor's Login Page */}
        <Route path="/login" element={<LoginPage />} />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
