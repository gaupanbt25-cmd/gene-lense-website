import { renderRNAPage, setupRNAEvents } from './rna-page';
import './style.css';
import { renderRNAPage, setupRNAEvents } from './rna-page';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('App element #app not found');
}

app.innerHTML = `
  <div id="dna-page">
    <main class="genelens">
      <header class="header">
        <h1>🧬 GeneLens</h1>
        <h2>DNA Sequence Analysis Toolkit</h2>
        <p>Explore your sequence. Discover its composition.</p>

        <nav class="main-navigation">
          <button id="dna-page-btn" class="nav-btn active">
            🧬 DNA Analyzer
          </button>

          <button id="rna-page-btn" class="nav-btn">
            🔵 RNA Transcription
          </button>
        </nav>
      </header>

      <section class="section">
        <h2>📁 Sequence Input</h2>
        <p>Upload a FASTA file or enter your DNA sequence manually.</p>

        <div class="upload-box">
          <label for="fileInput">Upload FASTA or sequence file</label>
          <input
            id="fileInput"
            type="file"
            accept=".fasta,.fa,.fna,.txt"
          >
        </div>

        <h2>🧪 Enter Sequence</h2>

        <textarea
          id="sequence"
          placeholder="Enter your DNA sequence here..."
        ></textarea>

        <p class="hint">
          Accepted nucleotide characters: A, T, G and C
        </p>

        <button id="analyze">🔬 Analyze Sequence</button>

        <div id="results"></div>
      </section>

      <footer class="footer">
        <p>🧬 GeneLens | DNA Sequence Analysis Toolkit</p>
        <p>Designed &amp; Developed by Gaurav Panchal</p>
        <p>Bioinformatics &amp; Data Science</p>
      </footer>
    </main>
  </div>

  <div id="rna-page" style="display:none;"></div>
`;

const sequenceInput =
  document.querySelector<HTMLTextAreaElement>('#sequence')!;

const fileInput =
  document.querySelector<HTMLInputElement>('#fileInput')!;

const analyzeButton =
  document.querySelector<HTMLButtonElement>('#analyze')!;

const results =
  document.querySelector<HTMLDivElement>('#results')!;

// ============================================
// PAGE NAVIGATION
// ============================================

const dnaPage =
  document.querySelector<HTMLDivElement>('#dna-page')!;

const rnaPage =
  document.querySelector<HTMLDivElement>('#rna-page')!;

const dnaPageBtn =
  document.querySelector<HTMLButtonElement>('#dna-page-btn')!;

const rnaPageBtn =
  document.querySelector<HTMLButtonElement>('#rna-page-btn')!;

rnaPage.innerHTML = renderRNAPage();

let rnaEventsInitialized = false;

function showDNAPage() {
  dnaPage.style.display = 'block';
  rnaPage.style.display = 'none';

  dnaPageBtn.classList.add('active');
  rnaPageBtn.classList.remove('active');
}

function showRNAPage() {
  dnaPage.style.display = 'none';
  rnaPage.style.display = 'block';

  dnaPageBtn.classList.remove('active');
  rnaPageBtn.classList.add('active');

  if (!rnaEventsInitialized) {
    setupRNAEvents();
    rnaEventsInitialized = true;
  }
}

dnaPageBtn.addEventListener('click', showDNAPage);
rnaPageBtn.addEventListener('click', showRNAPage);

// ============================================
// FASTA UPLOAD
// ============================================

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];

  if (!file) return;

  try {
    const text = await file.text();

    sequenceInput.value = text
      .split(/\r?\n/)
      .filter(line => !line.startsWith('>'))
      .join('')
      .replace(/\s/g, '')
      .toUpperCase();

  } catch (error) {
    console.error('File reading error:', error);
    alert('Unable to read the selected file.');
  }
});

// ============================================
// DNA ANALYSIS
// ============================================

