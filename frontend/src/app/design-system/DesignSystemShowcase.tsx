/**
 * Legacy Design System Showcase
 * Demonstrates all design system components and tokens
 */

import React from 'react';
import { motion } from 'motion/react';
import { Text, Display, Heading, Body, Meta, useLegacyTheme, useTokens } from './index';

export function DesignSystemShowcase() {
  const { mode, toggleTheme } = useLegacyTheme();
  const tokens = useTokens();

  return (
    <div style={{
      background: 'var(--legacy-surface-base)',
      minHeight: '100vh',
      padding: 'var(--legacy-spacing-2xl)',
    }}>
      {/* Header */}
      <div style={{ 
        marginBottom: 'var(--legacy-spacing-3xl)',
        textAlign: 'center',
      }}>
        <Display size="2xl" animated delay={0}>
          Legacy Design System
        </Display>
        <Body size="lg" color="secondary" style={{ marginTop: 'var(--legacy-spacing-md)' }}>
          Neuromorphic Soft-UI meets Neuropunk Precision
        </Body>
        
        <button
          onClick={toggleTheme}
          style={{
            marginTop: 'var(--legacy-spacing-lg)',
            padding: '12px 24px',
            background: 'var(--legacy-accent-glow)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--legacy-radius-lg)',
            boxShadow: 'var(--legacy-shadow-z1)',
            cursor: 'pointer',
            fontFamily: 'var(--legacy-font-body)',
            fontSize: 'var(--legacy-text-body-md)',
            transition: 'all var(--legacy-duration-base) var(--legacy-ease-legacy)',
          }}
        >
          Toggle Theme (Current: {mode})
        </button>
      </div>

      {/* Typography Scale */}
      <section style={{ marginBottom: 'var(--legacy-spacing-2xl)' }}>
        <Heading level={2} animated delay={100}>
          Typography Scale
        </Heading>
        
        <div style={{
          marginTop: 'var(--legacy-spacing-lg)',
          padding: 'var(--legacy-spacing-xl)',
          background: 'var(--legacy-surface-elevated)',
          borderRadius: 'var(--legacy-radius-xl)',
          boxShadow: 'var(--legacy-shadow-z1)',
        }}>
          <Display size="2xl" animated delay={200}>Display 2XL - Editorial Serif</Display>
          <Display size="xl" animated delay={250}>Display XL - Hero Headlines</Display>
          <Display size="lg" animated delay={300}>Display LG - Section Headers</Display>
          
          <div style={{ height: 'var(--legacy-spacing-lg)' }} />
          
          <Heading level={1} animated delay={350}>Heading XL - H1</Heading>
          <Heading level={2} animated delay={400}>Heading LG - H2</Heading>
          <Heading level={3} animated delay={450}>Heading MD - H3</Heading>
          <Heading level={4} animated delay={500}>Heading SM - H4</Heading>
          <Heading level={5} animated delay={550}>Heading XS - H5</Heading>
          
          <div style={{ height: 'var(--legacy-spacing-lg)' }} />
          
          <Body size="lg">Body LG - Lead paragraph text with generous line height</Body>
          <Body size="md">Body MD - Default body text for comfortable reading</Body>
          <Body size="sm">Body SM - Smaller text for secondary information</Body>
          <Body size="xs">Body XS - Captions and fine print</Body>
          
          <div style={{ height: 'var(--legacy-spacing-md)' }} />
          
          <Meta size="lg">Meta LG - Metadata text</Meta>
          <br />
          <Meta size="md">Meta MD - Timestamps and labels</Meta>
          <br />
          <Meta size="sm">Meta SM - Legal and fine print</Meta>
        </div>
      </section>

      {/* Spacing Scale */}
      <section style={{ marginBottom: 'var(--legacy-spacing-2xl)' }}>
        <Heading level={2} animated delay={100}>
          Spacing Scale (8pt Grid)
        </Heading>
        
        <div style={{
          marginTop: 'var(--legacy-spacing-lg)',
          padding: 'var(--legacy-spacing-xl)',
          background: 'var(--legacy-surface-elevated)',
          borderRadius: 'var(--legacy-radius-xl)',
          boxShadow: 'var(--legacy-shadow-z1)',
        }}>
          {Object.entries(tokens.spacing).map(([key, value]) => (
            <div key={key} style={{ 
              marginBottom: 'var(--legacy-spacing-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--legacy-spacing-md)',
            }}>
              <Meta size="md" style={{ minWidth: '100px', fontFamily: 'var(--legacy-font-mono)' }}>
                {key}:
              </Meta>
              <div style={{
                width: value,
                height: '24px',
                background: 'var(--legacy-accent-linear)',
                borderRadius: 'var(--legacy-radius-sm)',
              }} />
              <Meta size="sm">{value}</Meta>
            </div>
          ))}
        </div>
      </section>

      {/* Elevation System */}
      <section style={{ marginBottom: 'var(--legacy-spacing-2xl)' }}>
        <Heading level={2} animated delay={100}>
          Elevation System (z0 - z3)
        </Heading>
        
        <div style={{
          marginTop: 'var(--legacy-spacing-lg)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--legacy-spacing-lg)',
        }}>
          {['z0', 'z1', 'z2', 'z3', 'inset'].map((level) => (
            <motion.div
              key={level}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              style={{
                padding: 'var(--legacy-spacing-lg)',
                background: level === 'inset' ? 'var(--legacy-surface-inset)' : 'var(--legacy-surface-base)',
                borderRadius: 'var(--legacy-radius-lg)',
                boxShadow: `var(--legacy-shadow-${level})`,
                textAlign: 'center',
              }}
            >
              <Heading level={4}>{level.toUpperCase()}</Heading>
              <Meta size="sm" style={{ display: 'block', marginTop: 'var(--legacy-spacing-sm)' }}>
                {tokens.elevation[level as keyof typeof tokens.elevation]?.description || 'Pressed state'}
              </Meta>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Color Palette */}
      <section style={{ marginBottom: 'var(--legacy-spacing-2xl)' }}>
        <Heading level={2} animated delay={100}>
          Color Palette
        </Heading>
        
        {/* Surface Colors */}
        <div style={{ marginTop: 'var(--legacy-spacing-lg)' }}>
          <Heading level={4}>Surface</Heading>
          <div style={{ display: 'flex', gap: 'var(--legacy-spacing-md)', marginTop: 'var(--legacy-spacing-md)' }}>
            {Object.entries(tokens.colors.surface).map(([key, value]) => (
              <div key={key} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{
                  width: '100%',
                  height: '100px',
                  background: value,
                  borderRadius: 'var(--legacy-radius-lg)',
                  boxShadow: 'var(--legacy-shadow-z1)',
                  marginBottom: 'var(--legacy-spacing-sm)',
                }} />
                <Meta size="sm">{key}</Meta>
                <br />
                <Meta size="sm" style={{ fontFamily: 'var(--legacy-font-mono)', opacity: 0.7 }}>
                  {value}
                </Meta>
              </div>
            ))}
          </div>
        </div>

        {/* Ink Colors */}
        <div style={{ marginTop: 'var(--legacy-spacing-xl)' }}>
          <Heading level={4}>Ink</Heading>
          <div style={{ display: 'flex', gap: 'var(--legacy-spacing-md)', marginTop: 'var(--legacy-spacing-md)' }}>
            {Object.entries(tokens.colors.ink).map(([key, value]) => (
              <div key={key} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{
                  width: '100%',
                  height: '100px',
                  background: value,
                  borderRadius: 'var(--legacy-radius-lg)',
                  boxShadow: 'var(--legacy-shadow-z1)',
                  marginBottom: 'var(--legacy-spacing-sm)',
                }} />
                <Meta size="sm">{key}</Meta>
                <br />
                <Meta size="sm" style={{ fontFamily: 'var(--legacy-font-mono)', opacity: 0.7 }}>
                  {value}
                </Meta>
              </div>
            ))}
          </div>
        </div>

        {/* Accent Colors */}
        <div style={{ marginTop: 'var(--legacy-spacing-xl)' }}>
          <Heading level={4}>Accent</Heading>
          <div style={{ display: 'flex', gap: 'var(--legacy-spacing-md)', marginTop: 'var(--legacy-spacing-md)' }}>
            {Object.entries(tokens.colors.accent).map(([key, value]) => (
              <div key={key} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{
                  width: '100%',
                  height: '100px',
                  background: value,
                  borderRadius: 'var(--legacy-radius-lg)',
                  boxShadow: 'var(--legacy-shadow-z1)',
                  marginBottom: 'var(--legacy-spacing-sm)',
                }} />
                <Meta size="sm">{key}</Meta>
                <br />
                <Meta size="sm" style={{ fontFamily: 'var(--legacy-font-mono)', opacity: 0.7 }}>
                  {value}
                </Meta>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Motion Examples */}
      <section style={{ marginBottom: 'var(--legacy-spacing-2xl)' }}>
        <Heading level={2} animated delay={100}>
          Motion & Micro-interactions
        </Heading>
        
        <div style={{
          marginTop: 'var(--legacy-spacing-lg)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 'var(--legacy-spacing-lg)',
        }}>
          {/* Soft Press */}
          <motion.div
            whileTap={{ scale: 0.98, boxShadow: 'var(--legacy-shadow-inset)' }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            style={{
              padding: 'var(--legacy-spacing-xl)',
              background: 'var(--legacy-surface-base)',
              borderRadius: 'var(--legacy-radius-xl)',
              boxShadow: 'var(--legacy-shadow-z1)',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            <Heading level={4}>Soft Press</Heading>
            <Meta size="sm">Click me</Meta>
          </motion.div>

          {/* Hover Elevation */}
          <motion.div
            whileHover={{ 
              y: -8, 
              boxShadow: 'var(--legacy-shadow-z2)',
              scale: 1.02,
            }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            style={{
              padding: 'var(--legacy-spacing-xl)',
              background: 'var(--legacy-surface-base)',
              borderRadius: 'var(--legacy-radius-xl)',
              boxShadow: 'var(--legacy-shadow-z1)',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            <Heading level={4}>Hover Elevation</Heading>
            <Meta size="sm">Hover over me</Meta>
          </motion.div>

          {/* Restrained Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.8, 
              ease: [0.4, 0, 0.2, 1],
              repeat: Infinity,
              repeatDelay: 2,
            }}
            style={{
              padding: 'var(--legacy-spacing-xl)',
              background: 'var(--legacy-surface-base)',
              borderRadius: 'var(--legacy-radius-xl)',
              boxShadow: 'var(--legacy-shadow-z1)',
              textAlign: 'center',
            }}
          >
            <Heading level={4}>Restrained Reveal</Heading>
            <Meta size="sm">Watch the animation</Meta>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        marginTop: 'var(--legacy-spacing-3xl)',
        padding: 'var(--legacy-spacing-xl)',
        textAlign: 'center',
        borderTop: '1px solid var(--legacy-ink-tertiary)',
      }}>
        <Meta size="md">
          Legacy Design System • Timeless Love • {new Date().getFullYear()}
        </Meta>
      </footer>
    </div>
  );
}
