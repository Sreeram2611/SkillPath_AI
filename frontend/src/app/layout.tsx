import './globals.css';

export const metadata = {
  title: 'SkillPath AI - AI-Powered Student Career Discovery & Skill Assessment Platform',
  description: 'Identify your strengths, uncover hidden talents, receive AI-driven career recommendations, and create personalized growth roadmaps.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased min-h-screen bg-radial-gradient-light text-slate-800 dark:bg-radial-gradient-dark dark:text-slate-100 transition-colors duration-300">
        {children}
      </body>
    </html>
  );
}
