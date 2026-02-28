function ViewPaymentModal({ payment, onClose }) {
  const balance =
    payment.totalOutstanding - payment.paidAmount;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
      <div className="bg-white p-6 w-[500px] rounded shadow-lg">
        <h2 className="text-xl font-bold mb-4">
          Payment Details
        </h2>

        <p><b>Supplier:</b> {payment.supplier}</p>

        <div className="mt-3">
          <b>Bills:</b>
          {payment.bills.map((bill) => (
            <p key={bill.id}>
              Bill {bill.id} - ₹{bill.amount}
            </p>
          ))}
        </div>

        <p className="mt-2">
          <b>Total:</b> ₹{payment.totalOutstanding}
        </p>
        <p>
          <b>Paid:</b> ₹{payment.paidAmount}
        </p>
        <p>
          <b>Balance:</b> ₹{balance}
        </p>

        <button
          className="bg-blue-600 text-white px-4 py-2 rounded mt-4"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default ViewPaymentModal;