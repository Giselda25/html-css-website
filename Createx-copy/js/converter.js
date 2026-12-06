document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("currency-converter-form");
  const amountInput = document.getElementById("converter-amount");
  const fromSelect = document.getElementById("converter-from");
  const toSelect = document.getElementById("converter-to");
  const swapBtn = document.getElementById("converter-swap");
  const resultValue = document.getElementById("converter-result-value");
  const rateInfo = document.getElementById("converter-rate-info");
  const ratesList = document.getElementById("converter-rates-list");

  if (!form || !amountInput || !fromSelect || !toSelect) return;

  let currencies = [];

  function populateSelects(list) {
    const optionsHtml = list
      .map(
        (item) =>
          `<option value="${item.code}">${item.name} (${item.code}) — ${item.source}</option>`
      )
      .join("");

    fromSelect.innerHTML = optionsHtml;
    toSelect.innerHTML = optionsHtml;

    if (list.length >= 2) {
      fromSelect.value = list.some((c) => c.code === "WOWG") ? "WOWG" : list[0].code;
      toSelect.value = list.some((c) => c.code === "KGS") ? "KGS" : list[1].code;
    }
  }

  function renderRatesCards(list) {
    if (!ratesList) return;
    ratesList.innerHTML = list
      .map(
        (item) => `
          <div class="converter__rate-card">
            <span class="converter__rate-game">${item.source}</span>
            <strong class="converter__rate-name">${item.name} (${item.code})</strong>
            <span class="converter__rate-val">1 ${item.code} = ${item.usd_rate} USD</span>
          </div>
        `
      )
      .join("");
  }

function formatNumber(num) {
    if (!Number.isFinite(num)) return "0";
    return Math.round(num).toLocaleString("ru-RU");
  }

  function calculate() {
    if (!currencies.length) return;

    const amount = parseFloat(amountInput.value);
    if (Number.isNaN(amount) || amount < 0) {
      resultValue.textContent = "Введите корректную сумму";
      rateInfo.textContent = "";
      return;
    }

    const fromCurrency = currencies.find((c) => c.code === fromSelect.value);
    const toCurrency = currencies.find((c) => c.code === toSelect.value);

    if (!fromCurrency || !toCurrency) return;

    // Переводим через базовый USD: amount * (fromRate / toRate)
    const converted = (amount * fromCurrency.usd_rate) / toCurrency.usd_rate;
    const oneUnitRate = fromCurrency.usd_rate / toCurrency.usd_rate;

    resultValue.textContent = `${formatNumber(amount)} ${fromCurrency.symbol} = ${formatNumber(converted)} ${toCurrency.symbol} (${toCurrency.code})`;
    rateInfo.textContent = `Курс: 1 ${fromCurrency.code} ≈ ${formatNumber(oneUnitRate)} ${toCurrency.code} · ${fromCurrency.basis}`;
  }

  fetch("currencies.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      currencies = Array.isArray(data.currencies) ? data.currencies : [];
      populateSelects(currencies);
      renderRatesCards(currencies);
      calculate();
    })
    .catch((err) => {
      console.error("Ошибка загрузки currencies.json:", err);
      fromSelect.innerHTML = `<option value="">Ошибка загрузки JSON</option>`;
      toSelect.innerHTML = `<option value="">Ошибка загрузки JSON</option>`;
      resultValue.textContent = "Не удалось загрузить currencies.json";
      rateInfo.textContent = "Запусти проект через локальный сервер (например, Live Server или LocalWP), чтобы fetch работал без блокировок.";
    });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    calculate();
  });

  amountInput.addEventListener("input", calculate);
  fromSelect.addEventListener("change", calculate);
  toSelect.addEventListener("change", calculate);

  if (swapBtn) {
    swapBtn.addEventListener("click", () => {
      const temp = fromSelect.value;
      fromSelect.value = toSelect.value;
      toSelect.value = temp;
      calculate();
    });
  }
});