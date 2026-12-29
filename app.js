(() => {
  const SEEBECK_V_PER_C = 0.00022; // 0.22 mV/°C per thermocouple pair
  const RESISTANCE_PER_PAIR = 0.15; // Ω per pair

  const state = {
    active: false,
    tHot: 850,
    tCold: 45,
    junctions: 40,
    loadResistance: 12,
    thermalBank: 0,
    embers: [],
    nextEmberId: 1,
    doors: [
      { id: "door-a", name: "Sector A: Magma Conduit", cost: 50, unlocked: false },
      { id: "door-b", name: "Sector B: Coolant Valve", cost: 120, unlocked: false },
      { id: "door-c", name: "Sector C: Core Vault", cost: 220, unlocked: false },
    ],
    basaltAngles: [90, 180, 270, 90],
    basaltConnected: false,
    crossingIndex: 0,
    vents: [
      { id: 1, name: "Vent 1", phase: 0 },
      { id: 2, name: "Vent 2", phase: 2 },
      { id: 3, name: "Vent 3", phase: 4 },
    ],
    alphaSplit: 50,
    platforms: [
      { pos: 20, dir: 1, speed: 3.5, held: false },
      { pos: 80, dir: -1, speed: 4.5, held: false },
    ],
    lavaCleared: false,
    fogScanned: false,
    fogNodes: [
      { id: 0, hasTarget: false, activated: false },
      { id: 1, hasTarget: true, activated: false },
      { id: 2, hasTarget: false, activated: false },
      { id: 3, hasTarget: false, activated: false },
      { id: 4, hasTarget: true, activated: false },
      { id: 5, hasTarget: false, activated: false },
      { id: 6, hasTarget: true, activated: false },
      { id: 7, hasTarget: false, activated: false },
    ],
    switchSequence: ["SW-2", "SW-4", "SW-1", "SW-3"],
    switchProgress: 0,
    subsystems: [
      { id: "sub-1", name: "Core Stabilizer", cost: 30, powered: false },
      { id: "sub-2", name: "Coolant Pump", cost: 45, powered: false },
      { id: "sub-3", name: "Vent Shielding", cost: 60, powered: false },
    ],
    pathways: [
      { id: "path-n", name: "North Magma Ridge", mechanism: "Magma Sluice", explored: false, active: false },
      { id: "path-s", name: "South Obsidian Tunnel", mechanism: "Thermal Relay", explored: false, active: false },
    ],
    plates: [
      { id: "plate-a", name: "Plate A", angle: 0, target: 90 },
      { id: "plate-b", name: "Plate B", angle: 90, target: 180 },
      { id: "plate-c", name: "Plate C", angle: 180, target: 270 },
    ],
    exitUnlocked: false,
    pressure: 180,
    chamberTemp: 700,
    escaped: false,
    puzzleLevels: [
      { name: "Lower Basalt", energy: 75, target: 30 },
      { name: "Mid Basalt", energy: 30, target: 45 },
      { name: "Upper Basalt", energy: 30, target: 60 },
    ],
    puzzleSolved: false,
    movingTargets: [
      { pos: 15, dir: 1, speed: 4, active: false },
      { pos: 85, dir: -1, speed: 5, active: false },
    ],
    timedChallenge: {
      running: false,
      completed: false,
      timeLeft: 20,
      nodes: [
        { id: "A1", lane: "Lane A", synced: false },
        { id: "A2", lane: "Lane A", synced: false },
        { id: "B1", lane: "Lane B", synced: false },
        { id: "B2", lane: "Lane B", synced: false },
      ],
    },
    gears: [
      { id: 1, name: "Gear 1", angle: 90, locked: false },
      { id: 2, name: "Gear 2", angle: 180, locked: false },
      { id: 3, name: "Gear 3", angle: 270, locked: false },
    ],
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
    emberBankTag: document.getElementById("emberBankTag"),
    emberField: document.getElementById("emberField"),
    spawnEmberBtn: document.getElementById("spawnEmberBtn"),
    doorsUnlockedTag: document.getElementById("doorsUnlockedTag"),
    doorsList: document.getElementById("doorsList"),
    basaltStatusTag: document.getElementById("basaltStatusTag"),
    basaltGrid: document.getElementById("basaltGrid"),
    shuffleBasaltBtn: document.getElementById("shuffleBasaltBtn"),
    balanceStatusTag: document.getElementById("balanceStatusTag"),
    balanceBarFill: document.getElementById("balanceBarFill"),
    balancePowerTag: document.getElementById("balancePowerTag"),
    surfaceHintTag: document.getElementById("surfaceHintTag"),
    crossingStatusTag: document.getElementById("crossingStatusTag"),
    ventsTrack: document.getElementById("ventsTrack"),
    crossVentBtn: document.getElementById("crossVentBtn"),
    resetCrossingBtn: document.getElementById("resetCrossingBtn"),
    dualStatusTag: document.getElementById("dualStatusTag"),
    splitInput: document.getElementById("splitInput"),
    splitVal: document.getElementById("splitVal"),
    alphaCard: document.getElementById("alphaCard"),
    betaCard: document.getElementById("betaCard"),
    alphaPowerTag: document.getElementById("alphaPowerTag"),
    betaPowerTag: document.getElementById("betaPowerTag"),
    alphaBadge: document.getElementById("alphaBadge"),
    betaBadge: document.getElementById("betaBadge"),
    lavaCrossingTag: document.getElementById("lavaCrossingTag"),
    platform1: document.getElementById("platform1"),
    platform2: document.getElementById("platform2"),
    holdP1Btn: document.getElementById("holdP1Btn"),
    holdP2Btn: document.getElementById("holdP2Btn"),
    crossLavaBtn: document.getElementById("crossLavaBtn"),
    targetsStatusTag: document.getElementById("targetsStatusTag"),
    fogSector: document.getElementById("fogSector"),
    targetGrid: document.getElementById("targetGrid"),
    pulseScannerBtn: document.getElementById("pulseScannerBtn"),
    sequenceStatusTag: document.getElementById("sequenceStatusTag"),
    switchesGrid: document.getElementById("switchesGrid"),
    allocationBankTag: document.getElementById("allocationBankTag"),
    allocationGrid: document.getElementById("allocationGrid"),
    pathwaysStatusTag: document.getElementById("pathwaysStatusTag"),
    pathwaysGrid: document.getElementById("pathwaysGrid"),
    exitBadge: document.getElementById("exitBadge"),
    platesGrid: document.getElementById("platesGrid"),
    escapeBadge: document.getElementById("escapeBadge"),
    pressureInput: document.getElementById("pressureInput"),
    chamberTempInput: document.getElementById("chamberTempInput"),
    pressureVal: document.getElementById("pressureVal"),
    chamberTempVal: document.getElementById("chamberTempVal"),
    escapeBtn: document.getElementById("escapeBtn"),
    puzzleBadge: document.getElementById("puzzleBadge"),
    puzzleLevelsGrid: document.getElementById("puzzleLevelsGrid"),
    transferFromSelect: document.getElementById("transferFromSelect"),
    transferToSelect: document.getElementById("transferToSelect"),
    transferEnergyBtn: document.getElementById("transferEnergyBtn"),
    resetPuzzleBtn: document.getElementById("resetPuzzleBtn"),
    movingTargetsTag: document.getElementById("movingTargetsTag"),
    movingTarget1: document.getElementById("movingTarget1"),
    movingTarget2: document.getElementById("movingTarget2"),
    activateT1Btn: document.getElementById("activateT1Btn"),
    activateT2Btn: document.getElementById("activateT2Btn"),
    timedBadge: document.getElementById("timedBadge"),
    dualLaneGrid: document.getElementById("dualLaneGrid"),
    startTimedBtn: document.getElementById("startTimedBtn"),
    passageBadge: document.getElementById("passageBadge"),
    gearsGrid: document.getElementById("gearsGrid"),
    overheatBadge: document.getElementById("overheatBadge"),
    emergencyCoolBtn: document.getElementById("emergencyCoolBtn"),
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

  function renderEmbers() {
    el.emberBankTag.textContent = `Thermal Bank: ${state.thermalBank} TEU`;
    el.emberField.innerHTML = "";
    if (state.embers.length === 0) {
      const empty = document.createElement("span");
      empty.className = "mono-tag";
      empty.textContent = "No active embers. Click 'Scan for Embers' or wait for magma vents.";
      el.emberField.appendChild(empty);
      return;
    }

    state.embers.forEach((ember) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ember-btn${ember.ttl <= 4 ? " cooling" : ""}`;
      btn.innerHTML = `<span>🔥 +${ember.energy} TEU</span><span>${ember.ttl}s</span>`;
      btn.addEventListener("click", () => collectEmber(ember.id));
      el.emberField.appendChild(btn);
    });
  }

  function renderDoors() {
    const unlockedCount = state.doors.filter((d) => d.unlocked).length;
    el.doorsUnlockedTag.textContent = `${unlockedCount} / ${state.doors.length} Unlocked`;
    el.doorsList.innerHTML = "";

    state.doors.forEach((door) => {
      const card = document.createElement("div");
      card.className = `door-card${door.unlocked ? " unlocked" : ""}`;

      const info = document.createElement("div");
      info.className = "door-info";
      info.innerHTML = `<span class="door-name">${door.name}</span><span class="door-cost">${
        door.unlocked ? "UNLOCKED" : `Requires ${door.cost} TEU`
      }</span>`;

      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = door.unlocked ? "btn btn-secondary" : "btn btn-primary";
      actionBtn.textContent = door.unlocked ? "Open" : "Unlock";
      actionBtn.disabled = door.unlocked || state.thermalBank < door.cost;
      actionBtn.addEventListener("click", () => unlockDoor(door.id));

      card.appendChild(info);
      card.appendChild(actionBtn);
      el.doorsList.appendChild(card);
    });
  }

  function spawnEmber() {
    if (state.embers.length >= 6) return;
    const energy = 15 + Math.floor(Math.random() * 26); // 15–40 TEU
    const ttl = 10; // seconds before cooling out
    state.embers.push({ id: state.nextEmberId++, energy, ttl });
    renderEmbers();
  }

  function collectEmber(id) {
    const idx = state.embers.findIndex((e) => e.id === id);
    if (idx === -1) return;
    const [ember] = state.embers.splice(idx, 1);
    state.thermalBank += ember.energy;
    logEvent(`Collected cooling ember (+${ember.energy} TEU). Bank: ${state.thermalBank} TEU.`, true);
    renderEmbers();
    renderDoors();
  }

  function unlockDoor(doorId) {
    const door = state.doors.find((d) => d.id === doorId);
    if (!door || door.unlocked || state.thermalBank < door.cost) return;
    state.thermalBank -= door.cost;
    door.unlocked = true;
    logEvent(`Unlocked ${door.name} (-${door.cost} TEU).`, true);
    renderEmbers();
    renderDoors();
  }

  function renderBasalt() {
    const allAligned = state.basaltAngles.every((angle) => angle % 180 === 0);
    if (allAligned && !state.basaltConnected) {
      state.basaltConnected = true;
      logEvent("Basalt blocks aligned! Thermopile conduit CONNECTED (+25% power).", true);
    } else if (!allAligned && state.basaltConnected) {
      state.basaltConnected = false;
      logEvent("Basalt conduit DISCONNECTED.");
    }

    el.basaltStatusTag.textContent = state.basaltConnected ? "CONNECTED (+25%)" : "DISCONNECTED";
    el.basaltGrid.innerHTML = "";

    state.basaltAngles.forEach((angle, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isAligned = angle % 180 === 0;
      btn.className = `basalt-block${isAligned ? " aligned" : ""}`;
      btn.setAttribute("aria-label", `Basalt block ${idx + 1}, ${angle} degrees`);
      btn.innerHTML = `<div class="basalt-channel" style="transform: rotate(${angle}deg)"></div>`;
      btn.addEventListener("click", () => rotateBasalt(idx));
      el.basaltGrid.appendChild(btn);
    });
  }

  function rotateBasalt(index) {
    state.basaltAngles[index] = (state.basaltAngles[index] + 90) % 360;
    updateUI();
  }

  function shuffleBasalt() {
    const options = [90, 180, 270];
    state.basaltAngles = state.basaltAngles.map(
      () => options[Math.floor(Math.random() * options.length)]
    );
    state.basaltConnected = false;
    logEvent("Basalt blocks shuffled.");
    updateUI();
  }

  function renderSurfaceBalance(power) {
    const TARGET_POWER = 10.0;
    const hotOk = state.tHot >= 750 && state.tHot <= 1050;
    const coldOk = state.tCold >= 15 && state.tCold <= 90;
    const powerOk = power >= TARGET_POWER;
    const isBalanced = state.active && hotOk && coldOk && powerOk;

    const pct = Math.min(100, (power / TARGET_POWER) * 100);
    el.balanceBarFill.style.width = `${pct.toFixed(1)}%`;
    el.balanceBarFill.classList.toggle("balanced", isBalanced);
    el.balancePowerTag.textContent = `${power.toFixed(2)} W / ${TARGET_POWER.toFixed(2)} W`;

    if (isBalanced) {
      el.balanceStatusTag.textContent = "BALANCED";
      el.surfaceHintTag.textContent = "Optimal thermal gradient achieved";
    } else if (!state.active) {
      el.balanceStatusTag.textContent = "STANDBY";
      el.surfaceHintTag.textContent = "Activate thermopile to generate power";
    } else if (state.tHot > 1050) {
      el.balanceStatusTag.textContent = "OVERHEAT";
      el.surfaceHintTag.textContent = "Lower T_hot below 1050 °C";
    } else if (state.tHot < 750) {
      el.balanceStatusTag.textContent = "LOW HEAT";
      el.surfaceHintTag.textContent = "Raise T_hot to at least 750 °C";
    } else if (state.tCold > 90) {
      el.balanceStatusTag.textContent = "COOLANT HOT";
      el.surfaceHintTag.textContent = "Lower T_cold to 90 °C or below";
    } else {
      el.balanceStatusTag.textContent = "CHARGING";
      el.surfaceHintTag.textContent = "Increase N, ΔT, or align basalt blocks to reach 10.00 W";
    }
  }

  function getVentStatus(phase) {
    const step = phase % 6;
    if (step < 3) return "SAFE";
    if (step === 3) return "WARNING";
    return "ERUPTING";
  }

  function renderVents() {
    const clearedAll = state.crossingIndex >= state.vents.length;
    el.crossingStatusTag.textContent = clearedAll
      ? "ALL VENTS CLEARED"
      : `ZONE ${state.crossingIndex} / ${state.vents.length}`;
    el.crossVentBtn.disabled = clearedAll;

    el.ventsTrack.innerHTML = "";
    state.vents.forEach((vent, idx) => {
      const status = getVentStatus(vent.phase);
      const isCleared = idx < state.crossingIndex;
      const isCurrent = idx === state.crossingIndex;

      const card = document.createElement("div");
      card.className = "vent-card";
      if (isCleared) {
        card.classList.add("cleared");
      } else {
        if (isCurrent) card.classList.add("current");
        if (status === "WARNING") card.classList.add("warning");
        if (status === "ERUPTING") card.classList.add("erupting");
      }

      card.innerHTML = `
        <span class="vent-title">${vent.name} ${isCurrent ? "(NEXT)" : ""}</span>
        <span class="vent-state">${isCleared ? "CLEARED" : status}</span>
      `;
      el.ventsTrack.appendChild(card);
    });
  }

  function crossNextVent() {
    if (state.crossingIndex >= state.vents.length) return;
    const vent = state.vents[state.crossingIndex];
    const status = getVentStatus(vent.phase);

    if (status === "ERUPTING") {
      state.crossingIndex = 0;
      logEvent(`${vent.name} ERUPTING! Operator pushed back to Zone 0.`);
    } else {
      state.crossingIndex += 1;
      if (state.crossingIndex >= state.vents.length) {
        logEvent(`Crossed ${vent.name} safely. All volcanic vents cleared!`, true);
      } else {
        logEvent(`Crossed ${vent.name} during ${status} interval.`, true);
      }
    }
    renderVents();
  }

  function resetCrossing() {
    state.crossingIndex = 0;
    logEvent("Volcanic vent crossing reset to Zone 0.");
    renderVents();
  }

  function renderDualThermopiles(totalPower) {
    const REQUIRED_W = 4.5;
    const alphaPct = state.alphaSplit;
    const betaPct = 100 - alphaPct;
    const alphaPower = totalPower * (alphaPct / 100);
    const betaPower = totalPower * (betaPct / 100);

    const alphaActive = state.active && alphaPower >= REQUIRED_W;
    const betaActive = state.active && betaPower >= REQUIRED_W;
    const activeCount = (alphaActive ? 1 : 0) + (betaActive ? 1 : 0);

    el.splitVal.textContent = `${alphaPct}% / ${betaPct}%`;
    el.dualStatusTag.textContent = `${activeCount} / 2 ACTIVE`;

    el.alphaPowerTag.textContent = `${alphaPower.toFixed(2)} W / ${REQUIRED_W.toFixed(2)} W`;
    el.betaPowerTag.textContent = `${betaPower.toFixed(2)} W / ${REQUIRED_W.toFixed(2)} W`;

    el.alphaCard.classList.toggle("active", alphaActive);
    el.betaCard.classList.toggle("active", betaActive);

    el.alphaBadge.classList.toggle("active", alphaActive);
    el.betaBadge.classList.toggle("active", betaActive);
    el.alphaBadge.textContent = alphaActive ? "ACTIVE" : "INACTIVE";
    el.betaBadge.textContent = betaActive ? "ACTIVE" : "INACTIVE";
  }

  function renderPlatforms() {
    const [p1, p2] = state.platforms;
    const p1In = p1.pos >= 35 && p1.pos <= 65;
    const p2In = p2.pos >= 35 && p2.pos <= 65;

    el.platform1.style.left = `${p1.pos}%`;
    el.platform2.style.left = `${p2.pos}%`;
    el.platform1.classList.toggle("in-zone", p1In);
    el.platform2.classList.toggle("in-zone", p2In);

    el.holdP1Btn.textContent = p1.held ? "Release P1" : "Hold P1";
    el.holdP2Btn.textContent = p2.held ? "Release P2" : "Hold P2";

    if (state.lavaCleared) {
      el.lavaCrossingTag.textContent = "CLEARED";
    } else if (p1In && p2In) {
      el.lavaCrossingTag.textContent = "BRIDGE READY";
    } else {
      el.lavaCrossingTag.textContent = "UNBRIDGED";
    }
  }

  function toggleHoldPlatform(index) {
    state.platforms[index].held = !state.platforms[index].held;
    renderPlatforms();
  }

  function crossLavaGap() {
    const bothAligned = state.platforms.every((p) => p.pos >= 35 && p.pos <= 65);
    if (bothAligned) {
      state.lavaCleared = true;
      logEvent("Crossed lava gap safely across aligned basalt platforms!", true);
    } else {
      state.lavaCleared = false;
      logEvent("Lava gap unbridged! Align both P1 and P2 in the 35%–65% zone.");
    }
    renderPlatforms();
  }

  function renderFogTargets() {
    const totalTargets = state.fogNodes.filter((n) => n.hasTarget).length;
    const activeTargets = state.fogNodes.filter((n) => n.activated).length;
    el.targetsStatusTag.textContent =
      activeTargets === totalTargets
        ? "ALL TARGETS ACTIVE"
        : `${activeTargets} / ${totalTargets} TARGETS ACTIVE`;

    el.fogSector.classList.toggle("scanned", state.fogScanned);
    el.targetGrid.innerHTML = "";

    state.fogNodes.forEach((node) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "target-node";
      if (node.activated) {
        btn.classList.add("activated");
        btn.textContent = "TARGET ACTIVE";
      } else if (state.fogScanned && node.hasTarget) {
        btn.classList.add("has-target");
        btn.textContent = "HEAT SIGNAL";
      } else {
        btn.textContent = `SECTOR ${node.id + 1}`;
      }
      btn.addEventListener("click", () => activateFogNode(node.id));
      el.targetGrid.appendChild(btn);
    });
  }

  function pulseScanner() {
    if (state.fogScanned) return;
    state.fogScanned = true;
    logEvent("Thermal scanner pulsed: drifting fog cleared for 3 seconds.");
    renderFogTargets();
    setTimeout(() => {
      state.fogScanned = false;
      renderFogTargets();
    }, 3000);
  }

  function activateFogNode(id) {
    const node = state.fogNodes.find((n) => n.id === id);
    if (!node || node.activated) return;
    if (!node.hasTarget) {
      logEvent(`Sector ${id + 1}: no thermal target detected.`);
      return;
    }
    node.activated = true;
    logEvent(`Hidden thermal target in Sector ${id + 1} ACTIVATED!`, true);
    renderFogTargets();
  }

  function renderSwitches() {
    const total = state.switchSequence.length;
    const done = state.switchProgress >= total;
    el.sequenceStatusTag.textContent = done
      ? "SEQUENCE COMPLETE"
      : `${state.switchProgress} / ${total} ACTIVATED`;

    el.switchesGrid.innerHTML = "";
    ["SW-1", "SW-2", "SW-3", "SW-4"].forEach((label) => {
      const idxInSeq = state.switchSequence.indexOf(label);
      const isActivated = idxInSeq < state.switchProgress;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `switch-btn${isActivated ? " active" : ""}`;
      btn.textContent = isActivated ? `${label} ✓` : label;
      btn.disabled = isActivated || done;
      btn.addEventListener("click", () => pressSwitch(label));
      el.switchesGrid.appendChild(btn);
    });
  }

  function pressSwitch(label) {
    if (state.switchProgress >= state.switchSequence.length) return;
    const expected = state.switchSequence[state.switchProgress];
    if (label === expected) {
      state.switchProgress += 1;
      if (state.switchProgress === state.switchSequence.length) {
        logEvent("Thermal switch sequence COMPLETE!", true);
      } else {
        logEvent(`Switch ${label} activated (${state.switchProgress}/${state.switchSequence.length}).`, true);
      }
    } else {
      state.switchProgress = 0;
      logEvent(`Sequence fault! Expected ${expected}, got ${label}. Sequence reset.`);
    }
    renderSwitches();
  }

  function renderAllocation() {
    el.allocationBankTag.textContent = `Available: ${state.thermalBank} TEU`;
    el.allocationGrid.innerHTML = "";

    state.subsystems.forEach((sub) => {
      const card = document.createElement("div");
      card.className = `alloc-card${sub.powered ? " online" : ""}`;
      card.innerHTML = `
        <span class="door-name">${sub.name}</span>
        <span class="mono-tag">${sub.powered ? "ONLINE" : `Requires ${sub.cost} TEU`}</span>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = sub.powered ? "btn btn-secondary" : "btn btn-primary";
      btn.textContent = sub.powered ? `Reclaim (+${sub.cost} TEU)` : `Allocate (${sub.cost} TEU)`;
      btn.disabled = !sub.powered && state.thermalBank < sub.cost;
      btn.addEventListener("click", () => toggleSubsystem(sub.id));

      card.appendChild(btn);
      el.allocationGrid.appendChild(card);
    });
  }

  function toggleSubsystem(id) {
    const sub = state.subsystems.find((s) => s.id === id);
    if (!sub) return;
    if (sub.powered) {
      sub.powered = false;
      state.thermalBank += sub.cost;
      logEvent(`Reclaimed ${sub.cost} TEU from ${sub.name}.`);
    } else if (state.thermalBank >= sub.cost) {
      state.thermalBank -= sub.cost;
      sub.powered = true;
      logEvent(`Allocated ${sub.cost} TEU to ${sub.name} (ONLINE).`, true);
    }
    updateUI();
  }

  function renderPathways() {
    const activeCount = state.pathways.filter((p) => p.active).length;
    el.pathwaysStatusTag.textContent =
      activeCount === state.pathways.length
        ? "BOTH MECHANISMS ACTIVE"
        : `${activeCount} / ${state.pathways.length} MECHANISMS ACTIVE`;

    el.pathwaysGrid.innerHTML = "";
    state.pathways.forEach((p) => {
      const card = document.createElement("div");
      card.className = `dual-card${p.active ? " active" : ""}`;
      const stateLabel = p.active
        ? `${p.mechanism}: ACTIVE`
        : p.explored
          ? `${p.mechanism} located (Ready)`
          : "Unexplored pathway";

      card.innerHTML = `
        <span class="door-name">${p.name}</span>
        <span class="mono-tag">${stateLabel}</span>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = p.explored && !p.active ? "btn btn-primary" : "btn btn-secondary";
      btn.textContent = p.active
        ? "Mechanism Active"
        : p.explored
          ? `Activate ${p.mechanism}`
          : "Explore Pathway";
      btn.disabled = p.active;
      btn.addEventListener("click", () => handlePathwayAction(p.id));

      card.appendChild(btn);
      el.pathwaysGrid.appendChild(card);
    });
  }

  function handlePathwayAction(id) {
    const p = state.pathways.find((item) => item.id === id);
    if (!p || p.active) return;
    if (!p.explored) {
      p.explored = true;
      logEvent(`Explored ${p.name} and discovered ${p.mechanism}.`);
    } else {
      p.active = true;
      logEvent(`Activated ${p.mechanism} in ${p.name}!`, true);
    }
    renderPathways();
  }

  function renderPlates() {
    const allMatched = state.plates.every((p) => p.angle === p.target);
    if (allMatched && !state.exitUnlocked) {
      state.exitUnlocked = true;
      logEvent("All thermopile plates aligned! EXIT UNLOCKED!", true);
    } else if (!allMatched && state.exitUnlocked) {
      state.exitUnlocked = false;
      logEvent("Thermopile plate misaligned. Exit locked.");
    }

    el.exitBadge.classList.toggle("active", state.exitUnlocked);
    el.exitBadge.textContent = state.exitUnlocked ? "EXIT UNLOCKED" : "EXIT LOCKED";
    el.platesGrid.innerHTML = "";

    state.plates.forEach((plate) => {
      const matched = plate.angle === plate.target;
      const card = document.createElement("div");
      card.className = `plate-card${matched ? " matched" : ""}`;
      card.innerHTML = `
        <span class="door-name">${plate.name}</span>
        <div class="plate-dial" style="transform: rotate(${plate.angle}deg)" role="button" tabindex="0" aria-label="Rotate ${plate.name}">
          <div class="plate-marker"></div>
        </div>
        <span class="mono-tag">${plate.angle}° / Target ${plate.target}°</span>
      `;
      const dial = card.querySelector(".plate-dial");
      dial.addEventListener("click", () => rotatePlate(plate.id));
      el.platesGrid.appendChild(card);
    });
  }

  function rotatePlate(id) {
    const plate = state.plates.find((p) => p.id === id);
    if (!plate) return;
    plate.angle = (plate.angle + 90) % 360;
    renderPlates();
  }

  function renderEscape() {
    const pressureOk = state.pressure >= 110 && state.pressure <= 150;
    const tempOk = state.chamberTemp >= 450 && state.chamberTemp <= 600;
    const ready = pressureOk && tempOk;

    el.pressureVal.textContent = `${state.pressure} kPa`;
    el.chamberTempVal.textContent = `${state.chamberTemp} °C`;

    el.escapeBadge.classList.toggle("active", state.escaped || ready);
    if (state.escaped) {
      el.escapeBadge.textContent = "ESCAPED!";
      el.escapeBtn.disabled = true;
      el.escapeBtn.textContent = "Chamber Escaped";
    } else if (ready) {
      el.escapeBadge.textContent = "READY TO ESCAPE";
      el.escapeBtn.disabled = false;
    } else {
      el.escapeBadge.textContent = "UNSTABLE";
      el.escapeBtn.disabled = true;
    }
  }

  function escapeChamber() {
    state.escaped = true;
    logEvent("Volcanic pressure and temperature balanced! Escaped the chamber!", true);
    renderEscape();
  }

  function renderPuzzleLevels() {
    const solved = state.puzzleLevels.every((lvl) => lvl.energy === lvl.target);
    if (solved && !state.puzzleSolved) {
      state.puzzleSolved = true;
      logEvent("Multi-level basalt puzzle SOLVED!", true);
    }

    el.puzzleBadge.classList.toggle("active", solved);
    el.puzzleBadge.textContent = solved ? "PUZZLE SOLVED" : "UNSOLVED";
    el.puzzleLevelsGrid.innerHTML = "";

    state.puzzleLevels.forEach((lvl) => {
      const matched = lvl.energy === lvl.target;
      const card = document.createElement("div");
      card.className = `alloc-card${matched ? " online" : ""}`;
      card.innerHTML = `
        <span class="door-name">${lvl.name}</span>
        <span class="mono-tag">${lvl.energy} TEU / Target ${lvl.target} TEU</span>
      `;
      el.puzzleLevelsGrid.appendChild(card);
    });
  }

  function transferBasaltEnergy() {
    const fromIdx = Number(el.transferFromSelect.value);
    const toIdx = Number(el.transferToSelect.value);
    if (fromIdx === toIdx) {
      logEvent("Select two different basalt levels to transfer energy.");
      return;
    }
    const source = state.puzzleLevels[fromIdx];
    const target = state.puzzleLevels[toIdx];
    if (source.energy < 15) {
      logEvent(`${source.name} has insufficient energy to transfer 15 TEU.`);
      return;
    }
    source.energy -= 15;
    target.energy += 15;
    logEvent(`Transferred 15 TEU from ${source.name} to ${target.name}.`);
    renderPuzzleLevels();
  }

  function resetPuzzle() {
    state.puzzleLevels[0].energy = 75;
    state.puzzleLevels[1].energy = 30;
    state.puzzleLevels[2].energy = 30;
    state.puzzleSolved = false;
    logEvent("Multi-level basalt puzzle reset.");
    renderPuzzleLevels();
  }

  function renderMovingTargets() {
    const [t1, t2] = state.movingTargets;
    const activeCount = (t1.active ? 1 : 0) + (t2.active ? 1 : 0);
    el.movingTargetsTag.textContent =
      activeCount === 2 ? "ALL MOVING TARGETS ACTIVE" : `${activeCount} / 2 ACTIVE`;

    el.movingTarget1.style.left = `${t1.pos}%`;
    el.movingTarget2.style.left = `${t2.pos}%`;
    el.movingTarget1.classList.toggle("active", t1.active);
    el.movingTarget2.classList.toggle("active", t2.active);
    el.activateT1Btn.disabled = t1.active;
    el.activateT2Btn.disabled = t2.active;
  }

  function activateMovingTarget(index) {
    const target = state.movingTargets[index];
    if (!target || target.active) return;
    if (target.pos >= 40 && target.pos <= 70) {
      logEvent(`Target T${index + 1} obscured by thick volcanic fog! Wait until it clears.`);
      return;
    }
    target.active = true;
    logEvent(`Moving Target T${index + 1} ACTIVATED!`, true);
    renderMovingTargets();
  }

  function renderTimedChallenge() {
    const tc = state.timedChallenge;
    el.timedBadge.classList.toggle("active", tc.completed);
    if (tc.completed) {
      el.timedBadge.textContent = "CHALLENGE COMPLETE";
    } else if (tc.running) {
      el.timedBadge.textContent = `RUNNING · ${tc.timeLeft}s`;
    } else if (tc.timeLeft === 0) {
      el.timedBadge.textContent = "TIME EXPIRED";
    } else {
      el.timedBadge.textContent = `READY · ${tc.timeLeft}s`;
    }

    el.startTimedBtn.disabled = tc.running;
    el.dualLaneGrid.innerHTML = "";

    tc.nodes.forEach((node) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `switch-btn${node.synced ? " active" : ""}`;
      btn.textContent = node.synced ? `${node.lane} · ${node.id} ✓` : `${node.lane} · ${node.id}`;
      btn.disabled = !tc.running || node.synced || tc.completed;
      btn.addEventListener("click", () => syncLaneNode(node.id));
      el.dualLaneGrid.appendChild(btn);
    });
  }

  function startTimedChallenge() {
    const tc = state.timedChallenge;
    tc.running = true;
    tc.completed = false;
    tc.timeLeft = 20;
    tc.nodes.forEach((n) => {
      n.synced = false;
    });
    logEvent("Dual-Lane Timed Challenge started (20s).");
    renderTimedChallenge();
  }

  function syncLaneNode(id) {
    const tc = state.timedChallenge;
    if (!tc.running || tc.completed) return;
    const node = tc.nodes.find((n) => n.id === id);
    if (!node || node.synced) return;
    node.synced = true;
    if (tc.nodes.every((n) => n.synced)) {
      tc.completed = true;
      tc.running = false;
      logEvent(`Dual-Lane Timed Challenge COMPLETE with ${tc.timeLeft}s remaining!`, true);
    }
    renderTimedChallenge();
  }

  function renderGears() {
    const passageOpen = state.gears.every((g) => g.locked && g.angle === 0);
    el.passageBadge.classList.toggle("active", passageOpen);
    el.passageBadge.textContent = passageOpen ? "PASSAGE OPEN" : "PASSAGE BLOCKED";

    el.gearsGrid.innerHTML = "";
    state.gears.forEach((gear) => {
      const aligned = gear.locked && gear.angle === 0;
      const card = document.createElement("div");
      card.className = `plate-card${aligned ? " matched" : ""}`;
      card.innerHTML = `
        <span class="door-name">${gear.name}</span>
        <div class="plate-dial" style="transform: rotate(${gear.angle}deg)">
          <div class="plate-marker"></div>
        </div>
        <span class="mono-tag">${gear.angle}° (Target 0°)</span>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = gear.locked ? "btn btn-secondary" : "btn btn-primary";
      btn.textContent = gear.locked ? "Unlock" : "Lock";
      btn.addEventListener("click", () => toggleGearLock(gear.id));
      card.appendChild(btn);
      el.gearsGrid.appendChild(card);
    });
  }

  function toggleGearLock(id) {
    const gear = state.gears.find((g) => g.id === id);
    if (!gear) return;
    gear.locked = !gear.locked;
    if (gear.locked && gear.angle === 0) {
      logEvent(`${gear.name} locked at 0°!`, true);
    } else if (gear.locked) {
      logEvent(`${gear.name} locked at ${gear.angle}° (needs 0°).`);
    }
    if (state.gears.every((g) => g.locked && g.angle === 0)) {
      logEvent("All volcanic gears aligned! Safe passage OPEN!", true);
    }
    renderGears();
  }

  function renderEmergencyCooling() {
    const overheating = state.active && state.tHot > 950;
    el.overheatBadge.classList.toggle("danger", overheating);
    el.overheatBadge.classList.toggle("active", !overheating);
    el.overheatBadge.textContent = overheating ? "OVERHEAT WARNING" : "NOMINAL";
    el.emergencyCoolBtn.disabled = !overheating;
  }

  function activateEmergencyCooling() {
    if (!state.active || state.tHot <= 950) return;
    state.tHot = Math.max(400, state.tHot - 200);
    el.hotTempInput.value = String(state.tHot);
    logEvent(`Emergency cooling engaged! T_hot reduced to ${state.tHot} °C.`, true);
    updateUI();
  }

  function updateUI() {
    const deltaT = Math.max(0, state.tHot - state.tCold);
    const rInternal = state.junctions * RESISTANCE_PER_PAIR;
    const efficiency = state.basaltConnected ? 1.25 : 1;
    const voc = state.active ? state.junctions * SEEBECK_V_PER_C * deltaT * efficiency : 0;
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
    renderEmbers();
    renderDoors();
    renderBasalt();
    renderSurfaceBalance(power);
    renderVents();
    renderDualThermopiles(power);
    renderPlatforms();
    renderFogTargets();
    renderSwitches();
    renderAllocation();
    renderPathways();
    renderPlates();
    renderEscape();
    renderPuzzleLevels();
    renderMovingTargets();
    renderTimedChallenge();
    renderGears();
    renderEmergencyCooling();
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

  el.spawnEmberBtn.addEventListener("click", () => {
    spawnEmber();
    logEvent("Scanned magma vents for cooling embers.");
  });

  el.shuffleBasaltBtn.addEventListener("click", shuffleBasalt);
  el.crossVentBtn.addEventListener("click", crossNextVent);
  el.resetCrossingBtn.addEventListener("click", resetCrossing);
  el.splitInput.addEventListener("input", (e) => {
    state.alphaSplit = Number(e.target.value);
    updateUI();
  });

  el.holdP1Btn.addEventListener("click", () => toggleHoldPlatform(0));
  el.holdP2Btn.addEventListener("click", () => toggleHoldPlatform(1));
  el.crossLavaBtn.addEventListener("click", crossLavaGap);
  el.pulseScannerBtn.addEventListener("click", pulseScanner);
  el.pressureInput.addEventListener("input", (e) => {
    state.pressure = Number(e.target.value);
    renderEscape();
  });
  el.chamberTempInput.addEventListener("input", (e) => {
    state.chamberTemp = Number(e.target.value);
    renderEscape();
  });
  el.escapeBtn.addEventListener("click", escapeChamber);
  el.transferEnergyBtn.addEventListener("click", transferBasaltEnergy);
  el.resetPuzzleBtn.addEventListener("click", resetPuzzle);
  el.activateT1Btn.addEventListener("click", () => activateMovingTarget(0));
  el.activateT2Btn.addEventListener("click", () => activateMovingTarget(1));
  el.startTimedBtn.addEventListener("click", startTimedChallenge);
  el.emergencyCoolBtn.addEventListener("click", activateEmergencyCooling);

  // Smooth platform movement loop
  setInterval(() => {
    state.platforms.forEach((p) => {
      if (p.held) return;
      p.pos += p.dir * p.speed;
      if (p.pos >= 92) {
        p.pos = 92;
        p.dir = -1;
      } else if (p.pos <= 8) {
        p.pos = 8;
        p.dir = 1;
      }
    });
    renderPlatforms();
    state.movingTargets.forEach((t) => {
      if (t.active) return;
      t.pos += t.dir * t.speed;
      if (t.pos >= 92) {
        t.pos = 92;
        t.dir = -1;
      } else if (t.pos <= 8) {
        t.pos = 8;
        t.dir = 1;
      }
    });
    renderMovingTargets();
  }, 100);

  // Periodic ember cooling & spawning + volcanic vent cycling
  setInterval(() => {
    let changed = false;
    state.vents.forEach((v) => {
      v.phase += 1;
    });
    renderVents();
    state.embers.forEach((e) => {
      e.ttl -= 1;
      changed = true;
    });
    const before = state.embers.length;
    state.embers = state.embers.filter((e) => e.ttl > 0);
    if (state.embers.length < before) {
      logEvent("A cooling ember extinguished before collection.");
    }
    if (state.active && Math.random() < 0.35 && state.embers.length < 4) {
      spawnEmber();
      changed = true;
    }
    if (changed) renderEmbers();
    if (state.timedChallenge.running) {
      state.timedChallenge.timeLeft -= 1;
      if (state.timedChallenge.timeLeft <= 0) {
        state.timedChallenge.timeLeft = 0;
        state.timedChallenge.running = false;
        logEvent("Dual-Lane Timed Challenge expired! Try again.");
      }
      renderTimedChallenge();
    }
    state.gears.forEach((g) => {
      if (!g.locked) {
        g.angle = (g.angle + 90) % 360;
      }
    });
    renderGears();
  }, 1000);

  logEvent("Magma Thermopile initialized in STANDBY.");
  updateUI();
})();
