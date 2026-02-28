import { useState, useEffect } from "react";
import paymentsData from "./payments.json";

function DayBook() {
  const [isOn, setIsOn] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedType, setSelectedType] = useState("General");
  const [payments, setPayments] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [nextPaymentId, setNextPaymentId] = useState(21800);
  const [formData, setFormData] = useState({
    date: "",
    reference: "",
    type: "General",
    adjustingType: "Against Bills",
    source: "MSP (Cash)",
    amount: "",
    narration: "",
    project: "",
    site: "",
    costType: "Materials",
    vendor: "",
    paymentMode: "",
    chequeDetails: ""
  });

  // Load data from JSON on component mount
  useEffect(() => {
    setPayments(paymentsData.payments);
    setVendors(paymentsData.vendors);
    setNextPaymentId(paymentsData.nextPaymentId);
  }, []);

  const [showRightPanel, setShowRightPanel] = useState(false);
  const [bills, setBills] = useState([
    { id: 1, status: "Unpaid", type: "N/A", amount: 1279, isOn: false, authorization: false, hold: false },
    { id: 2, status: "Unpaid", type: "N/A", amount: 900, isOn: false, authorization: false, hold: false },
    { id: 3, status: "Unpaid", type: "N/A", amount: 1500, isOn: false, authorization: false, hold: false },
    { id: 4, status: "Unpaid", type: "N/A", amount: 2100, isOn: false, authorization: false, hold: false },
    { id: 5, status: "Unpaid", type: "N/A", amount: 500, isOn: false, authorization: false, hold: false },
  ]);
  const [billFilter, setBillFilter] = useState("Unpaid");
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [nextVoucher, setNextVoucher] = useState("");

  // Calculate totals
  const calculateTotals = () => {
    const totalPayments = payments.reduce((sum, payment) => sum + payment.payment, 0);
    const lastBalance = payments.length > 0 ? payments[payments.length - 1].balance : paymentsData.openingBalance;
    return {
      totalPayments,
      lastBalance
    };
  };

  const { totalPayments, lastBalance } = calculateTotals();

  // Update next voucher when payment ID changes
  useEffect(() => {
    const month = new Date().toLocaleString('default', { month: 'short' });
    const year = new Date().getFullYear().toString().slice(-2);
    setNextVoucher(`Cash-${month}-${nextPaymentId}`);
  }, [nextPaymentId]);

  const handleTypeChange = (type) => {
    setSelectedType(type);
    setFormData({ ...formData, type: type });
  };

  const handleVendorChange = (e) => {
    const vendorName = e.target.value;
    if (vendorName) {
      const vendor = vendors.find(v => v.name === vendorName);
      setSelectedVendor(vendor);
      if (vendor) {
        setFormData({
          ...formData,
          vendor: vendorName,
          source: vendor.source,
          costType: vendor.costType
        });
        // Update reference with vendor's payment ID pattern
        const month = new Date().toLocaleString('default', { month: 'short' });
        const year = new Date().getFullYear().toString().slice(-2);
        const sourcePrefix = vendor.source.includes("Cash") ? "Cash" : 
                           vendor.source.includes("Bank") ? "Bank" : 
                           vendor.source.includes("Cheque") ? "Cheque" : "Online";
        setNextVoucher(`${sourcePrefix}-${month}-${vendor.paymentId}`);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Update voucher when source changes
    if (name === "source") {
      const month = new Date().toLocaleString('default', { month: 'short' });
      const year = new Date().getFullYear().toString().slice(-2);
      const sourcePrefix = value.includes("Cash") ? "Cash" : 
                          value.includes("Bank") ? "Bank" : 
                          value.includes("Cheque") ? "Cheque" : "Online";
      setNextVoucher(`${sourcePrefix}-${month}-${nextPaymentId}`);
    }
  };

  const handleSavePayment = () => {
    // Validate required fields
    if (!formData.date || !formData.amount) {
      alert("Please fill in all required fields (Date and Amount)");
      return;
    }

    // Calculate new balance
    const lastPayment = payments[payments.length - 1];
    const previousBalance = lastPayment ? lastPayment.balance : paymentsData.openingBalance;
    const newBalance = previousBalance - parseFloat(formData.amount);

    // Create new payment entry
    const newPayment = {
      id: payments.length + 1,
      paymentId: nextPaymentId,
      date: formData.date,
      displayDate: new Date(formData.date).toLocaleDateString('en-GB'),
      vendor: formData.vendor || "N/A",
      payment: parseFloat(formData.amount),
      balance: newBalance,
      source: formData.source,
      type: formData.adjustingType,
      costType: formData.costType,
      voucher: nextVoucher,
      paymentMode: getPaymentMode(formData.source),
      chequeDetails: ""
    };

    // Add to payments list
    setPayments([...payments, newPayment]);
    
    // Update next payment ID
    setNextPaymentId(nextPaymentId + 1);
    
    // Reset form and close modal
    resetForm();
    setShowPaymentModal(false);
  };

  const getPaymentMode = (source) => {
    if (source.includes("Cash")) return "Cash";
    if (source.includes("Bank")) return "Bank Transfer";
    if (source.includes("Cheque")) return "Cheque";
    if (source.includes("Online")) return "Online";
    return "N/A";
  };

  const resetForm = () => {
    setFormData({
      date: "",
      reference: "",
      type: "General",
      adjustingType: "Against Bills",
      source: "MSP (Cash)",
      amount: "",
      narration: "",
      project: "",
      site: "",
      costType: "Materials",
      vendor: "",
      paymentMode: "",
      chequeDetails: ""
    });
    setSelectedType("General");
    setSelectedVendor(null);
  };

  const handleAdjustingTypeChange = (type) => {
    setFormData({ ...formData, adjustingType: type });
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      
      {/* HEADER */}
      <div className="flex items-center mb-4">
        <h1 className="text-xl font-semibold flex-1">
          DAY BOOK
        </h1>
        
       

        <div className="flex gap-4 justify-center flex-1">
          <button
            onClick={() => setShowPaymentModal(true)}
            className="bg-blue-900 text-white px-5 py-2 rounded-full text-sm flex items-center gap-2 shadow"
          >
            <span className="bg-white text-blue-900 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm">
              +
            </span>
            Add Payment
          </button>

          <button className="bg-blue-500 text-white px-5 py-2 rounded-full text-sm flex items-center gap-2 shadow">
            <span className="bg-white text-blue-500 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm">
              +
            </span>
            Add Receipt
          </button>
        </div>
        
        <div className="flex gap-3 justify-end flex-1">
          <button className="bg-green-500 text-white px-4 py-2 rounded-full text-sm">
            Go to V2
          </button>
          <button className="bg-yellow-400 px-4 py-2 rounded-full text-sm">
            Summary
          </button>
        </div>
      </div>

      {/* FILTER SECTION */}
      <div className="bg-white p-6 rounded-lg shadow mb-4">
        <div className="flex justify-between items-center mb-4">
          <div></div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="w-4 h-4 accent-blue-600 cursor-pointer"
              />
              Show Narration
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="w-4 h-4 accent-blue-600 cursor-pointer"
              />
              Show Reconciliation
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-5">
          <div>
            <label className="block text-sm font-medium mb-1">From</label>
            <input
              type="date"
              className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">To</label>
            <input
              type="date"
              className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Source</label>
            <select className="w-full border rounded-md px-3 py-2">
              <option>All</option>
              <option>MSP (Cash)</option>
              <option>MSP (Bank)</option>
              <option>CP-Cheque</option>
              <option>Online Transfers</option>
              <option>CP-Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Cost Type</label>
            <select className="w-full border rounded-md px-3 py-2">
              <option>All</option>
              <option>Materials</option>
              <option>Office Expenses (General)</option>
              <option>Other/Miscellaneous</option>
              <option>Plants & Machinery</option>
              <option>Purchase (No Delete)</option>
              <option>Registration</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Group</label>
            <select className="w-full border rounded-md px-3 py-2">
              <option>All</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Project</label>
            <select className="w-full border rounded-md px-3 py-2">
              <option>All</option>
              <option>AK Office</option>
              <option>AVP Project</option>
              <option>Cheran Nagar</option>
              <option>Cheran Nagar-III (GMR)</option>
              <option>Cheran Phase II</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Site</label>
            <select className="w-full border rounded-md px-3 py-2">
              <option>All</option>
              <option>N/A</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* ACTION BUTTONS */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex gap-2">
          {["Copy", "Excel", "PDF", "CSV", "Columns"].map((btn) => (
            <button
              key={btn}
              className="bg-gray-700 text-white px-3 py-1 rounded text-sm"
            >
              {btn}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search"
          className="border p-2 rounded"
        />
      </div>

      {/* TABLE */}
      <div className="bg-white shadow rounded overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 border">S.No</th>
              <th className="border">Admin</th>
              <th className="border">Auditor</th>
              <th className="border">Payment ID</th>
              <th className="border">Date</th>
              <th className="border">Vendor / Narration</th>
              <th className="border">Receipts (By)</th>
              <th className="border">Payments (To)</th>
              <th className="border">O/S Balance</th>
              <th className="border">Source</th>
              <th className="border">Payment Mode</th>
              <th className="border">Cheque Details</th>
              <th className="border">Type</th>
              <th className="border">Cost Type</th>
              <th className="border">Voucher No</th>
            </tr>
          </thead>

          <tbody>
            {/* Opening Balance */}
            <tr className="bg-red-200 font-semibold">
              <td colSpan="8" className="p-2 border"></td>
              <td className="border">Opening Balance {paymentsData.openingBalance.toFixed(2)}</td>
              <td colSpan="6" className="border"></td>
            </tr>

            {payments.map((item, index) => (
              <tr key={item.id} className="hover:bg-gray-100">
                <td className="p-2 border">{index + 1}</td>
                <td className="border"></td>
                <td className="border"></td>
                <td className="border">{item.paymentId}</td>
                <td className="border">{item.displayDate}</td>
                <td className="border">{item.vendor}</td>
                <td className="border"></td>
                <td className="border">{item.payment.toFixed(2)}</td>
                <td className="border">{item.balance.toFixed(2)}</td>
                <td className="border">{item.source}</td>
                <td className="border">{item.paymentMode}</td>
                <td className="border">{item.chequeDetails}</td>
                <td className="border">{item.type}</td>
                <td className="border">{item.costType}</td>
                <td className="border">{item.voucher}</td>
              </tr>
            ))}

            {/* Total Row - Dynamically Calculated */}
            <tr className="bg-blue-200 font-bold">
              <td colSpan="7" className="p-2 text-right border">
                Total
              </td>
              <td className="border">{totalPayments.toFixed(2)}</td>
              <td className="border">{lastBalance.toFixed(2)}</td>
              <td colSpan="6" className="border"></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ADD PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setShowPaymentModal(false)}
          ></div>

          <div className="bg-white rounded-lg shadow-xl relative z-10 flex max-h-[90vh] overflow-hidden transition-all duration-300">
            {/* LEFT SIDE FORM */}
            <div className="p-6 overflow-y-auto flex-1 transition-all duration-300 w-[500px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Add Payment</h2>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-gray-500 text-xl"
                >
                  ×
                </button>
              </div>

              {/* Toggle Button */}
              <button
                onClick={() => setShowRightPanel(!showRightPanel)}
                className="absolute right-0 top-1/2 -translate-y-1/2 bg-blue-600 text-white px-2 py-6 rounded-l-md shadow"
              >
                {showRightPanel ? "<<" : ">>"}
              </button>

              {/* ID */}
              <div className="flex justify-between text-sm text-gray-600 mb-4">
                <span>ID : {nextPaymentId}</span>
                <span className="text-blue-600">{nextVoucher}</span>
              </div>

              {/* Date & Ref */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-sm font-medium">Date *</label>
                  <input 
                    type="date" 
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full border p-2 rounded"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Reference *</label>
                  <input
                    type="text"
                    value={nextVoucher}
                    readOnly
                    className="w-full border p-2 rounded bg-gray-100"
                  />
                </div>
              </div>

              {/* Project / General / Equipment */}
              <div className="grid grid-cols-3 mb-4 text-sm items-center">
                <label className="flex items-center gap-2 justify-start">
                  <input 
                    type="radio" 
                    name="type" 
                    checked={selectedType === "Project"}
                    onChange={() => handleTypeChange("Project")}
                  />
                  Project
                  <span className="bg-gray-200 w-4 h-4 rounded-full text-xs flex items-center justify-center">?</span>
                </label>

                <label className="flex items-center gap-2 justify-center">
                  <input 
                    type="radio" 
                    name="type"
                    checked={selectedType === "General"}
                    onChange={() => handleTypeChange("General")}
                  />
                  General
                  <span className="bg-gray-200 w-4 h-4 rounded-full text-xs flex items-center justify-center">?</span>
                </label>

                <label className="flex items-center gap-2 justify-end">
                  <input 
                    type="radio" 
                    name="type"
                    checked={selectedType === "Equipment"}
                    onChange={() => handleTypeChange("Equipment")}
                  />
                  Equipment
                  <span className="bg-gray-200 w-4 h-4 rounded-full text-xs flex items-center justify-center">?</span>
                </label>
              </div>

              {/* Adjusting Type */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                <button 
                  className={`border p-2 rounded text-left ${formData.adjustingType === "Against Bills" ? "bg-blue-50 border-blue-500" : ""}`}
                  onClick={() => handleAdjustingTypeChange("Against Bills")}
                >
                  Against Bills
                </button>
                <button 
                  className={`border p-2 rounded text-center ${formData.adjustingType === "Advances" ? "bg-blue-50 border-blue-500" : ""}`}
                  onClick={() => handleAdjustingTypeChange("Advances")}
                >
                  Advances
                </button>
                <button 
                  className={`border p-2 rounded text-right ${formData.adjustingType === "Petty Expenses" ? "bg-blue-50 border-blue-500" : ""}`}
                  onClick={() => handleAdjustingTypeChange("Petty Expenses")}
                >
                  Petty Expenses
                </button>
              </div>

              {/* Conditional rendering based on selected type */}
              {selectedType === "General" ? (
                /* GENERAL TYPE */
                <>
                  {/* Source */}
                  <div className="mb-4">
                    <label className="text-sm font-medium">Source *</label>
                    <select 
                      name="source"
                      value={formData.source}
                      onChange={handleInputChange}
                      className="w-full border p-2 rounded"
                    >
                      <option>MSP (Cash)</option>
                      <option>MSP (Bank)</option>
                      <option>CP-Cheque</option>
                      <option>Online Transfers</option>
                      <option>CP-Cash</option>
                    </select>
                  </div>

                  {/* Amount */}
                  <div className="mb-4">
                    <label className="text-sm font-medium">Amount *</label>
                    <input 
                      type="number" 
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      className="w-full border p-2 rounded"
                      placeholder="Enter amount"
                    />
                  </div>

                  {/* Narration */}
                  <div className="mb-6">
                    <label className="text-sm font-medium">Narration</label>
                    <textarea 
                      name="narration"
                      value={formData.narration}
                      onChange={handleInputChange}
                      className="w-full border p-2 rounded"
                      rows="3"
                      placeholder="Enter narration"
                    ></textarea>
                  </div>
                </>
              ) : (
                /* PROJECT or EQUIPMENT TYPE */
                <>
                  {/* Source */}
                  <div className="mb-4">
                    <label className="text-sm font-medium">Source *</label>
                    <select 
                      name="source"
                      value={formData.source}
                      onChange={handleInputChange}
                      className="w-full border p-2 rounded"
                    >
                      <option>MSP (Cash)</option>
                      <option>MSP (Bank)</option>
                      <option>CP-Cheque</option>
                      <option>Online Transfers</option>
                      <option>CP-Cash</option>
                    </select>
                  </div>

                  {/* Project & Site */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="text-sm font-medium">Project</label>
                      <select 
                        name="project"
                        value={formData.project}
                        onChange={handleInputChange}
                        className="w-full border p-2 rounded"
                      >
                        <option>All</option>
                        <option>AK Office</option>
                        <option>AVP Project</option>
                        <option>Cheran Nagar</option>
                        <option>Cheran Nagar-III (GMR)</option>
                        <option>Cheran Phase II</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Site</label>
                      <select 
                        name="site"
                        value={formData.site}
                        onChange={handleInputChange}
                        className="w-full border p-2 rounded"
                      >
                        <option>N/A</option>
                      </select>
                    </div>
                  </div>

                  {/* Cost Type */}
                  <div className="mb-4">
                    <label className="text-sm font-medium">Cost Type</label>
                    <select 
                      name="costType"
                      value={formData.costType}
                      onChange={handleInputChange}
                      className="w-full border p-2 rounded"
                    >
                      <option>Materials</option>
                      <option>Office Expenses (General)</option>
                      <option>Other/Miscellaneous</option>
                      <option>Plants & Machinery</option>
                      <option>Purchase (No Delete)</option>
                      <option>Registration</option>
                    </select>
                  </div>

                  {/* Vendor */}
                  <div className="mb-6">
                    <label className="text-sm font-medium">Vendor</label>
                    <select 
                      name="vendor"
                      value={formData.vendor}
                      onChange={handleVendorChange}
                      className="w-full border p-2 rounded"
                    >
                      <option value="">Select Supplier</option>
                      {vendors.map(vendor => (
                        <option key={vendor.id} value={vendor.name}>
                          {vendor.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Amount */}
                  <div className="mb-4">
                    <label className="text-sm font-medium">Amount *</label>
                    <input 
                      type="number" 
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      className="w-full border p-2 rounded"
                      placeholder="Enter amount"
                    />
                  </div>

                  {/* Narration */}
                  <div className="mb-6">
                    <label className="text-sm font-medium">Narration</label>
                    <textarea 
                      name="narration"
                      value={formData.narration}
                      onChange={handleInputChange}
                      className="w-full border p-2 rounded"
                      rows="3"
                      placeholder="Enter narration"
                    ></textarea>
                  </div>
                </>
              )}

              {/* Save Buttons */}
              <div className="flex justify-end gap-3">
                <button 
                  onClick={handleSavePayment}
                  className="bg-teal-600 text-white px-4 py-2 rounded"
                >
                  Save
                </button>
                <button className="bg-blue-700 text-white px-4 py-2 rounded">
                  Save & Print
                </button>
              </div>
            </div>

            {/* RIGHT PANEL */}
            {showRightPanel && (
              <div className="w-[400px] border-l p-4 bg-gray-50 overflow-y-auto max-h-[90vh]">

                {/* HEADER */}
                <div className="border-b pb-3 mb-4">
                  <div className="flex items-center gap-6 mb-2">
                    <button
                      onClick={() => setBillFilter("Unpaid")}
                      className={`pb-1 border-b-2 ${
                        billFilter === "Unpaid"
                          ? "border-blue-500 text-blue-600 font-medium"
                          : "border-transparent text-gray-500"
                      }`}
                    >
                      Unpaid Bills
                    </button>

                    <button
                      onClick={() => setBillFilter("Paid")}
                      className={`pb-1 border-b-2 ${
                        billFilter === "Paid"
                          ? "border-blue-500 text-blue-600 font-medium"
                          : "border-transparent text-gray-500"
                      }`}
                    >
                      Paid Bills
                    </button>
                  </div>

                  {/* COUNT SECTION */}
                  {(() => {
                    const unpaid = bills.filter(b => b.status === "Unpaid");
                    const paid = bills.filter(b => b.status === "Paid");
                    const partial = bills.filter(b => b.type === "Partial Payment");

                    return (
                      <div className="text-sm text-gray-600">
                        {billFilter === "Unpaid" ? (
                          <>
                            Unpaid Bills {unpaid.length} of {bills.length}
                            {partial.length > 0 && (
                              <span className="ml-2 text-orange-500">
                                ({partial.length} Partial)
                              </span>
                            )}
                          </>
                        ) : (
                          <>Paid Bills {paid.length} of {bills.length}</>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* BILL LIST */}
                {bills
                  .filter((bill) =>
                    billFilter === "Paid"
                      ? bill.status === "Paid"
                      : bill.status === "Unpaid"
                  )
                  .map((bill, index) => {
                    const originalIndex = bills.findIndex(b => b.id === bill.id);

                    return (
                      <div key={bill.id} className="mb-6">

                        {/* ON/OFF ABOVE BOX */}
                        <div className="mb-2">
                          <button
                            onClick={() => {
                              const updated = [...bills];
                              updated[originalIndex].isOn =
                                !updated[originalIndex].isOn;
                              setBills(updated);
                            }}
                            className={`px-4 py-1 text-xs rounded-full text-white ${
                              bill.isOn ? "bg-green-500" : "bg-gray-400"
                            }`}
                          >
                            {bill.isOn ? "ON" : "OFF"}
                          </button>
                        </div>

                        {/* BILL BOX */}
                        <div
                          className={`border rounded p-4 ${
                            bill.isOn
                              ? "bg-green-100 border-green-400"
                              : "bg-white"
                          }`}
                        >
                          {/* DETAILS */}
                          <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                            <div><strong>Site:</strong> N/A</div>
                            <div><strong>PR:</strong> Jan/96</div>

                            <div><strong>Sup Bill No:</strong> RE-029</div>
                            <div><strong>PO:</strong> Jan/122</div>

                            <div><strong>Bill Amount:</strong> ₹{bill.amount}</div>
                            <div><strong>GRN:</strong> Jan/146</div>

                            <div><strong>Outstanding:</strong> ₹{bill.amount}</div>
                          </div>

                          {/* PAYMENT SELECT */}
                          <select
                            className="border p-2 rounded w-full mb-2"
                            value={bill.type}
                            onChange={(e) => {
                              const updated = [...bills];
                              updated[originalIndex].type = e.target.value;

                              if (e.target.value === "Full Payment") {
                                updated[originalIndex].status = "Paid";
                              }

                              setBills(updated);
                            }}
                          >
                            <option value="N/A">Select Payment</option>
                            <option value="Full Payment">Full Payment</option>
                            <option value="Partial Payment">Partial Payment</option>
                          </select>

                          {/* ENTER AMOUNT */}
                          {bill.type !== "N/A" && (
                            <div className="mt-2">
                              <label className="text-sm block mb-1">
                                Enter Amount
                              </label>
                              <input
                                type="number"
                                placeholder="Enter Amount"
                                className="border p-2 rounded w-full"
                                onBlur={(e) => {
                                  const enteredAmount = Number(e.target.value);
                                  const updated = [...bills];

                                  if (
                                    bill.type === "Full Payment" &&
                                    enteredAmount === bill.amount
                                  ) {
                                    updated[originalIndex].status = "Paid";
                                  }

                                  if (
                                    bill.type === "Partial Payment" &&
                                    enteredAmount > 0
                                  ) {
                                    updated[originalIndex].status = "Unpaid";
                                  }

                                  setBills(updated);
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DayBook;