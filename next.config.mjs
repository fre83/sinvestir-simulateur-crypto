/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dev uniquement : autorise le chargement des ressources Next (JS, HMR) quand on
  // ouvre l'app depuis un téléphone via l'IP locale. Sans ça, Next 16 bloque le JS
  // cross-origin et la page s'affiche mais n'est pas interactive. Sans effet en prod.
  allowedDevOrigins: ["192.168.10.64", "192.168.10.118", "192.168.10.*"],

  // Autorise l'intégration en iframe de la route /embed sur le WordPress S'investir.
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self' https://*.sinvestir.fr https://sinvestir.fr",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
