import "./tailwind.css";

export const metadata = {
  title: "ShopMart Admin",
  description: "ShopMart store management workspace",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
