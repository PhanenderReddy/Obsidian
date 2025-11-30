import React from 'react';
import '../styles/CTA.css';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CTA = () => {
  return (
    <section className="cta">
      <div className="cta-container">
        <h2>Ready to Become a Funded Trader?</h2>
        <p>Start your trading journey today. Take the challenge and unlock your funding.</p>
        <div className="cta-buttons">
          <Link to="/login" className="btn btn-primary large">
            Start Your Challenge <ArrowRight size={20} />
          </Link>
          <button className="btn btn-secondary large">
            Schedule a Call
          </button>
        </div>
      </div>
    </section>
  );
};

export default CTA;
