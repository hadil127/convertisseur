// Les facteurs sont exprimés par rapport à une unité de référence.
const categories = {
  length: {
    units: {m: {label:"Mètre (m)", factor:1}, km:{label:"Kilomètre (km)",factor:1000}, cm:{label:"Centimètre (cm)",factor:0.01}, mm:{label:"Millimètre (mm)",factor:0.001}, mile:{label:"Mile (mi)",factor:1609.344}, ft:{label:"Pied (ft)",factor:0.3048}},
    defaults:["m","km"]
  },
  mass: {
    units: {kg:{label:"Kilogramme (kg)",factor:1}, g:{label:"Gramme (g)",factor:0.001}, mg:{label:"Milligramme (mg)",factor:0.000001}, tonne:{label:"Tonne (t)",factor:1000}, lb:{label:"Livre (lb)",factor:0.45359237}},
    defaults:["kg","g"]
  },
  temperature: {
    units: {c:{label:"Celsius (°C)"}, f:{label:"Fahrenheit (°F)"}, k:{label:"Kelvin (K)"}},
    defaults:["c","f"]
  },
  currency: {
    // Taux d'exemple fixes pour le projet (1 unité de devise = valeur en TND).
    units: {tnd:{label:"Dinar tunisien (TND)",rate:1}, eur:{label:"Euro (EUR)",rate:3.35}, usd:{label:"Dollar américain (USD)",rate:3.10}, gbp:{label:"Livre sterling (GBP)",rate:3.95}},
    defaults:["tnd","eur"]
  }
};

let currentCategory = "length";
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("from-unit");
const toSelect = document.getElementById("to-unit");
const result = document.getElementById("result");
const resultUnit = document.getElementById("result-unit");
const resultHint = document.getElementById("result-hint");
const errorMessage = document.getElementById("error-message");

function populateUnits() {
  const config = categories[currentCategory];
  [fromSelect, toSelect].forEach(select => {
    select.innerHTML = "";
    Object.entries(config.units).forEach(([key, unit]) => {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = unit.label;
      select.appendChild(option);
    });
  });
  fromSelect.value = config.defaults[0];
  toSelect.value = config.defaults[1];
  convert();
}

function convertTemperature(value, from, to) {
  let celsius;
  if (from === "c") celsius = value;
  else if (from === "f") celsius = (value - 32) * 5 / 9;
  else celsius = value - 273.15;

  if (to === "c") return celsius;
  if (to === "f") return celsius * 9 / 5 + 32;
  return celsius + 273.15;
}

function convert() {
  errorMessage.textContent = "";
  resultUnit.textContent = "";
  const rawValue = amountInput.value;

  if (rawValue.trim() === "") {
    result.textContent = "—";
    resultHint.textContent = "Le résultat apparaîtra ici.";
    return;
  }
  const value = Number(rawValue);
  if (!Number.isFinite(value)) {
    result.textContent = "—";
    errorMessage.textContent = "Veuillez entrer une valeur numérique valide.";
    resultHint.textContent = "Vérifiez votre saisie.";
    return;
  }

  const from = fromSelect.value;
  const to = toSelect.value;
  const units = categories[currentCategory].units;
  let converted;

  if (currentCategory === "temperature") {
    converted = convertTemperature(value, from, to);
  } else if (currentCategory === "currency") {
    converted = value * units[from].rate / units[to].rate;
  } else {
    converted = value * units[from].factor / units[to].factor;
  }

  if (!Number.isFinite(converted)) {
    result.textContent = "—";
    errorMessage.textContent = "Cette conversion n'est pas possible.";
    return;
  }

  const rounded = Number(converted.toFixed(6));
  result.textContent = rounded.toLocaleString("fr-FR", {maximumFractionDigits:6});
  resultUnit.textContent = units[to].label;
  resultHint.textContent = `${value.toLocaleString("fr-FR")} ${units[from].label} = ${rounded.toLocaleString("fr-FR")} ${units[to].label}`;

  if (currentCategory === "currency") {
    resultHint.textContent += " · Taux indicatifs fixes pour la démonstration.";
  }
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => {
    currentCategory = button.dataset.category;
    document.querySelectorAll(".tab").forEach(tab => tab.classList.toggle("active", tab === button));
    populateUnits();
  });
});

amountInput.addEventListener("input", convert);
fromSelect.addEventListener("change", convert);
toSelect.addEventListener("change", convert);

document.getElementById("swap").addEventListener("click", () => {
  const previousFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = previousFrom;
  convert();
});

document.getElementById("year").textContent = new Date().getFullYear();
populateUnits();
