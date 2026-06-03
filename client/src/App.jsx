import React, { createContext, useContext, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { usePlanner } from './hooks/usePlanner';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import BasketAccordion from './components/BasketAccordion';
import PlannerGrid from './components/PlannerGrid';
import { BASKETS } from './data/curriculum';

// ---- Planner Context ----
export const PlannerContext = createContext(null);
export function usePlannerContext() {
  return useContext(PlannerContext);
}

// ---- Views ----
function BasketView() {
  return (
    <div className="space-y-4 p-4">
      {BASKETS.map((basket) => (
        <BasketAccordion key={basket.id} basket={basket} />
      ))}
    </div>
  );
}

function PlannerView() {
  return (
    <div className="p-4">
      <PlannerGrid />
    </div>
  );
}

// ---- Layout ----
function Layout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gray-50">{children}</main>
      </div>
    </div>
  );
}

// ---- App Root ----
export default function App() {
  const planner = usePlanner();

  return (
    <PlannerContext.Provider value={planner}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<BasketView />} />
            <Route path="/planner" element={<PlannerView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </PlannerContext.Provider>
  );
}
