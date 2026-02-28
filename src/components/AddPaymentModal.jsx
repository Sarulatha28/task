import { useState } from "react";
import suppliers from "../data/suppliers.json";

function AddPaymentModal({ onClose, payments, setPayments }) {
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [error, setError] = useState("");

  const staticBills = [
    { id: 1, amount: 5000 },
    { id: 2, amount: 3000 },
    { id: 3, amount: 2000 },
  ];

  const totalOutstanding = staticBills.reduce(
    (sum, bill) => sum + bill.amount,
    0
  );

  const handleSave = () => {
    if (!selectedSupplier) {
      setError("Select Supplier");
      return;
    }

    if (paidAmount > totalOutstanding) {
      setError("Cannot exceed outstanding amount");
      return;
    }

    const paymentType =
      paidAmount == totalOutstanding ? "Full" : "Partial";

    const newPayment = {
      id: Date.now(),
      supplier: selectedSupplier,
      bills: staticBills,
      totalOutstanding,
      paidAmount: Number(paidAmount),
      paymentType,
    };

    setPayments([...payments, newPayment]);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
      <div className="bg-white p-6 w-[600px] rounded shadow-lg">
        <h2 className="text-xl font-bold mb-4">Add Payment</h2>

        <select
          className="border p-2 w-full mb-4"
          onChange={(e) => setSelectedSupplier(e.target.value)}
        >
          <option value="">Select Supplier</option>
          {suppliers.map((sup) => (
            <option key={sup.id}>{sup.name}</option>
          ))}
        </select>

        <div className="bg-gray-100 p-4 mb-4">
          <h3 className="font-semibold mb-2">Bills</h3>
          {staticBills.map((bill) => (
            <p key={bill.id}>Bill {bill.id} - ₹{bill.amount}</p>
          ))}
          <p className="mt-2 font-bold">
            Total Outstanding: ₹{totalOutstanding}
          </p>
        </div>

        <input
          type="number"
          placeholder="Enter Amount"
          className="border p-2 w-full mb-2"
          onChange={(e) => setPaidAmount(e.target.value)}
        />

        {error && <p className="text-red-500">{error}</p>}

        <div className="flex justify-end gap-3 mt-4">
          <button
            className="bg-gray-400 px-4 py-2 rounded"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded"
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddPaymentModal;