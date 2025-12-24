/**
 * OpenAPI TypeScript Type Generation Script
 *
 * Generates TypeScript types from the backend's OpenAPI specification.
 * Run this script before building the frontend to ensure type alignment.
 *
 * Usage:
 *   bun run generate:types
 */

import openapiTS from 'openapi-typescript';
import fs from 'fs';
import path from 'path';

const BACKEND_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8000';
const OPENAPI_URL = `${BACKEND_URL}/openapi.json`;
const OUTPUT_FILE = path.join(__dirname, '../src/types/api.ts');

async function generateTypes() {
  console.log('🔧 Generating TypeScript types from OpenAPI spec...');
  console.log(`📡 Fetching from: ${OPENAPI_URL}`);

  try {
    // Generate types from OpenAPI spec
    const output = await openapiTS(OPENAPI_URL, {
      exportType: true,
      transform(schemaObject) {
        // Custom transformations can go here
        return schemaObject;
      },
    });

    // Ensure output directory exists
    const outputDir = path.dirname(OUTPUT_FILE);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write generated types to file
    fs.writeFileSync(OUTPUT_FILE, output);

    console.log(`✅ Types generated successfully at: ${OUTPUT_FILE}`);
    console.log('📦 Types are ready to be imported in your services.');
  } catch (error) {
    console.error('❌ Error generating types:', error);

    if ((error as any).code === 'ECONNREFUSED') {
      console.error('\n⚠️  Backend server is not running!');
      console.error(`   Please start the backend at ${BACKEND_URL} and try again.`);
      console.error('   Or set VITE_API_BASE_URL to the correct backend URL.\n');
    }

    process.exit(1);
  }
}

generateTypes();
