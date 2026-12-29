(() => {
  const SEEBECK_V_PER_C = 0.00022; // 0.22 mV/°C per thermocouple pair
  const RESISTANCE_PER_PAIR = 0.15; // Ω per pair

  const state = {
    active: false,
    tHot: 850,
    tCold: 45,
    junctions: 40,
    loadResistance: 12,
  };

  const el = {
    statusDot: document.getElementById("statusDot"),
    stateBadge: document.getElementById("stateBadge"),
    activateBtn: document.getElementById("activateBtn"),
    resetBtn: document.getElementById("resetBtn"),
    coreDiagram: document.getElementById("coreDiagram"),
    deltaTTag: document.getElementById("deltaTTag"),
    hotZoneTemp: document.getElementById("hotZoneTemp"),
    coldZoneTemp: document.getElementById("coldZoneTemp"),
    thermocoupleBars: document.getElementById("thermocoupleBars"),
    controlsStatus: document.getElementById("controlsStatus"),
    hotTempInput: document.getElementById("hotTempInput"),
    coldTempInput: document.getElementById("coldTempInput"),
    junctionsInput: document.getElementById("junctionsInput"),
    loadInput: document.getElementById("loadInput"),
    hotTempVal: document.getElementById("hotTempVal"),
    coldTempVal: document.getElementById("coldTempVal"),
    junctionsVal: document.getElementById("junctionsVal"),
    loadVal: document.getElementById("loadVal"),
    vocVal: document.getElementById("vocVal"),
    currentVal: document.getElementById("currentVal"),
    powerVal: document.getElementById("powerVal"),
    rintVal: document.getElementById("rintVal"),
    eventLog: document.getElementById("eventLog"),
  };

  function logEvent(message, isActiveEvent = false) {
    const item = document.createElement("li");
    const time = new Date().toLocaleTimeString();
    item.textContent = `[${time}] ${message}`;
    if (isActiveEvent) item.classList.add("active-event");
    el.eventLog.prepend(item);
    while (el.eventLog.children.length > 20) {
      el.eventLog.removeChild(el.eventLog.lastChild);
    }
  }

  function renderThermocoupleBars() {
    const visualCount = Math.min(24, Math.max(6, Math.round(state.junctions / 5)));
    el.thermocoupleBars.innerHTML = "";
    for (let i = 0; i < visualCount; i += 1) {
      const bar = document.createElement("div");
      bar.className = "thermocouple-bar";
      el.thermocoupleBars.appendChild(bar);
    }
  }

  function updateUI() {
    const deltaT = Math.max(0, state.tHot - state.tCold);
    const rInternal = state.junctions * RESISTANCE_PER_PAIR;
    const voc = state.active ? state.junctions * SEEBECK_V_PER_C * deltaT : 0;
    const current = state.active ? voc / (rInternal + state.loadResistance) : 0;
    const power = current * current * state.loadResistance;

    el.statusDot.classList.toggle("active", state.active);
    el.stateBadge.classList.toggle("active", state.active);
    el.stateBadge.textContent = state.active ? "ACTIVE" : "STANDBY";
    el.activateBtn.classList.toggle("active", state.active);
    el.activateBtn.textContent = state.active ? "Deactivate Thermopile" : "Activate Thermopile";
    el.coreDiagram.classList.toggle("active", state.active);
    el.controlsStatus.textContent = state.active ? "ONLINE" : "STANDBY";

    el.hotTempVal.textContent = `${state.tHot} °C`;
    el.coldTempVal.textContent = `${state.tCold} °C`;
    el.junctionsVal.textContent = `${state.junctions}`;
    el.loadVal.textContent = `${state.loadResistance} Ω`;

    el.hotZoneTemp.textContent = `${state.tHot} °C`;
    el.coldZoneTemp.textContent = `${state.tCold} °C`;
    el.deltaTTag.textContent = `ΔT: ${deltaT} °C`;

    el.vocVal.textContent = `${voc.toFixed(2)} V`;
    el.currentVal.textContent = `${current.toFixed(2)} A`;
    el.powerVal.textContent = `${power.toFixed(2)} W`;
    el.rintVal.textContent = `${rInternal.toFixed(2)} Ω`;

    renderThermocoupleBars();
  }

  el.activateBtn.addEventListener("click", () => {
    state.active = !state.active;
    logEvent(
      state.active ? "Thermopile ACTIVATED. Thermal gradient engaged." : "Thermopile placed in STANDBY.",
      state.active
    );
    updateUI();
  });

  el.resetBtn.addEventListener("click", () => {
    state.active = false;
    state.tHot = 850;
    state.tCold = 45;
    state.junctions = 40;
    state.loadResistance = 12;

    el.hotTempInput.value = String(state.tHot);
    el.coldTempInput.value = String(state.tCold);
    el.junctionsInput.value = String(state.junctions);
    el.loadInput.value = String(state.loadResistance);

    logEvent("System reset to default parameters.");
    updateUI();
  });

  el.hotTempInput.addEventListener("input", (e) => {
    state.tHot = Number(e.target.value);
    updateUI();
  });

  el.coldTempInput.addEventListener("input", (e) => {
    state.tCold = Number(e.target.value);
    updateUI();
  });

  el.junctionsInput.addEventListener("input", (e) => {
    state.junctions = Number(e.target.value);
    updateUI();
  });

  el.loadInput.addEventListener("input", (e) => {
    state.loadResistance = Number(e.target.value);
    updateUI();
  });

  logEvent("Magma Thermopile initialized in STANDBY.");
  updateUI();
})();
