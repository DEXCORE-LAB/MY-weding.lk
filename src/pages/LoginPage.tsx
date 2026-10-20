
import BrandPanel from "../components/auth/BrandPanel";
import LoginForm from "../components/auth/LoginForm";
import "./LoginPage.css";

export default function LoginPage() {
  return (
    <main className="login-page">
      <div className="login-layout">
        <BrandPanel />
        <LoginForm />
      </div>
    </main>
  );
}
