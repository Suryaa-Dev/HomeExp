import { Routes, Route } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Add from "./pages/Add";
import Expenses from "./pages/Expenses";
import BottomNav from "./Components/BottomNav";
import ExpenseDetail from "./pages/ExpenseDetail";
import Dashboard from "./pages/Dashboard";


function App() {
  const location = useLocation();

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col bg-gray-50">

      <div className="flex-1 p-4 pb-20 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/add" element={<Add />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/expense/:id" element={<ExpenseDetail />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  );
}

export default App;