import { createContext, useContext, useState, useEffect, useRef } from "react";
import { ref, push, set, remove, onValue, off } from "firebase/database";
import { rtdb } from "../firebase";
import { useAuth } from "./AuthContext";
import { useTransactions } from "./TransactionContext";

const RecurringContext = createContext();

export function useRecurring() {
  return useContext(RecurringContext);
}

export function RecurringProvider({ children }) {
  const { user } = useAuth();
  const { addTransaction } = useTransactions();
  const [recurring, setRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  // Ensure we only auto-process once per session login
  const processedRef = useRef(false);

  useEffect(() => {
    if (!user) {
      setRecurring([]);
      setLoading(false);
      processedRef.current = false;
      return;
    }

    const recRef = ref(rtdb, `users/${user.uid}/recurring`);

    const unsubscribe = onValue(recRef, (snapshot) => {
      const data = snapshot.val();
      const list = data
        ? Object.entries(data).map(([key, val]) => ({ id: key, ...val }))
        : [];
      setRecurring(list);

      // Auto-process only once per session on initial data load
      if (!processedRef.current) {
        processedRef.current = true;
        autoProcess(list, user.uid);
      }

      setLoading(false);
    });

    return () => off(recRef, "value", unsubscribe);
  }, [user]);

  /**
   * For each recurring item whose dayOfMonth has passed this month
   * and hasn't been auto-deducted yet this month, create an expense
   * transaction and mark it as processed.
   */
  const autoProcess = async (list, uid) => {
    const today = new Date();
    const currentDay = today.getDate();
    // Key: "YYYY-MM"
    const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

    for (const item of list) {
      const due = Number(item.dayOfMonth);
      if (currentDay >= due && item.lastProcessed !== monthKey) {
        // Create the expense transaction on the correct due date of this month
        const dueDate = new Date(today.getFullYear(), today.getMonth(), due);
        await addTransaction({
          type: "expense",
          title: item.name,
          amount: Number(item.amount),
          category: item.category || "Subscription",
          date: dueDate.toISOString().split("T")[0],
          note: `Auto-deducted recurring expense`,
        });

        // Mark as processed for this month
        const { id, ...rest } = item;
        const itemRef = ref(rtdb, `users/${uid}/recurring/${id}`);
        await set(itemRef, { ...rest, lastProcessed: monthKey });
      }
    }
  };

  const addRecurring = async (item) => {
    if (!user) return;
    const recRef = ref(rtdb, `users/${user.uid}/recurring`);
    await push(recRef, { ...item, lastProcessed: "" });
  };

  const deleteRecurring = async (id) => {
    if (!user) return;
    const itemRef = ref(rtdb, `users/${user.uid}/recurring/${id}`);
    await remove(itemRef);
  };

  return (
    <RecurringContext.Provider
      value={{ recurring, loading, addRecurring, deleteRecurring }}
    >
      {children}
    </RecurringContext.Provider>
  );
}
