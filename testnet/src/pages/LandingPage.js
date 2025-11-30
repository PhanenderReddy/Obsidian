import React from 'react';
import '../styles/LandingPage.css';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Challenges from '../components/Challenges';
import HowItWorks from '../components/HowItWorks';
import Stats from '../components/Stats';
import Testimonials from '../components/Testimonials';
import CTA from '../components/CTA';
import Footer from '../components/Footer';

const LandingPage = () => {
  return (
    <div className="landing-page">
      <Navigation />
      <Hero />
      <Features />
      <HowItWorks />
      <Challenges />
      <Stats />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
};

export default LandingPage;
