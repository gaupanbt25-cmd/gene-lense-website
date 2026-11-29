
export function renderRNAPage() {
  return `
    <main class="rna-page-container">
      <header class="rna-page-header">
        <button id="back-to-dna" class="rna-back-btn">
          ← Back to DNA Analyzer
        </button>

        <h1>🧬 RNA Transcription</h1>
        <p>Convert your DNA sequence into RNA with GeneLens.</p>
      </header>

      <section class="rna-card">
        <h2>DNA Sequence Input</h2>

        <textarea
          id="rna-dna-input"
          placeholder="Paste your DNA sequence here (A, T, G, C)..."
        ></textarea>

        <p class="rna-hint">
          Accepted nucleotides: A, T, G and C
        </p>

        <button id="transcribe-btn">
          🧬 Transcribe DNA → RNA
        </button>

        <div id="rna-result-container" style="display:none;">
          <h2>RNA Sequence</h2>

          <div id="rna-result" class="rna-sequence-output"></div>

          <div class="rna-actions">
            <button id="copy-rna-btn">📋 Copy RNA</button>
            <button id="download-rna-btn">⬇ Download RNA</button>
          </div>
        </div>
      </section>

      <footer class="rna-footer">
        <p>GeneLens | RNA Transcription Tool</p>
        <p>Designed &amp; Developed by Gaurav Panchal</p>
        <p>Bioinformatics &amp; Data Science</p>
      </footer>
    </main>
  `;
}

// ============================================
// RNA PAGE EVENTS
// ============================================

export function setupRNAEvents() {
  const input = document.querySelector<HTMLTextAreaElement>(
    '#rna-dna-input'
  );

  const transcribeBtn = document.querySelector<HTMLButtonElement>(
    '#transcribe-btn'
  );

  const resultContainer = document.querySelector<HTMLDivElement>(
    '#rna-result-container'
  );

  const result = document.querySelector<HTMLDivElement>(
    '#rna-result'
  );

  const copyBtn = document.querySelector<HTMLButtonElement>(
    '#copy-rna-btn'
  );

  const downloadBtn = document.querySelector<HTMLButtonElement>(
    '#download-rna-btn'
  );

  const backBtn = document.querySelector<HTMLButtonElement>(
    '#back-to-dna'
  );

  if (
    !input ||
    !transcribeBtn ||
    !resultContainer ||
    !result ||
    !copyBtn ||
    !downloadBtn
  ) {
    console.error('RNA page elements not found.');
    return;
  }

  // ============================================
  // DNA TO RNA TRANSCRIPTION
  // ============================================

  transcribeBtn.addEventListener('click', () => {
    const dna = input.value
      .toUpperCase()
      .replace(/\s/g, '');

    if (!dna) {
      alert('Please enter a DNA sequence.');
      return;
    }

    if (!/^[ATGC]+$/.test(dna)) {
      alert(
        'Invalid DNA sequence! Only A, T, G and C are allowed.'
      );
      return;
    }

    const rna = dna.replace(/T/g, 'U');

    result.textContent = rna;
    resultContainer.style.display = 'block';
  });

  // ============================================
  // COPY RNA
  // ============================================

  copyBtn.addEventListener('click', async () => {
    const rna = result.textContent?.trim();

    if (!rna) {
      return;
    }

    try {
      await navigator.clipboard.writeText(rna);
      alert('RNA sequence copied successfully!');
    } catch {
      alert('Unable to copy RNA sequence.');
    }
  });

  // ============================================
  // DOWNLOAD RNA
  // ============================================

  downloadBtn.addEventListener('click', () => {
    const rna = result.textContent?.trim();

    if (!rna) {
      return;
    }

    const blob = new Blob(
      [rna],
      { type: 'text/plain' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'GeneLens_RNA_Sequence.txt';

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  });

  // ============================================
  // BACK TO DNA ANALYZER
  // ============================================

  backBtn?.addEventListener('click', () => {
    document.querySelector<HTMLButtonElement>(
      '#dna-page-btn'
    )?.click();
  });
}