analyzeButton.addEventListener('click', () => {
  const sequence = sequenceInput.value
    .replace(/\s/g, '')
    .toUpperCase();

  if (!sequence) {
    results.innerHTML = `
      <div class="error">
        Please enter a DNA sequence.
      </div>
    `;
    return;
  }

  if (!/^[ATGC]+$/.test(sequence)) {
    results.innerHTML = `
      <div class="error">
        Invalid sequence! Only A, T, G and C are accepted.
      </div>
    `;
    return;
  }

  const length = sequence.length;

  const A = (sequence.match(/A/g) || []).length;
  const T = (sequence.match(/T/g) || []).length;
  const G = (sequence.match(/G/g) || []).length;
  const C = (sequence.match(/C/g) || []).length;

  const GC = ((G + C) / length * 100).toFixed(2);
  const AT = ((A + T) / length * 100).toFixed(2);

  const orfs = findORFs(sequence);

  results.innerHTML = `
    <div class="success">
      Sequence analyzed successfully!
    </div>

    <h2>📊 Sequence Overview</h2>

    <div class="cards">
      <div class="card">
        <p>Sequence Length</p>
        <h3>${length} bp</h3>
      </div>

      <div class="card">
        <p>GC Content</p>
        <h3>${GC}%</h3>
      </div>

      <div class="card">
        <p>AT Content</p>
        <h3>${AT}%</h3>
      </div>

      <div class="card">
        <p>Total Bases</p>
        <h3>${length}</h3>
      </div>
    </div>

    <h2>🧬 Nucleotide Composition</h2>

    <div class="cards">
      <div class="card">
        <p>Adenine (A)</p>
        <h3>${A}</h3>
      </div>

      <div class="card">
        <p>Thymine (T)</p>
        <h3>${T}</h3>
      </div>

      <div class="card">
        <p>Guanine (G)</p>
        <h3>${G}</h3>
      </div>

      <div class="card">
        <p>Cytosine (C)</p>
        <h3>${C}</h3>
      </div>
    </div>

    <h2>📈 Composition Visualization</h2>

    <div class="chart">
      ${baseBar('A', A, length)}
      ${baseBar('T', T, length)}
      ${baseBar('G', G, length)}
      ${baseBar('C', C, length)}
    </div>

    <h2>🔬 Sequence Analysis Results</h2>

    <div class="tabs">
      <button class="tab active" data-tab="dna">🧬 DNA</button>
      <button class="tab" data-tab="rna">🔵 RNA</button>
      <button class="tab" data-tab="complement">🔄 Reverse Complement</button>
      <button class="tab" data-tab="protein">🧪 Protein</button>
    </div>

    <div class="sequence-output" id="tabOutput">
      ${formatSequence(sequence)}
    </div>

    <h2>🧬 ORF Finder</h2>

    <p>
      Identify potential open reading frames in all six reading frames.
    </p>

    <div class="orf-controls">
      <label for="minOrfLength">
        Minimum ORF length (nucleotides)
      </label>

      <input
        type="number"
        id="minOrfLength"
        value="30"
        min="3"
        step="3"
      >

      <button id="findOrfs">🔎 Find ORFs</button>
    </div>

    <div id="orfResults"></div>

    <h2>📄 Analysis Report</h2>

    <p>Download your complete DNA analysis report.</p>

    <button id="downloadReport">
      ⬇️ Download Analysis Report
    </button>
  `;

  const output =
    document.querySelector<HTMLDivElement>('#tabOutput')!;

  // ==========================================
  // SEQUENCE TABS
  // ==========================================

  document.querySelectorAll<HTMLButtonElement>('.tab')
    .forEach(tab => {

      tab.addEventListener('click', () => {

        document.querySelectorAll('.tab')
          .forEach(t => t.classList.remove('active'));

        tab.classList.add('active');

        const type = tab.dataset.tab;

        if (type === 'dna') {
          output.textContent = formatSequence(sequence);
        }

        if (type === 'rna') {
          output.textContent =
            formatSequence(sequence.replace(/T/g, 'U'));
        }

        if (type === 'complement') {
          output.textContent =
            formatSequence(reverseComplement(sequence));
        }

        if (type === 'protein') {
          output.textContent =
            formatSequence(translate(sequence));
        }
      });
    });

  // ==========================================
  // ORF FINDER
  // ==========================================

  document.querySelector<HTMLButtonElement>('#findOrfs')!
    .addEventListener('click', () => {

      const minLengthInput =
        document.querySelector<HTMLInputElement>('#minOrfLength')!;

      const minLength = Math.max(
        3,
        Number(minLengthInput.value) || 30
      );

      const filteredORFs = findORFs(sequence)
        .filter(orf => orf.length >= minLength);

      displayORFs(filteredORFs);
    });

  // INITIAL ORF RESULTS

  displayORFs(
    orfs.filter(orf => orf.length >= 30)
  );

  // ==========================================
  // DOWNLOAD ANALYSIS REPORT
  // ==========================================

  document.querySelector<HTMLButtonElement>('#downloadReport')!
    .addEventListener('click', () => {

      const currentORFs = findORFs(sequence);

      const orfReport = currentORFs.length
        ? currentORFs.map(orf => `
ORF ${orf.id}
Strand: ${orf.strand}
Reading Frame: ${orf.frame}
Start: ${orf.start}
End: ${orf.end}
Length: ${orf.length} nt
Protein: ${orf.protein}
        `).join('\n')
        : 'No ORFs detected.';

      const report = `
GeneLens DNA Analysis Report

Sequence:
${sequence}

Sequence Length: ${length} bp
GC Content: ${GC}%
AT Content: ${AT}%

Nucleotide Composition:
Adenine (A): ${A}
Thymine (T): ${T}
Guanine (G): ${G}
Cytosine (C): ${C}

RNA Sequence:
${sequence.replace(/T/g, 'U')}

Reverse Complement:
${reverseComplement(sequence)}

Protein Translation:
${translate(sequence)}

ORF Analysis:
${orfReport}
      `;

      const blob = new Blob(
        [report],
        { type: 'text/plain' }
      );

      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.href = url;
      link.download = 'GeneLens_Analysis_Report.txt';

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    });
});

