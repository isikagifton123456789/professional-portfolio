import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css'
import Experience from './pages/Experience'
import Home from './pages/Home'
import Project from './pages/Project'
import Admin from './pages/Admin'


function App() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const motionAllowed = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
    const cursor = cursorRef.current;
    if (!motionAllowed || !cursor) return;

    const moveCursor = (event) => {
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
      cursor.style.opacity = '1';
    };
    const hideCursor = () => {
      cursor.style.opacity = '0';
    };
    const updateTarget = (event) => {
      cursor.classList.toggle('cursor-fx-active', Boolean(event.target.closest('a, button, [role="button"]')));
    };

    document.addEventListener('pointermove', moveCursor, { passive: true });
    document.addEventListener('pointerover', updateTarget);
    document.addEventListener('pointerout', updateTarget);
    document.addEventListener('pointerleave', hideCursor);

    return () => {
      document.removeEventListener('pointermove', moveCursor);
      document.removeEventListener('pointerover', updateTarget);
      document.removeEventListener('pointerout', updateTarget);
      document.removeEventListener('pointerleave', hideCursor);
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <div ref={cursorRef} className="cursor-fx" aria-hidden="true" />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/project" element={<Project />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;
