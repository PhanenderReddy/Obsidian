import React from 'react';
import '../styles/Testimonials.css';
import { Star } from 'lucide-react';

const Testimonials = () => {
  const testimonials = [
    {
      name: 'John Smith',
      role: 'Funded Trader',
      image: '👨‍💼',
      text: 'I passed the exam in just 2 weeks! The platform is intuitive and the challenges are realistic. Now trading with a funded account.',
      rating: 5
    },
    {
      name: 'Sarah Johnson',
      role: 'Trading Student',
      image: '👩‍💼',
      text: 'Best way to prove your trading skills. The simulator is incredibly realistic and helped me develop a solid trading strategy.',
      rating: 5
    },
    {
      name: 'Mike Chen',
      role: 'Professional Trader',
      image: '👨‍💻',
      text: 'Impressed with the quality of execution and the detailed performance analytics. Highly recommended for aspiring traders.',
      rating: 5
    }
  ];

  return (
    <section className="testimonials">
      <div className="testimonials-container">
        <h2>What Our Traders Say</h2>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, idx) => (
            <div key={idx} className="testimonial-card">
              <div className="testimonial-stars">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} size={18} fill="currentColor" />
                ))}
              </div>
              <p className="testimonial-text">"{testimonial.text}"</p>
              <div className="testimonial-author">
                <div className="testimonial-avatar">{testimonial.image}</div>
                <div>
                  <div className="author-name">{testimonial.name}</div>
                  <div className="author-role">{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
