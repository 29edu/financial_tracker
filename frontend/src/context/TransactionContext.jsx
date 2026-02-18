import { createContext, useContext, useState, useEffect } from "react";
import { ref, push, set, remove, onValue, off } from "firebase/database";
import { rtdb } from "../firebase";
import { useAuth } from "./AuthContext";

const TransactionContext = createContext();

export function TransactionProvider({ children }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Listen to the current user's transactions in RTDB
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const txRef = ref(rtdb, `users/${user.uid}/transactions`);

    const unsubscribe = onValue(txRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([key, val]) => ({
          id: key,
          ...val,
        }));
        // Sort newest first
        list.sort((a, b) => new Date(b.date) - new Date(a.date));
        setTransactions(list);
      } else {
        setTransactions([]);
      }
      setLoading(false);
    });

    return () => off(txRef, "value", unsubscribe);
  }, [user]);

  const addTransaction = async (transaction) => {
    if (!user) return;
    const txRef = ref(rtdb, `users/${user.uid}/transactions`);
    await push(txRef, transaction);
  };

  const editTransaction = async (id, updated) => {
    if (!user) return;
    const txRef = ref(rtdb, `users/${user.uid}/transactions/${id}`);
    await set(txRef, updated);
  };

  const deleteTransaction = async (id) => {
    if (!user) return;
    const txRef = ref(rtdb, `users/${user.uid}/transactions/${id}`);
    await remove(txRef);
  };

  const totalIncome = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const balance = totalIncome - totalExpense;

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        loading,
        addTransaction,
        editTransaction,
        deleteTransaction,
        totalIncome,
        totalExpense,
        balance,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  return useContext(TransactionContext);
}
