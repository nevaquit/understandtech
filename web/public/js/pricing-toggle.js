// Billing toggle interaction with live price switching
(function initPricingToggle() {
  function run() {
    const monthlyLabel = document.getElementById('monthly-label');
    const annualLabel = document.getElementById('annual-label');
    if (!monthlyLabel || !annualLabel) return;

    const tier1Price = document.querySelector('.pricing-card:first-child .price-amount');
    const tier1Period = document.querySelector('.pricing-card:first-child .price-period');
    const TIER1_MONTHLY = '97';
    const TIER1_ANNUAL = '73'; // 25% off = $73/mo billed annually

    function setMonthly() {
      monthlyLabel.classList.add('active');
      annualLabel.classList.remove('active');
      if (tier1Price) tier1Price.textContent = TIER1_MONTHLY;
      if (tier1Period) tier1Period.textContent = '/month';
    }

    function setAnnual() {
      annualLabel.classList.add('active');
      monthlyLabel.classList.remove('active');
      if (tier1Price) tier1Price.textContent = TIER1_ANNUAL;
      if (tier1Period) tier1Period.textContent = '/mo · billed annually';
    }

    monthlyLabel.addEventListener('click', setMonthly);
    annualLabel.addEventListener('click', setAnnual);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
