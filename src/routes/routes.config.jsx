/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react';

const Home = lazy(() => import('../pages/Home'));
const DetalleEntrenamiento = lazy(() => import('../pages/DetalleEntrenamiento'));
const NotFound = lazy(() => import('../pages/NotFound'));

export const rutasApp = [
  { path: '/', element: <Home /> },
  { path: '/entrenamiento/:id', element: <DetalleEntrenamiento /> },
  { path: '*', element: <NotFound /> },
];
