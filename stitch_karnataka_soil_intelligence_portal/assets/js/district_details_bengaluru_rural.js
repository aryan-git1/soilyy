const CROPS_BY_CATEGORY = {
      'Cereals': [
        { name: 'Finger Millet (Ragi)', icon: 'grass', season: 'Kharif (Jun–Oct)', water: 'Low–Moderate (450–650 mm)', soil: 'Well-drained Red Loamy (pH 5.5–7.5)', why: 'Thrives in Bengaluru Rural red sandy loams with moderate monsoon rainfall and high drought resilience.', score: '94%' },
        { name: 'Maize', icon: 'agriculture', season: 'Kharif / Rabi', water: 'Moderate (500–750 mm)', soil: 'Deep fertile Red Loam (pH 6.0–7.5)', why: 'Responds strongly to balanced NPK fertilization and supplemental protective irrigation.', score: '87%' },
        { name: 'Paddy (Irrigated)', icon: 'water_drop', season: 'Kharif (Tank/Borewell)', water: 'High (1100–1300 mm)', soil: 'Clay-loam valley pockets (pH 5.5–7.0)', why: 'Suitable in low-lying tank-fed valley strips with higher clay content.', score: '76%' }
      ],
      'Pulses': [
        { name: 'Red Gram (Tur / Pigeonpea)', icon: 'spa', season: 'Kharif (Jun–Dec)', water: 'Low (400–600 mm)', soil: 'Well-drained Red Loam (pH 6.0–7.5)', why: 'Deep taproot extracts subsoil moisture; ideal intercrop with Ragi in Eastern Dry Zone.', score: '88%' },
        { name: 'Field Bean (Avare)', icon: 'eco', season: 'Kharif / Late Kharif', water: 'Low (350–500 mm)', soil: 'Red Sandy Loam (pH 6.0–7.5)', why: 'Traditional high-value pulse crop suited to cool post-monsoon nights in Bengaluru Rural.', score: '85%' }
      ],
      'Oilseeds': [
        { name: 'Groundnut', icon: 'grain', season: 'Kharif / Summer', water: 'Moderate (500–650 mm)', soil: 'Friable Red Sandy Loam (pH 6.0–7.2)', why: 'Loose sandy-loam topsoil allows easy peg penetration and clean pod development.', score: '84%' },
        { name: 'Sunflower', icon: 'wb_sunny', season: 'Rabi / Summer', water: 'Low–Moderate (450–600 mm)', soil: 'Neutral Red/Mixed Loam (pH 6.5–7.8)', why: 'Short-duration oilseed suited for residual soil moisture after Kharif harvest.', score: '80%' }
      ],
      'Vegetables': [
        { name: 'Tomato', icon: 'nutrition', season: 'Rabi / Summer', water: 'Moderate (Drip Ideal)', soil: 'Well-drained Red Loam (pH 6.0–7.0)', why: 'Moderate temperatures and well-aerated red loams minimize root rot and boost fruit quality.', score: '86%' },
        { name: 'French Beans & Cabbage', icon: 'local_florist', season: 'Kharif / Rabi', water: 'Moderate (450–600 mm)', soil: 'Organic-enriched Red Loam (pH 6.0–7.2)', why: 'Peri-urban market proximity and mild 24°C climate support year-round vegetable rotation.', score: '85%' }
      ],
      'Fruits': [
        { name: 'Mango (Mallika / Alphonso)', icon: 'park', season: 'Perennial', water: 'Low–Moderate', soil: 'Deep Red Loam (pH 5.8–7.5)', why: 'Deep well-drained red soils prevent waterlogging and promote flowering in dry winters.', score: '89%' },
        { name: 'Grapes (Bangalore Blue / Dilkush)', icon: 'yard', season: 'Perennial', water: 'Moderate (Drip)', soil: 'Sandy Loam (pH 6.5–7.5)', why: 'Well-drained red gravelly loams around Doddaballapura & Devanahalli produce high-brix berries.', score: '86%' }
      ],
      'Commercial crops': [
        { name: 'Mulberry (Sericulture)', icon: 'forest', season: 'Perennial', water: 'Moderate (Drip/Furrow)', soil: 'Deep Red Loamy Soil (pH 6.2–7.2)', why: 'Backbone of rural farm income in Bengaluru Rural; thrives in well-drained red loams.', score: '91%' },
        { name: 'Coconut', icon: 'nature', season: 'Perennial', water: 'Moderate–High', soil: 'Deep Red Sandy Loam (pH 5.5–7.5)', why: 'Performs well in valley fringes with supplemental irrigation.', score: '82%' }
      ]
    };

    let activeDistrict = 'Bengaluru Rural';
    let activeCrops = [];

    function renderBestCrops(crops) {
      const grid = document.getElementById('bestCropsGrid');
      grid.replaceChildren();
      crops.forEach(c => {
        const card = document.createElement('article');
        card.setAttribute('data-component-id', 'card-elevated');
        card.setAttribute('data-component-type', 'card');
        card.setAttribute('data-component-variant', 'elevated');
        card.className = 'h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant';
        const heading = document.createElement('div');
        heading.className = 'flex items-start justify-between gap-gutter-sm';
        const text = document.createElement('div');
        const category = document.createElement('span');
        category.className = 'font-label text-label-sm text-light-secondary';
        category.textContent = c.cat;
        const name = document.createElement('h3');
        name.className = 'font-headline text-title-lg text-light-on-surface mt-gutter-xs';
        name.textContent = c.name;
        text.append(category, name);
        const score = document.createElement('span');
        score.className = 'font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-primary tabular-nums';
        score.textContent = `${c.score} Match`;
        heading.append(text, score);

        const description = document.createElement('p');
        description.className = 'font-body text-body-md text-light-on-surface-variant';
        description.textContent = 'District profile estimate. Confirm crop suitability with current local agronomic guidance.';
        const seasonLine = document.createElement('p');
        seasonLine.className = 'pt-gutter-sm border-t border-light-outline-variant font-label text-label-sm text-light-on-surface-variant';
        seasonLine.textContent = `Season: ${c.season}`;
        card.append(heading, description, seasonLine);
        grid.appendChild(card);
      });
    }

    async function loadDistrictProfile(name) {
      const profile = await window.KsiApi.get(`/api/v1/districts/${encodeURIComponent(name)}`);
      activeDistrict = profile.name;
      activeCrops = profile.crops;
      document.getElementById('distTitle').textContent = `${profile.name} — District Soil & Crop Profile`;
      document.getElementById('distSubtitle').textContent = profile.zone;
      document.getElementById('soilBadgeText').textContent = `${profile.soil} (Dominant)`;
      document.getElementById('statPh').textContent = profile.ph;
      document.getElementById('statRain').textContent = profile.rain;
      document.getElementById('statTemp').textContent = profile.name === 'Bengaluru Rural' ? '24.5 °C' : 'Not available';
      document.getElementById('statFert').textContent = profile.fertility;
      document.getElementById('soilChars').textContent = profile.desc;
      document.getElementById('fertDetails').textContent =
        `Estimated fertility: ${profile.fertility}. This district-level summary is not a substitute for a field soil test.`;

      const bars = document.getElementById('distBars');
      bars.replaceChildren();
      profile.dist.forEach(([soilName, percentage]) => {
        const wrapper = document.createElement('div');
        const labels = document.createElement('div');
        labels.className = 'flex justify-between font-body text-body-md mb-gutter-xs';
        const nameLabel = document.createElement('span');
        nameLabel.className = 'text-light-on-surface font-medium';
        nameLabel.textContent = soilName;
        const amount = document.createElement('span');
        amount.className = 'font-mono text-light-on-surface tabular-nums';
        amount.textContent = `~${percentage}%`;
        labels.append(nameLabel, amount);
        const track = document.createElement('div');
        track.className = 'w-full h-3 rounded-full bg-light-surface-container overflow-hidden';
        const fill = document.createElement('div');
        fill.className = 'h-full bg-light-primary rounded-full';
        fill.style.width = `${percentage}%`;
        track.appendChild(fill);
        wrapper.append(labels, track);
        bars.appendChild(wrapper);
      });

      renderBestCrops(profile.crops);
      renderCategoryCrops(document.querySelector('.crop-tab-btn[aria-selected="true"]')?.dataset.cat || 'Cereals');
    }

    async function loadDistrictList() {
      const districts = await window.KsiApi.get('/api/v1/districts');
      const select = document.getElementById('districtSelect');
      const requestedDistrict = new URLSearchParams(window.location.search).get('district');
      const selectedDistrict = requestedDistrict || select.value;
      const names = districts.map((district) => district.name);
      if (!names.includes(selectedDistrict)) {
        throw new window.KsiApi.ApiError('The requested district is not available.', 404);
      }

      select.replaceChildren();
      districts.forEach((district) => {
        const option = document.createElement('option');
        option.value = district.name;
        option.textContent = district.name;
        select.appendChild(option);
      });
      select.value = selectedDistrict;
      await loadDistrictProfile(selectedDistrict);
    }

    function renderCategoryCrops(category) {
      const grid = document.getElementById('categoryCropsGrid');
      grid.replaceChildren();
      if (activeDistrict !== 'Bengaluru Rural') {
        const categoryNames = {
          'Cereals': ['cereal', 'cereals'],
          'Pulses': ['pulse', 'pulses'],
          'Oilseeds': ['oilseed', 'oilseeds'],
          'Vegetables': ['vegetable', 'vegetables'],
          'Fruits': ['fruit', 'fruits'],
          'Commercial crops': ['commercial', 'commercial crop', 'commercial crops']
        };
        const acceptedNames = categoryNames[category] || [];
        const crops = activeCrops.filter(crop =>
          acceptedNames.includes(String(crop.cat).toLowerCase())
        );
        if (crops.length === 0) {
          const message = document.createElement('p');
          message.className = 'font-body text-body-md text-light-on-surface-variant';
          message.textContent = `No ${category.toLowerCase()} are listed in the profile for ${activeDistrict}.`;
          grid.appendChild(message);
          return;
        }

        crops.forEach(crop => {
          const card = document.createElement('article');
          card.className = 'h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant';
          const heading = document.createElement('div');
          heading.className = 'flex items-start justify-between gap-gutter-sm';
          const identity = document.createElement('div');
          const name = document.createElement('h3');
          name.className = 'font-headline text-title-md text-light-on-surface';
          name.textContent = crop.name;
          const season = document.createElement('p');
          season.className = 'font-label text-label-sm text-light-on-surface-variant';
          season.textContent = `${crop.cat} • ${crop.season}`;
          identity.append(name, season);
          const score = document.createElement('span');
          score.className = 'font-mono text-mono-sm text-light-primary tabular-nums';
          score.textContent = crop.score;
          heading.append(identity, score);

          const note = document.createElement('p');
          note.className = 'font-body text-body-md text-light-on-surface-variant';
          note.textContent = 'District-profile estimate. Confirm local suitability with current agronomic guidance.';
          card.append(heading, note);
          grid.appendChild(card);
        });
        return;
      }
      (CROPS_BY_CATEGORY[category] || []).forEach(c => {
        const card = document.createElement('article');
        card.className = 'h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant';
        const heading = document.createElement('div');
        heading.className = 'flex items-start justify-between gap-gutter-sm';
        const identity = document.createElement('div');
        identity.className = 'flex items-center gap-gutter-sm';
        const iconBox = document.createElement('span');
        iconBox.className = 'w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0';
        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined text-[22px]';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = c.icon;
        iconBox.appendChild(icon);
        const identityText = document.createElement('div');
        const name = document.createElement('h3');
        name.className = 'font-headline text-title-md text-light-on-surface';
        name.textContent = c.name;
        const season = document.createElement('p');
        season.className = 'font-label text-label-sm text-light-on-surface-variant';
        season.textContent = c.season;
        identityText.append(name, season);
        identity.append(iconBox, identityText);
        const score = document.createElement('span');
        score.className = 'font-mono text-mono-sm text-light-primary tabular-nums';
        score.textContent = c.score;
        heading.append(identity, score);

        const why = document.createElement('p');
        why.className = 'font-body text-body-md text-light-on-surface-variant';
        why.textContent = c.why;
        const requirements = document.createElement('dl');
        requirements.className = 'pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs font-label text-label-sm';
        [
          ['Suitable Soil:', c.soil],
          ['Water Need:', c.water]
        ].forEach(([label, value]) => {
          const row = document.createElement('div');
          row.className = 'flex justify-between gap-gutter-sm';
          const term = document.createElement('dt');
          term.className = 'text-light-on-surface-variant';
          term.textContent = label;
          const description = document.createElement('dd');
          description.className = 'text-light-on-surface text-right';
          description.textContent = value;
          row.append(term, description);
          requirements.appendChild(row);
        });
        card.append(heading, why, requirements);
        grid.appendChild(card);
      });
    }

    document.querySelectorAll('.crop-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.crop-tab-btn').forEach(b => {
          const active = b === btn;
          b.setAttribute('aria-selected', active ? 'true' : 'false');
          b.className = active
            ? 'crop-tab-btn px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change'
            : 'crop-tab-btn px-gutter-md py-gutter-xs rounded text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change';
        });
        renderCategoryCrops(btn.dataset.cat);
      });
    });

    document.getElementById('districtSelect').addEventListener('change', (e) => {
      loadDistrictProfile(e.target.value).catch((error) => {
        document.getElementById('distSubtitle').textContent =
          error instanceof window.KsiApi.ApiError ? error.message : 'District data could not be loaded.';
      });
    });

    const pdfDownloadButton = document.getElementById('openPdfModalBtn');
    const pdfDownloadStatus = document.getElementById('pdfDownloadStatus');
    pdfDownloadButton.addEventListener('click', async () => {
      pdfDownloadButton.disabled = true;
      pdfDownloadStatus.hidden = true;
      try {
        const district = document.getElementById('districtSelect').value;
        const response = await fetch(
          `/api/v1/districts/${encodeURIComponent(district)}/report.pdf`,
          { credentials: 'same-origin', headers: { Accept: 'application/pdf' } }
        );
        if (!response.ok) {
          throw new Error(`The server returned ${response.status}.`);
        }
        if (!(response.headers.get('content-type') || '').includes('application/pdf')) {
          throw new Error('The server did not return a PDF file.');
        }

        const objectUrl = URL.createObjectURL(await response.blob());
        const filename = district.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const download = document.createElement('a');
        download.href = objectUrl;
        download.download = `soil-report-${filename}.pdf`;
        document.body.appendChild(download);
        download.click();
        download.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        pdfDownloadStatus.textContent = 'Your soil report PDF download has started.';
      } catch (error) {
        pdfDownloadStatus.textContent = error instanceof Error
          ? `PDF download failed: ${error.message}`
          : 'PDF download failed. Please try again.';
      } finally {
        pdfDownloadStatus.hidden = false;
        pdfDownloadButton.disabled = false;
      }
    });

    renderCategoryCrops('Cereals');
    loadDistrictList().catch((error) => {
      document.getElementById('distSubtitle').textContent =
        error instanceof window.KsiApi.ApiError ? error.message : 'District data could not be loaded from the local API.';
    });
