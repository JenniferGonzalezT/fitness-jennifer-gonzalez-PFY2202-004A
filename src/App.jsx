import { Suspense } from 'react';
import { Routes, Route } from 'react-router';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Spinner from './components/Spinner';
import { rutasApp } from './routes/routes.config';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow">
        <Routes>
          {rutasApp.map(({ path, element }) => (
            <Route
              key={path}
              path={path}
              element={
                <Suspense fallback={<Spinner mensaje="Cargando vista..." />}>
                  {element}
                </Suspense>
              }
            />
          ))}
        </Routes>
      </main>
      
      <Footer />
    </div>
  );
}
