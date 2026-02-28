function PaymentTable({ payments, onRowClick }) {
  return (
    <table className="w-full bg-white shadow-md">
      <thead className="bg-gray-200">
        <tr>
          <th className="p-2">Supplier</th>
          <th>Total</th>
          <th>Paid</th>
          <th>Type</th>
        </tr>
      </thead>
      <tbody>
        {payments.length === 0 ? (
          <tr>
            <td colSpan="4" className="text-center p-4">
              No Records
            </td>
          </tr>
        ) : (
          payments.map((item) => (
            <tr
              key={item.id}
              className="text-center cursor-pointer hover:bg-gray-100"
              onClick={() => onRowClick(item)}
            >
              <td className="p-2">{item.supplier}</td>
              <td>{item.totalOutstanding}</td>
              <td>{item.paidAmount}</td>
              <td>{item.paymentType}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

export default PaymentTable;