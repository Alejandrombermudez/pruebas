import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // El sitio estuvo en /preview antes del lanzamiento. Temporal (307) para que
  // los navegadores no la guarden, por si hay que volver atrás.
  async redirects() {
    return [{ source: "/preview", destination: "/", permanent: false }];
  },
};

export default nextConfig;