// ============================================
// FORMAT SEQUENCE
// ============================================

function formatSequence(sequence: string): string {
  const chunks = sequence.match(/.{1,60}/g) || [];
  return chunks.join('\n');
}

// ============================================
// COMPOSITION BARS
// ============================================

function baseBar(
  base: string,
  count: number,
  total: number
): string {

  const percentage = (count / total * 100).toFixed(1);

  return `
    <div class="bar-row">
      <span>${base}</span>

      <div class="bar-bg">
        <div
          class="bar-fill"
          style="width:${percentage}%"
        ></div>
      </div>

      <span>${count} (${percentage}%)</span>
    </div>
  `;
}

// ============================================
// REVERSE COMPLEMENT
// ============================================

function reverseComplement(sequence: string): string {

  const complementMap: Record<string, string> = {
    A: 'T',
    T: 'A',
    G: 'C',
    C: 'G'
  };

  return sequence
    .split('')
    .reverse()
    .map(base => complementMap[base])
    .join('');
}

// ============================================
// CODON TABLE
// ============================================

const codons: Record<string, string> = {

  TTT: 'F',
  TTC: 'F',

  TTA: 'L',
  TTG: 'L',
  CTT: 'L',
  CTC: 'L',
  CTA: 'L',
  CTG: 'L',

  ATT: 'I',
  ATC: 'I',
  ATA: 'I',

  ATG: 'M',

  GTT: 'V',
  GTC: 'V',
  GTA: 'V',
  GTG: 'V',

  TCT: 'S',
  TCC: 'S',
  TCA: 'S',
  TCG: 'S',
  AGT: 'S',
  AGC: 'S',

  CCT: 'P',
  CCC: 'P',
  CCA: 'P',
  CCG: 'P',

  ACT: 'T',
  ACC: 'T',
  ACA: 'T',
  ACG: 'T',

  GCT: 'A',
  GCC: 'A',
  GCA: 'A',
  GCG: 'A',

  TAT: 'Y',
  TAC: 'Y',

  CAT: 'H',
  CAC: 'H',

  CAA: 'Q',
  CAG: 'Q',

  AAT: 'N',
  AAC: 'N',

  AAA: 'K',
  AAG: 'K',

  GAT: 'D',
  GAC: 'D',

  GAA: 'E',
  GAG: 'E',

  TGT: 'C',
  TGC: 'C',

  TGG: 'W',

  CGT: 'R',
  CGC: 'R',
  CGA: 'R',
  CGG: 'R',
  AGA: 'R',
  AGG: 'R',

  GGT: 'G',
  GGC: 'G',
  GGA: 'G',
  GGG: 'G',

  TAA: '*',
  TAG: '*',
  TGA: '*'
};

