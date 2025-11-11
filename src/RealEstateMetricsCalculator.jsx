import React, { useState, useMemo } from "react";

export default function RealEstateMetricsCalculator() {
  
  const [purchasePrice, setPurchasePrice] = useState(240000);
  const [closingCosts, setClosingCosts] = useState(2610.46);
  const [grossAnnualRent, setGrossAnnualRent] = useState(31037.07);
  const [vacancyPct, setVacancyPct] = useState(0); 

  
  const [isNNN, setIsNNN] = useState(true);
  const [ownerOpExFixed, setOwnerOpExFixed] = useState(10900); 
  const [managementPct, setManagementPct] = useState(8); 
  const [repairsPct, setRepairsPct] = useState(5); 

  const [useLoan, setUseLoan] = useState(true);
  const [downPaymentPct, setDownPaymentPct] = useState(25);
  const [loanRatePct, setLoanRatePct] = useState(6);
  const [loanTermYears, setLoanTermYears] = useState(10);

  
  const pct = (v) => Number(v) / 100;

  const results = useMemo(() => {
    const GRI = Number(grossAnnualRent) || 0; 
    const vacancyFactor = Number(vacancyPct) / 100;
    const EGI = GRI * (1 - vacancyFactor);

   
    const mgmt = (isNNN ? 0 : (Number(managementPct) / 100) * EGI);
    const repairs = (isNNN ? 0 : (Number(repairsPct) / 100) * GRI);
    const fixed = isNNN ? 0 : Number(ownerOpExFixed);
    const OpEx = fixed + mgmt + repairs;

    const NOI = EGI - OpEx;

    
    let loanAmount = 0;
    let monthlyPayment = 0;
    let annualDebtService = 0;
    if (useLoan) {
      const down = (Number(downPaymentPct) / 100) * Number(purchasePrice);
      loanAmount = Number(purchasePrice) - down;

      const r = Number(loanRatePct) / 100 / 12; 
      const n = Number(loanTermYears) * 12;
      if (r === 0) {
        monthlyPayment = loanAmount / n;
      } else {
        monthlyPayment = loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      }
      annualDebtService = monthlyPayment * 12;
    }

    const ADS = useLoan ? annualDebtService : 0;
    const CF = NOI - ADS;

  
    const cashInvested = useLoan ? (Number(purchasePrice) * (Number(downPaymentPct) / 100) + Number(closingCosts)) : (Number(purchasePrice) + Number(closingCosts));

    const cashOnCash = cashInvested === 0 ? 0 : (CF / cashInvested) * 100;
    const capRate = Number(purchasePrice) === 0 ? 0 : (NOI / Number(purchasePrice)) * 100;
    const DSCR = ADS === 0 ? null : NOI / ADS;

    return {
      GRI,
      vacancyFactor: vacancyFactor * 100,
      EGI,
      OpEx,
      NOI,
      ADS,
      CF,
      cashOnCash,
      capRate,
      DSCR,
      loanAmount,
      monthlyPayment,
      cashInvested,
    };
  }, [purchasePrice, closingCosts, grossAnnualRent, vacancyPct, isNNN, ownerOpExFixed, managementPct, repairsPct, useLoan, downPaymentPct, loanRatePct, loanTermYears]);

  
  const f = (v) => typeof v === "number" ? v.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2}) : v;
  const fp = (v) => (v === null || v === undefined) ? "-" : `${Number(v).toFixed(2)}%`;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Real Estate Metrics</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <h3 className="font-medium mb-2">Property & Closing</h3>
          <label className="block text-sm">Purchase Price</label>
          <input className="w-full p-2 border rounded mt-1" type="number" value={purchasePrice} onChange={e=>setPurchasePrice(Number(e.target.value))} />

          <label className="block text-sm mt-2">Closing Costs</label>
          <input className="w-full p-2 border rounded mt-1" type="number" value={closingCosts} onChange={e=>setClosingCosts(Number(e.target.value))} />

          <label className="block text-sm mt-2">Gross Annual Rent (GRI)</label>
          <input className="w-full p-2 border rounded mt-1" type="number" value={grossAnnualRent} onChange={e=>setGrossAnnualRent(Number(e.target.value))} />

          <label className="block text-sm mt-2">Vacancy (%)</label>
          <input className="w-full p-2 border rounded mt-1" type="number" value={vacancyPct} onChange={e=>setVacancyPct(Number(e.target.value))} />
        </div>

        <div className="p-4 bg-white rounded-lg shadow-sm">
          <h3 className="font-medium mb-2">Expenses & Lease Type</h3>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={isNNN} onChange={e=>setIsNNN(e.target.checked)} />
            <span className="text-sm">NNN Lease (tenant pays taxes, insurance, CAM)</span>
          </label>

          {!isNNN && (
            <>
              <label className="block text-sm mt-3">Owner Fixed OpEx (annual)</label>
              <input className="w-full p-2 border rounded mt-1" type="number" value={ownerOpExFixed} onChange={e=>setOwnerOpExFixed(Number(e.target.value))} />

              <label className="block text-sm mt-2">Management Fee (%)</label>
              <input className="w-full p-2 border rounded mt-1" type="number" value={managementPct} onChange={e=>setManagementPct(Number(e.target.value))} />

              <label className="block text-sm mt-2">Repairs (%)</label>
              <input className="w-full p-2 border rounded mt-1" type="number" value={repairsPct} onChange={e=>setRepairsPct(Number(e.target.value))} />
            </>
          )}

          <div className="mt-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={useLoan} onChange={e=>setUseLoan(e.target.checked)} />
              <span className="text-sm">Use Loan (finance)</span>
            </label>

            {useLoan && (
              <>
                <label className="block text-sm mt-2">Down Payment (%)</label>
                <input className="w-full p-2 border rounded mt-1" type="number" value={downPaymentPct} onChange={e=>setDownPaymentPct(Number(e.target.value))} />

                <label className="block text-sm mt-2">Loan Rate (%)</label>
                <input className="w-full p-2 border rounded mt-1" type="number" value={loanRatePct} onChange={e=>setLoanRatePct(Number(e.target.value))} />

                <label className="block text-sm mt-2">Loan Term (years)</label>
                <input className="w-full p-2 border rounded mt-1" type="number" value={loanTermYears} onChange={e=>setLoanTermYears(Number(e.target.value))} />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold mb-3">Calculated Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Gross Rental Income (GRI)</div>
            <div className="text-lg font-medium">${f(results.GRI)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Vacancy Factor</div>
            <div className="text-lg font-medium">{f(results.vacancyFactor)}%</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Effective Gross Income (EGI)</div>
            <div className="text-lg font-medium">${f(results.EGI)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Total Operating Expenses (OpEx)</div>
            <div className="text-lg font-medium">${f(results.OpEx)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Net Operating Income (NOI)</div>
            <div className="text-lg font-medium">${f(results.NOI)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Annual Debt Service (ADS)</div>
            <div className="text-lg font-medium">${f(results.ADS)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Cash Flow (CF)</div>
            <div className="text-lg font-medium">${f(results.CF)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Cash on Cash Return</div>
            <div className="text-lg font-medium">{fp(results.cashOnCash)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Capitalization (Cap) Rate</div>
            <div className="text-lg font-medium">{fp(results.capRate)}</div>
          </div>

          <div className="p-3 border rounded">
            <div className="text-sm text-gray-600">Debt Coverage Ratio (DSCR)</div>
            <div className="text-lg font-medium">{results.DSCR === null ? "—" : results.DSCR.toFixed(2)}</div>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p><strong>Notes:</strong> NNN lease means tenant pays taxes, insurance, CAM, utilities. If you uncheck NNN, the owner OpEx inputs will be used.</p>
          <p className="mt-2">Cash-on-cash uses cash invested = (down payment + closing costs) when loan is used; otherwise (purchase + closing costs).</p>
        </div>
      </div>

      <div className="mt-6 text-right">
        <button className="px-4 py-2 bg-indigo-600 text-white rounded shadow" onClick={()=>{
          // copy results to clipboard as CSV
          const csv = [
            ["Metric","Value"],
            ["GRI", results.GRI],
            ["Vacancy%", results.vacancyFactor],
            ["EGI", results.EGI],
            ["OpEx", results.OpEx],
            ["NOI", results.NOI],
            ["ADS", results.ADS],
            ["CF", results.CF],
            ["CashOnCash%", results.cashOnCash],
            ["CapRate%", results.capRate],
            ["DSCR", results.DSCR]
          ].map(r=>r.join(",")).join("\n");
          navigator.clipboard.writeText(csv).then(()=>alert('Metrics copied to clipboard as CSV'));
        }}>Copy CSV</button>
      </div>
    </div>
  );
}
