/**
 * Legacy Design System - Verification Script
 * Run this in browser console to verify design system is working
 */

export function verifyDesignSystem() {
  console.log('🔍 Verifying Legacy Design System...\n');
  
  const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
  };

  // Helper to test CSS variable
  function testCSSVar(varName: string, expectedPattern?: RegExp): boolean {
    const value = getComputedStyle(document.documentElement).getPropertyValue(varName);
    const exists = value && value.trim() !== '';
    
    if (!exists) {
      console.error(`❌ Missing CSS variable: ${varName}`);
      results.failed++;
      return false;
    }
    
    if (expectedPattern && !expectedPattern.test(value)) {
      console.warn(`⚠️ Unexpected value for ${varName}: ${value}`);
      results.warnings++;
      return false;
    }
    
    console.log(`✅ ${varName}: ${value}`);
    results.passed++;
    return true;
  }

  // Test Spacing Tokens
  console.log('\n📏 Testing Spacing Tokens:');
  testCSSVar('--legacy-spacing-xs', /4px/);
  testCSSVar('--legacy-spacing-sm', /8px/);
  testCSSVar('--legacy-spacing-md', /12px/);
  testCSSVar('--legacy-spacing-lg', /16px/);
  testCSSVar('--legacy-spacing-xl', /24px/);
  testCSSVar('--legacy-spacing-2xl', /32px/);
  testCSSVar('--legacy-spacing-3xl', /48px/);
  testCSSVar('--legacy-spacing-4xl', /64px/);

  // Test Typography Tokens
  console.log('\n📝 Testing Typography Tokens:');
  testCSSVar('--legacy-font-display');
  testCSSVar('--legacy-font-body');
  testCSSVar('--legacy-text-display-md', /60px/);
  testCSSVar('--legacy-text-content-md', /18px/);
  testCSSVar('--legacy-text-meta-md', /13px/);
  testCSSVar('--legacy-weight-regular', /400/);
  testCSSVar('--legacy-weight-semibold', /600/);
  testCSSVar('--legacy-leading-relaxed', /1\.6/);

  // Test Elevation Tokens
  console.log('\n🌓 Testing Elevation Tokens:');
  testCSSVar('--legacy-shadow-flat', /none/);
  testCSSVar('--legacy-shadow-paper');
  testCSSVar('--legacy-shadow-hover');
  testCSSVar('--legacy-shadow-active');
  testCSSVar('--legacy-shadow-modal');

  // Test Color Tokens
  console.log('\n🎨 Testing Color Tokens:');
  testCSSVar('--legacy-surface-paper', /#ffffff/i);
  testCSSVar('--legacy-surface-warm', /#fafaf9/i);
  testCSSVar('--legacy-text-primary', /#18181b/i);
  testCSSVar('--legacy-text-secondary', /#71717a/i);
  testCSSVar('--legacy-accent-warm', /#f59e0b/i);
  testCSSVar('--legacy-accent-sage', /#84cc16/i);

  // Test Motion Tokens
  console.log('\n🎬 Testing Motion Tokens:');
  testCSSVar('--legacy-duration-base', /300ms/);
  testCSSVar('--legacy-duration-slow', /500ms/);
  testCSSVar('--legacy-ease-standard');

  // Test Radius Tokens
  console.log('\n📐 Testing Radius Tokens:');
  testCSSVar('--legacy-radius-lg', /12px/);
  testCSSVar('--legacy-radius-xl', /16px/);

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Verification Summary:');
  console.log('='.repeat(50));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`⚠️ Warnings: ${results.warnings}`);
  console.log('='.repeat(50));

  if (results.failed === 0) {
    console.log('\n🎉 All checks passed! Design system is working correctly.');
    return true;
  } else {
    console.error('\n❌ Some checks failed. Please review the errors above.');
    return false;
  }
}

// Auto-run in browser console
if (typeof window !== 'undefined') {
  (window as any).verifyDesignSystem = verifyDesignSystem;
  console.log('💡 Run verifyDesignSystem() in console to test the design system');
}
