
import "./BrandPanel.css";
import loginImage from "../../assets/images/auth/loginImage.png";

export default function BrandPanel() {

  return (
    
    <section className="brand-panel">

      <img 
      src={loginImage} 
      alt="Wedding"
      className="brand-image-placeholder"
       />

      <div className="brand-image-placeholder" />

      <div className="brand-overlay">
        <div className="brand-logo">
          <span className="brand-heart">♡</span>
          <span>Start My Wedding</span>
        </div>

        <div className="brand-copy">
          <h2>
            Plan beautifully. Celebrate
            <br />
            together.
          </h2>

          <p>
            Pick up right where you left off — vendors,
            budget and bookings, all in one place.
          </p>
        </div>
      </div>
    </section>
  );
}
