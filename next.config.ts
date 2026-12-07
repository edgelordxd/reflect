import type { NextConfig } from 'next';

// Importing env here also validates every variable when the build starts.
import './src/env';

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
