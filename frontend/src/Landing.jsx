import React from 'react'

export default function Landing({ onGetStarted }) {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brand}>
          <span style={styles.logoDot} />
          <span style={styles.logoText}>Chemical Equipment Analyzer</span>
        </div>
        <button type="button" style={styles.headerCta} onClick={onGetStarted}>
          Get started
        </button>
      </header>

      <main style={styles.main}>
        {/* Hero Section */}
        <section style={styles.hero}>
          <h1 style={styles.heroTitle}>
            Open CSV File and Analyze Equipment Data for Free
          </h1>
          <p style={styles.heroSubtitle}>
            View CSV files for data analysis quickly. Unlock valuable insights with ease!
          </p>
          <button type="button" style={styles.heroCta} onClick={onGetStarted}>
            Try For Free
          </button>
        </section>

        {/* Features Section */}
        <section style={styles.features}>
          <div style={styles.feature}>
            <div style={styles.featureIcon}>⚡</div>
            <h3 style={styles.featureTitle}>Time Savings</h3>
            <p style={styles.featureText}>
              Accelerate your workflow with lightning-fast CSV analysis. Our platform processes large CSV files within seconds—saving you hours of manual work and enabling you to focus on insights instead of spreadsheets.
            </p>
          </div>

          <div style={styles.feature}>
            <div style={styles.featureIcon}>✓</div>
            <h3 style={styles.featureTitle}>Accurate Findings</h3>
            <p style={styles.featureText}>
              Make confident decisions backed by intelligent, precise data analysis. Leverage advanced algorithms that minimize errors and deliver highly accurate results.
            </p>
          </div>

          <div style={styles.feature}>
            <div style={styles.featureIcon}>🎯</div>
            <h3 style={styles.featureTitle}>Easy Navigation</h3>
            <p style={styles.featureText}>
              Work smarter with an intuitive, user-friendly interface designed for all skill levels. From quick uploads to seamless browsing, our clean and modern platform makes working with CSV files incredibly simple.
            </p>
          </div>
        </section>

        {/* How It Works Section */}
        <section style={styles.howItWorks}>
          <h2 style={styles.sectionTitle}>How it works</h2>
          <div style={styles.steps}>
            <div style={styles.step}>
              <div style={styles.stepNumber}>1</div>
              <h3 style={styles.stepTitle}>Uploading CSV File Format</h3>
              <p style={styles.stepText}>
                Simply select and upload your CSV file. Our platform accepts all standard formats.
              </p>
            </div>

            <div style={styles.step}>
              <div style={styles.stepNumber}>2</div>
              <h3 style={styles.stepTitle}>Waiting for Analysis</h3>
              <p style={styles.stepText}>
                The system works quickly to understand your data. Sit back and wait briefly.
              </p>
            </div>

            <div style={styles.step}>
              <div style={styles.stepNumber}>3</div>
              <h3 style={styles.stepTitle}>Analyzing data easily</h3>
              <p style={styles.stepText}>
                Interactively analyze data. Discover patterns and trends with ease through visual dashboards and statistics.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section style={styles.ctaSection}>
          <h2 style={styles.ctaTitle}>Ready to analyze your equipment data?</h2>
          <p style={styles.ctaSubtitle}>
            Get started in seconds. No credit card required.
          </p>
          <button type="button" style={styles.ctaButton} onClick={onGetStarted}>
            Get Started Free
          </button>
        </section>
      </main>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#0f172a',
    color: '#f1f5f9',
  },
  header: {
    height: 64,
    padding: '0 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#1e293b',
    borderBottom: '1px solid #334155',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 8 },
  logoDot: {
    width: 22,
    height: 22,
    borderRadius: '999px',
    background: 'linear-gradient(135deg, #6366f1, #22c55e)',
  },
  logoText: { fontSize: 16, fontWeight: 700, color: '#f1f5f9' },
  headerCta: {
    padding: '8px 16px',
    borderRadius: 999,
    border: '1px solid #475569',
    background: '#1e293b',
    fontSize: 14,
    fontWeight: 600,
    color: '#f1f5f9',
    cursor: 'pointer',
  },
  main: {
    flex: 1,
    padding: '64px 32px',
    maxWidth: 1200,
    width: '100%',
    margin: '0 auto',
  },
  hero: {
    textAlign: 'center',
    padding: '48px 0 64px',
    marginBottom: 64,
  },
  heroTitle: {
    margin: '0 0 16px',
    fontSize: 42,
    fontWeight: 700,
    lineHeight: 1.2,
    color: '#f1f5f9',
  },
  heroSubtitle: {
    margin: '0 0 32px',
    fontSize: 18,
    color: '#94a3b8',
    maxWidth: 600,
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  heroCta: {
    padding: '14px 28px',
    borderRadius: 999,
    border: 'none',
    background: '#6366f1',
    color: 'white',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 32,
    marginBottom: 80,
  },
  feature: {
    textAlign: 'center',
    padding: '24px',
    borderRadius: 16,
    background: '#1e293b',
    border: '1px solid #334155',
  },
  featureIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  featureTitle: {
    margin: '0 0 12px',
    fontSize: 20,
    fontWeight: 700,
    color: '#f1f5f9',
  },
  featureText: {
    margin: 0,
    fontSize: 14,
    lineHeight: 1.6,
    color: '#94a3b8',
  },
  howItWorks: {
    marginBottom: 80,
  },
  sectionTitle: {
    margin: '0 0 48px',
    fontSize: 32,
    fontWeight: 700,
    textAlign: 'center',
    color: '#f1f5f9',
  },
  steps: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 32,
  },
  step: {
    textAlign: 'center',
    padding: '24px',
  },
  stepNumber: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    background: '#6366f1',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 24,
    fontWeight: 700,
    margin: '0 auto 16px',
  },
  stepTitle: {
    margin: '0 0 12px',
    fontSize: 18,
    fontWeight: 700,
    color: '#f1f5f9',
  },
  stepText: {
    margin: 0,
    fontSize: 14,
    lineHeight: 1.6,
    color: '#94a3b8',
  },
  ctaSection: {
    textAlign: 'center',
    padding: '64px 32px',
    borderRadius: 20,
    background: '#1e293b',
    border: '1px solid #334155',
  },
  ctaTitle: {
    margin: '0 0 12px',
    fontSize: 28,
    fontWeight: 700,
    color: '#f1f5f9',
  },
  ctaSubtitle: {
    margin: '0 0 24px',
    fontSize: 16,
    color: '#94a3b8',
  },
  ctaButton: {
    padding: '14px 28px',
    borderRadius: 999,
    border: 'none',
    background: '#6366f1',
    color: 'white',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
  },
}
