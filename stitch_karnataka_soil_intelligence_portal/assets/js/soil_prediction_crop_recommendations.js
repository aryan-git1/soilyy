(function () {
  const form = document.getElementById("predictForm");
  const feedback = document.getElementById("predictionFeedback");
  const reportFeedback = document.getElementById("reportFeedback");
  const saveButton = document.getElementById("saveReportBtn");
  const reportList = document.getElementById("savedReportsList");
  const reportStatus = document.getElementById("savedReportsStatus");
  const signInLink = document.getElementById("signInToSaveReports");
  let latestInput = null;

  function displayMessage(element, message, isError) {
    element.textContent = message;
    element.hidden = false;
    element.classList.toggle("text-light-error", Boolean(isError));
  }

  function readInput() {
    return {
      ph: Number(document.getElementById("inPh").value),
      moisture: Number(document.getElementById("inMoisture").value),
      n: Number(document.getElementById("inN").value),
      p: Number(document.getElementById("inP").value),
      k: Number(document.getElementById("inK").value),
      temp: Number(document.getElementById("inTemp").value),
      rain: Number(document.getElementById("inRain").value),
      relative_humidity: optionalNumber("inRelativeHumidity"),
      model_rainfall_mm: optionalNumber("inModelRainfall"),
      soil: document.getElementById("inSoil").value
    };
  }

  function optionalNumber(id) {
    const value = document.getElementById(id).value.trim();
    return value === "" ? null : Number(value);
  }

  function renderExperimentalMl(result) {
    const status = document.getElementById("experimentalMlStatus");
    const list = document.getElementById("experimentalMlResults");
    list.replaceChildren();

    if (!result.available) {
      let details = "";
      if (result.missing_fields && result.missing_fields.length) {
        details = ` Missing: ${result.missing_fields.join(", ")}.`;
      } else if (result.out_of_range_features && result.out_of_range_features.length) {
        details = ` Outside observed range: ${result.out_of_range_features
          .map((feature) => `${feature.feature} (${feature.value}; ${feature.minimum}–${feature.maximum})`)
          .join(", ")}.`;
      }
      status.textContent = `${result.reason}${details}`;
      return;
    }

    status.textContent =
      `Internal stratified holdout accuracy: ${result.evaluation.accuracy_percent}%. ` +
      "This is not a Karnataka validation result.";
    result.suggestions.forEach((suggestion, index) => {
      const item = document.createElement("li");
      item.className = "flex items-center justify-between gap-gutter-md border-b border-light-outline-variant py-gutter-sm";
      const crop = document.createElement("span");
      crop.className = "font-body text-body-md text-light-on-surface";
      crop.textContent = `${index + 1}. ${suggestion.crop}`;
      const votes = document.createElement("span");
      votes.className = "font-label text-label-sm text-light-on-surface-variant";
      votes.textContent = `${suggestion.tree_vote_share_percent}% tree vote share`;
      item.append(crop, votes);
      list.appendChild(item);
    });
  }

  function renderPrediction(result) {
    document.getElementById("resSoilName").textContent = result.soil_class;
    document.getElementById("resFertilityBadge").textContent = `Fertility: ${result.fertility}`;
    document.getElementById("resCondition").textContent = result.condition;
    document.getElementById("resFert").textContent = result.fertilizer;
    document.getElementById("resImprove").textContent = result.improvement;
    renderExperimentalMl(result.experimental_ml);

    const list = document.getElementById("top5List");
    const tableBody = document.getElementById("compareTableBody");
    list.replaceChildren();
    tableBody.replaceChildren();

    result.top_crops.forEach((crop, index) => {
      const row = document.createElement("div");
      row.className = "flex items-center justify-between gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low";

      const identity = document.createElement("div");
      identity.className = "flex items-center gap-gutter-md";
      const rank = document.createElement("span");
      rank.className = "w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0";
      rank.textContent = String(index + 1);
      const details = document.createElement("div");
      const name = document.createElement("p");
      name.className = "font-headline text-title-md text-light-on-surface";
      name.textContent = crop.name;
      const description = document.createElement("p");
      description.className = "font-label text-label-sm text-light-on-surface-variant";
      description.textContent = `${crop.soil} • ${crop.season} • Optimal pH ${crop.ph_min}–${crop.ph_max}`;
      details.append(name, description);
      identity.append(rank, details);

      const scoreBox = document.createElement("div");
      scoreBox.className = "text-right shrink-0";
      const score = document.createElement("span");
      score.className = "font-mono text-title-md text-light-primary tabular-nums";
      score.textContent = `${crop.score}%`;
      const scoreLabel = document.createElement("p");
      scoreLabel.className = "font-label text-label-sm text-light-on-surface-variant";
      scoreLabel.textContent = "Est. Match";
      scoreBox.append(score, scoreLabel);
      row.append(identity, scoreBox);
      list.appendChild(row);

      const tableRow = document.createElement("tr");
      tableRow.className = "hover:bg-light-surface-container-low transition-colors duration-state-change";
      [
        crop.name,
        crop.soil,
        `${crop.ph_min} – ${crop.ph_max}`,
        `${crop.rain_min}–${crop.rain_max} mm`,
        crop.season,
        `${crop.score}%`
      ].forEach((value, cellIndex) => {
        const cell = document.createElement("td");
        cell.className = cellIndex === 0
          ? "px-gutter-md py-gutter-sm font-body text-body-md font-medium text-light-on-surface"
          : "px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant";
        cell.textContent = String(value);
        tableRow.appendChild(cell);
      });
      tableBody.appendChild(tableRow);
    });
  }

  async function runPrediction(event) {
    if (event) {
      event.preventDefault();
    }
    if (!form.reportValidity()) {
      return;
    }

    const input = readInput();
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    feedback.hidden = true;
    try {
      const result = await window.KsiApi.post("/api/v1/predictions", input);
      latestInput = input;
      renderPrediction(result);
      feedback.hidden = true;
      saveButton.disabled = false;
    } catch (error) {
      displayMessage(
        feedback,
        error instanceof window.KsiApi.ApiError
          ? error.message
          : "The prediction service is unavailable. Try again when the local backend is running.",
        true
      );
    } finally {
      submitButton.disabled = false;
    }
  }

  function renderReports(reports) {
    reportList.replaceChildren();
    if (reports.length === 0) {
      reportStatus.textContent = "No saved reports yet.";
      return;
    }

    reportStatus.textContent = `${reports.length} saved report${reports.length === 1 ? "" : "s"}.`;
    reports.forEach((report) => {
      const item = document.createElement("li");
      item.className = "flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant py-gutter-sm";
      const summary = document.createElement("span");
      summary.className = "text-body-md text-light-on-surface";
      summary.textContent = `${report.result.soil_class} • ${new Date(report.created_at * 1000).toLocaleString()}`;
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "font-label text-label-sm text-light-error hover:underline";
      removeButton.textContent = "Delete";
      removeButton.addEventListener("click", async () => {
        removeButton.disabled = true;
        try {
          await window.KsiApi.delete(`/api/v1/reports/${encodeURIComponent(report.id)}`);
          await loadReports();
        } catch (error) {
          displayMessage(
            reportFeedback,
            error instanceof window.KsiApi.ApiError ? error.message : "The report could not be deleted.",
            true
          );
          removeButton.disabled = false;
        }
      });
      item.append(summary, removeButton);
      reportList.appendChild(item);
    });
  }

  async function loadReports() {
    try {
      const status = await window.KsiApi.get("/api/v1/auth/status");
      if (!status.authenticated) {
        signInLink.hidden = false;
        reportStatus.textContent = "Sign in to save and view your private soil reports.";
        reportList.replaceChildren();
        return;
      }
      const reports = await window.KsiApi.get("/api/v1/reports");
      signInLink.hidden = true;
      renderReports(reports);
    } catch (error) {
      if (error instanceof window.KsiApi.ApiError && error.status === 401) {
        signInLink.hidden = false;
        reportStatus.textContent = "Sign in to save and view your private soil reports.";
      } else {
        displayMessage(
          reportFeedback,
          error instanceof window.KsiApi.ApiError
            ? error.message
            : "Saved reports could not be loaded from the local API.",
          true
        );
      }
    }
  }

  form.addEventListener("submit", runPrediction);

  saveButton.addEventListener("click", async () => {
    if (!latestInput) {
      displayMessage(reportFeedback, "Run a prediction before saving a report.", true);
      return;
    }
    saveButton.disabled = true;
    reportFeedback.hidden = true;
    try {
      await window.KsiApi.post("/api/v1/reports", { inputs: latestInput });
      displayMessage(reportFeedback, "Your report was saved to your account.", false);
      await loadReports();
    } catch (error) {
      if (error instanceof window.KsiApi.ApiError && error.status === 401) {
        displayMessage(reportFeedback, "Sign in before saving a report.", true);
      } else {
        displayMessage(
          reportFeedback,
          error instanceof window.KsiApi.ApiError ? error.message : "The report could not be saved.",
          true
        );
      }
    } finally {
      saveButton.disabled = false;
    }
  });

  document.getElementById("predictForm").addEventListener("change", () => {
    latestInput = null;
    saveButton.disabled = true;
  });

  window.KsiApi.get("/api/v1/crops")
    .then((crops) => {
      document.getElementById("cropApiStatus").textContent =
        `${crops.length} crop profiles are served by the local API.`;
    })
    .catch((error) => {
      displayMessage(
        feedback,
        error instanceof window.KsiApi.ApiError ? error.message : "Crop data could not be loaded.",
        true
      );
    });

  loadReports();
  runPrediction();
})();