// ============================================
// DNA TRANSLATION
// ============================================

function translate(sequence: string): string {

  let protein = '';

  for (let i = 0; i + 2 < sequence.length; i += 3) {

    const codon = sequence.substring(i, i + 3);

    protein += codons[codon] || 'X';
  }

  return protein;
}

// ============================================
// ORF TYPE
// ============================================

interface ORF {
  id: number;
  strand: string;
  frame: string;
  start: number;
  end: number;
  length: number;
  protein: string;
}

// ============================================
// SCAN ORFs ON ONE STRAND
// ============================================

function scanStrand(
  sequence: string,
  strand: string
): ORF[] {

  const found: ORF[] = [];

  for (let frame = 0; frame < 3; frame++) {

    let startIndex = -1;

    for (
      let i = frame;
      i + 2 < sequence.length;
      i += 3
    ) {

      const codon = sequence.substring(i, i + 3);

      if (codon === 'ATG' && startIndex === -1) {
        startIndex = i;
      }

      if (
        (codon === 'TAA' ||
          codon === 'TAG' ||
          codon === 'TGA') &&
        startIndex !== -1
      ) {

        const start = startIndex;
        const end = i + 2;

        const codingSequence =
          sequence.substring(start, end + 1);

        found.push({
          id: 0,
          strand,
          frame:
            strand === '+'
              ? `+${frame + 1}`
              : `-${frame + 1}`,
          start: start + 1,
          end: end + 1,
          length: codingSequence.length,
          protein: translate(codingSequence)
        });

        startIndex = -1;
      }
    }
  }

  return found;
}

// ============================================
// FIND ORFs IN SIX READING FRAMES
// ============================================

function findORFs(sequence: string): ORF[] {

  const forwardORFs = scanStrand(sequence, '+');

  const reverseSequence = reverseComplement(sequence);

  const reverseORFs = scanStrand(
    reverseSequence,
    '-'
  );

  const allORFs = [
    ...forwardORFs,
    ...reverseORFs
  ];

  allORFs.sort((a, b) => b.length - a.length);

  return allORFs.map((orf, index) => ({
    ...orf,
    id: index + 1
  }));
}

// ============================================
// DISPLAY ORFs
// ============================================

function displayORFs(orfs: ORF[]) {

  const container =
    document.querySelector<HTMLDivElement>('#orfResults');

  if (!container) return;

  if (orfs.length === 0) {

    container.innerHTML = `
      <div class="error">
        No ORFs found for the selected minimum length.
      </div>
    `;

    return;
  }

  container.innerHTML = `
    <div class="success">
      ${orfs.length} potential ORF(s) detected.
    </div>

    <div class="orf-list">

      ${orfs.map(orf => `
        <div class="orf-card">

          <h3>ORF ${orf.id}</h3>

          <div class="orf-info">
            <p><strong>Strand:</strong> ${orf.strand}</p>
            <p><strong>Reading Frame:</strong> ${orf.frame}</p>
            <p><strong>Start Position:</strong> ${orf.start}</p>
            <p><strong>End Position:</strong> ${orf.end}</p>
            <p><strong>Length:</strong> ${orf.length} nt</p>
          </div>

          <h4>Protein Translation</h4>

          <div class="sequence-output">
            ${formatSequence(orf.protein)}
          </div>

        </div>
      `).join('')}

    </div>
  `;
}
