const WHATSAPP_DIRECTION = '221774903308';

const radioStates = {};

function selectRadio(name, val, el) {
  radioStates[name] = val;
  const group = el.closest('.field');
  group.querySelectorAll('.radio-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  const cond = document.getElementById('cond-' + name);
  if (cond) cond.classList.toggle('open', val === 'oui');
}

let currentStep = 0;

function updateProgress(step) {
  for (let i = 0; i < 4; i++) {
    const seg = document.getElementById('seg-' + i);
    const lbl = document.getElementById('lbl-' + i);
    if (i < step) {
      seg.className = 'prog-seg done';
      lbl.className = 'step-label done';
    } else if (i === step) {
      seg.className = 'prog-seg active';
      lbl.className = 'step-label active';
    } else {
      seg.className = 'prog-seg';
      lbl.className = 'step-label';
    }
  }
}

function goNext(from) {
  if (!validateStep(from)) return;
  document.getElementById('step-' + from).classList.remove('active');
  currentStep = from + 1;
  document.getElementById('step-' + currentStep).classList.add('active');
  updateProgress(currentStep);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goPrev(from) {
  document.getElementById('step-' + from).classList.remove('active');
  currentStep = from - 1;
  document.getElementById('step-' + currentStep).classList.add('active');
  updateProgress(currentStep);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep(step) {
  let ok = true;
  if (step === 0) {
    ok = requireField('prenom', 'fg-prenom') && ok;
    ok = requireSelect('section', 'fg-section') && ok;
    ok = requireField('parent1', 'fg-parent1') && ok;
    ok = requireField('tel1res', 'fg-tel1res') && ok;
    ok = requireEmail('email', 'fg-email') && ok;
  }
  if (step === 3) {
    ok = requireField('signame', 'fg-signame') && ok;
    ok = requireField('sigdate', 'fg-sigdate') && ok;
  }
  return ok;
}

function requireField(id, fgId) {
  const el = document.getElementById(id);
  const fg = document.getElementById(fgId);
  if (!el.value.trim()) {
    fg.classList.add('has-error');
    el.focus();
    return false;
  }
  fg.classList.remove('has-error');
  return true;
}

function requireSelect(id, fgId) {
  const el = document.getElementById(id);
  const fg = document.getElementById(fgId);
  if (!el.value) {
    fg.classList.add('has-error');
    return false;
  }
  fg.classList.remove('has-error');
  return true;
}

function requireEmail(id, fgId) {
  const el = document.getElementById(id);
  const fg = document.getElementById(fgId);
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!el.value.trim() || !re.test(el.value)) {
    fg.classList.add('has-error');
    return false;
  }
  fg.classList.remove('has-error');
  return true;
}

document.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('input', () => {
    const fg = el.closest('.field');
    if (fg) fg.classList.remove('has-error');
  });
});

function previewPhoto(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = document.getElementById('photo-preview');
      img.src = e.target.result;
      img.style.display = 'block';
    };
    reader.readAsDataURL(input.files[0]);
  }
}

const canvas = document.getElementById('sig-canvas');
const ctx = canvas.getContext('2d');
let drawing = false;
let lastX = 0;
let lastY = 0;
let hasSigned = false;

function resizeCanvas() {
  const container = document.getElementById('sig-container');
  const rect = container.getBoundingClientRect();
  canvas.width = rect.width || 600;
  canvas.height = 110;
}

function getPos(e) {
  const r = canvas.getBoundingClientRect();
  const scaleX = canvas.width / r.width;
  const scaleY = canvas.height / r.height;
  if (e.touches) {
    return {
      x: (e.touches[0].clientX - r.left) * scaleX,
      y: (e.touches[0].clientY - r.top) * scaleY
    };
  }
  return {
    x: (e.clientX - r.left) * scaleX,
    y: (e.clientY - r.top) * scaleY
  };
}

function startDraw(e) {
  e.preventDefault();
  drawing = true;
  const p = getPos(e);
  lastX = p.x;
  lastY = p.y;
  document.getElementById('sig-placeholder').style.display = 'none';
}

function draw(e) {
  e.preventDefault();
  if (!drawing) return;
  const p = getPos(e);
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = '#2d8f20';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  lastX = p.x;
  lastY = p.y;
  hasSigned = true;
}

function stopDraw() {
  drawing = false;
}

canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDraw);
canvas.addEventListener('mouseleave', stopDraw);
canvas.addEventListener('touchstart', startDraw, { passive: false });
canvas.addEventListener('touchmove', draw, { passive: false });
canvas.addEventListener('touchend', stopDraw);

function clearSig() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hasSigned = false;
  document.getElementById('sig-placeholder').style.display = 'flex';
}

window.addEventListener('resize', () => resizeCanvas());

function collectData() {
  return {
    prenom: document.getElementById('prenom').value.trim(),
    section: document.getElementById('section').value,
    dob: document.getElementById('dob').value,
    poids: document.getElementById('poids').value,
    taille: document.getElementById('taille').value,
    parent1: document.getElementById('parent1').value.trim(),
    tel1res: document.getElementById('tel1res').value.trim(),
    tel1bur: document.getElementById('tel1bur').value.trim(),
    parent2: document.getElementById('parent2').value.trim(),
    tel2res: document.getElementById('tel2res').value.trim(),
    tel2bur: document.getElementById('tel2bur').value.trim(),
    medecin: document.getElementById('medecin').value.trim(),
    tel_medecin: document.getElementById('tel-medecin').value.trim(),
    email: document.getElementById('email').value.trim(),
    fracture: radioStates.fracture || 'non repondu',
    fracture_detail: document.getElementById('fracture-detail').value,
    respi: radioStates.respi || 'non repondu',
    respi_detail: document.getElementById('respi-detail').value,
    etourd: radioStates.etourd || 'non repondu',
    etourd_detail: document.getElementById('etourd-detail').value,
    chaleur: radioStates.chaleur || 'non repondu',
    chaleur_detail: document.getElementById('chaleur-detail').value,
    chronique: radioStates.chronique || 'non repondu',
    chronique_detail: document.getElementById('chronique-detail').value,
    meds: radioStates.meds || 'non repondu',
    med1_nom: document.getElementById('med1-nom').value,
    med1_posologie: document.getElementById('med1-pos').value,
    med2_nom: document.getElementById('med2-nom').value,
    med2_posologie: document.getElementById('med2-pos').value,
    allerg: radioStates.allerg || 'non repondu',
    allerg_alim: document.getElementById('allerg-alim').value,
    allerg_animal: document.getElementById('allerg-animal').value,
    allerg_med: document.getElementById('allerg-med').value,
    allerg_conduite: document.getElementById('allerg-conduite').value,
    signame: document.getElementById('signame').value.trim(),
    sigdate: document.getElementById('sigdate').value,
    date_envoi: new Date().toLocaleString('fr-SN'),
    signature_image: hasSigned ? canvas.toDataURL('image/png') : ''
  };
}

function buildWhatsappMessageForPdf(data, fileName) {
  return [
    'Bonjour direction KYSG,',
    'La fiche sante de ' + (data.prenom || 'eleve') + ' (' + (data.section || '-') + ') est prete.',
    'Merci de trouver le PDF en piece jointe : ' + fileName
  ].join('\n');
}

function cleanFileName(value) {
  return (value || 'eleve').replace(/[^a-zA-Z0-9-_ ]/g, '').trim().replace(/\s+/g, '_') || 'eleve';
}

function imgFormatFromDataUrl(dataUrl) {
  return dataUrl && dataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// ─── PDF helpers ────────────────────────────────────────────────────────────

function pdfDrawRect(doc, x, y, w, h, fillColor, strokeColor) {
  if (fillColor) { doc.setFillColor(...fillColor); doc.rect(x, y, w, h, 'F'); }
  if (strokeColor) { doc.setDrawColor(...strokeColor); doc.rect(x, y, w, h, 'S'); }
}

function pdfSectionHeader(doc, text, x, y, w) {
  doc.setFillColor(15, 15, 15);
  doc.rect(x, y, w, 6.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(text.toUpperCase(), x + 3, y + 4.4);
  doc.setTextColor(0, 0, 0);
  return y + 6.5;
}

function pdfFieldRow(doc, label, value, x, y, w, lineH) {
  const lh = lineH || 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text(label + ' :', x + 1, y + 4);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 15, 15);
  const safeVal = (value && value.trim()) ? value : '—';
  const lines = doc.splitTextToSize(safeVal, w - 52);
  doc.text(lines, x + 52, y + 4);
  // underline
  doc.setDrawColor(200, 200, 200);
  doc.line(x, y + lh, x + w, y + lh);
  doc.setTextColor(0, 0, 0);
  return y + (lines.length > 1 ? lh * lines.length * 0.7 + lh * 0.4 : lh);
}

function pdfYesNoRow(doc, question, answer, detail, x, y, w) {
  const lh = 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 30, 30);

  const qLines = doc.splitTextToSize(question, w - 32);
  doc.text(qLines, x + 1, y + 4);

  // Oui circle
  const ouiX = x + w - 28;
  const nonX = x + w - 14;
  const circY = y + 3;
  doc.setDrawColor(80, 80, 80);
  doc.circle(ouiX, circY, 3.2, 'S');
  doc.circle(nonX, circY, 3.2, 'S');
  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  doc.text('Oui', ouiX - 2.5, circY + 1);
  doc.text('Non', nonX - 2.8, circY + 1);

  const isOui = (answer === 'oui');
  const isNon = (answer === 'non');
  if (isOui || isNon) {
    doc.setFillColor(15, 15, 15);
    if (isOui) doc.circle(ouiX, circY, 1.6, 'F');
    if (isNon) doc.circle(nonX, circY, 1.6, 'F');
  }

  let rowH = lh * Math.max(qLines.length, 1);
  // detail line if oui
  if (isOui && detail && detail.trim()) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(60, 60, 60);
    const dLines = doc.splitTextToSize('Precisions : ' + detail, w - 4);
    doc.text(dLines, x + 3, y + rowH + 3.5);
    rowH += dLines.length * 4.5 + 1;
  }
  doc.setDrawColor(210, 210, 210);
  doc.line(x, y + rowH + 1, x + w, y + rowH + 1);
  doc.setTextColor(0, 0, 0);
  return y + rowH + 3;
}

function pdfEnsurePage(doc, y, needed, pageH, margin) {
  if (y + needed > pageH - margin) {
    doc.addPage();
    return margin;
  }
  return y;
}

// ─── Main PDF builder ────────────────────────────────────────────────────────

function buildPdfBlob(data) {
  const jsPDFCtor = window.jspdf && window.jspdf.jsPDF;
  if (!jsPDFCtor) throw new Error('Bibliotheque PDF indisponible.');

  const doc = new jsPDFCtor({ unit: 'mm', format: 'a4' });
  const pW = 210, pH = 297;
  const ml = 12, mr = 12;
  const cW = pW - ml - mr;
  let y = 0;

  const photoSrc = document.getElementById('photo-preview').src || '';
  const hasPhoto = photoSrc.startsWith('data:image/');
  const hasSignature = !!data.signature_image;

  // ── HEADER BAND ──────────────────────────────────────────────────────────
  doc.setFillColor(248, 248, 248);
  doc.rect(0, 0, pW, 52, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.line(0, 52, pW, 52);

  // Left column: Republic info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 30, 30);
  doc.text('REPUBLIQUE DU SENEGAL', ml, 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Un Peuple - Un But - Une Foi', ml, 12.5);
  doc.text('Ministere de l\'Education Nationale', ml, 16.5);
  doc.text('Agence Nationale de la Petite Enfance', ml, 20.5);
  doc.text('et de la Case des Tout-Petits', ml, 24.5);

  // Centre: school name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(10, 10, 10);
  const schoolLine = 'KEUR YAYE SOKHNA GUEYE BILINGUAL SCHOOL';
  doc.text(schoolLine, pW / 2, 32, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(60, 60, 60);
  doc.text('YEUMBEUL NORD', pW / 2, 37, { align: 'center' });

  // KYSG logo top-right
  const KYSG_LOGO_B64 = 'data:image/png;base64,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';
  // The logo is 64x39 pixels (landscape). Display it in a white-bordered box top-right.
  const logoBoxX = pW - mr - 26;
  const logoBoxY = 3;
  const logoBoxW = 26;
  const logoBoxH = 16; // maintain ~64:39 aspect ratio
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(180, 180, 180);
  doc.rect(logoBoxX, logoBoxY, logoBoxW, logoBoxH, 'FD');
  doc.addImage(KYSG_LOGO_B64, 'PNG', logoBoxX + 1, logoBoxY + 1, logoBoxW - 2, logoBoxH - 2);
  doc.setTextColor(0, 0, 0);

  // Title bar
  doc.setFillColor(15, 15, 15);
  doc.rect(ml, 42, cW, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text('FICHE SANTE DE L\'ENFANT   -   ANNEE SCOLAIRE 2025/2026', pW / 2, 47.6, { align: 'center' });
  doc.setTextColor(0, 0, 0);

  y = 57;

  // ── IDENTITY SECTION ─────────────────────────────────────────────────────
  // Photo box top-right
  const photoBoxX = pW - mr - 30;
  const photoBoxY = y;
  const photoBoxW = 30, photoBoxH = 35;
  if (hasPhoto) {
    doc.addImage(photoSrc, imgFormatFromDataUrl(photoSrc), photoBoxX, photoBoxY, photoBoxW, photoBoxH);
    doc.setDrawColor(150, 150, 150);
    doc.rect(photoBoxX, photoBoxY, photoBoxW, photoBoxH, 'S');
  } else {
    doc.setFillColor(240, 240, 240);
    doc.rect(photoBoxX, photoBoxY, photoBoxW, photoBoxH, 'FD');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(160, 160, 160);
    doc.text('PHOTO', photoBoxX + photoBoxW / 2, photoBoxY + photoBoxH / 2 + 1, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  }

  const idW = cW - photoBoxW - 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);

  // Name row
  doc.text('Prenom et Nom de l\'enfant :', ml, y + 5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(data.prenom || '—', ml + 55, y + 5);
  doc.setDrawColor(100, 100, 100);
  doc.line(ml + 55, y + 6, ml + idW, y + 6);
  y += 10;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Section/Classe :', ml, y + 5);
  doc.setFont('helvetica', 'bold');
  doc.text(data.section || '—', ml + 35, y + 5);
  doc.setDrawColor(170, 170, 170);
  doc.line(ml + 35, y + 6, ml + idW, y + 6);
  y += 10;

  // Date naissance / poids / taille
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Date de naissance :', ml, y + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.text(data.dob || '—', ml + 38, y + 4.5);
  doc.text('Poids :', ml + idW / 2, y + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.text((data.poids || '—') + ' kg', ml + idW / 2 + 14, y + 4.5);
  doc.text('Taille :', ml + idW / 2 + 32, y + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.text((data.taille || '—') + ' cm', ml + idW / 2 + 46, y + 4.5);
  y += 9;

  doc.setDrawColor(180, 180, 180);
  doc.line(ml, y, ml + idW, y);
  y += 4;

  // ── CONTACTS ─────────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 30, 30);
  doc.text('Parent ou tuteur a contacter en cas d\'urgence :', ml, y + 4);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  // Contact 1
  doc.text('1.', ml, y + 4);
  doc.setFont('helvetica', 'bold');
  doc.text(data.parent1 || '—', ml + 6, y + 4);
  doc.setDrawColor(160, 160, 160);
  doc.line(ml + 6, y + 5, ml + idW, y + 5);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.text('Tel. (res) :', ml, y + 4);
  doc.setFont('helvetica', 'bold');
  doc.text(data.tel1res || '—', ml + 20, y + 4);
  doc.setFont('helvetica', 'normal');
  doc.text('(bur) :', ml + idW / 2, y + 4);
  doc.setFont('helvetica', 'bold');
  doc.text(data.tel1bur || '—', ml + idW / 2 + 13, y + 4);
  doc.setDrawColor(170, 170, 170);
  doc.line(ml + 20, y + 5, ml + idW / 2 - 2, y + 5);
  doc.line(ml + idW / 2 + 13, y + 5, ml + idW, y + 5);
  y += 8;

  // Contact 2
  doc.setFont('helvetica', 'normal');
  doc.text('2.', ml, y + 4);
  doc.text(data.parent2 || '', ml + 6, y + 4);
  doc.setDrawColor(160, 160, 160);
  doc.line(ml + 6, y + 5, ml + idW, y + 5);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.text('Tel. (res) :', ml, y + 4);
  doc.text(data.tel2res || '', ml + 20, y + 4);
  doc.text('(bur) :', ml + idW / 2, y + 4);
  doc.text(data.tel2bur || '', ml + idW / 2 + 13, y + 4);
  doc.setDrawColor(170, 170, 170);
  doc.line(ml + 20, y + 5, ml + idW / 2 - 2, y + 5);
  doc.line(ml + idW / 2 + 13, y + 5, ml + idW, y + 5);
  y += 8;

  // Medecin
  doc.setFont('helvetica', 'normal');
  doc.text('Medecin traitant :', ml, y + 4);
  doc.text(data.medecin || '', ml + 34, y + 4);
  doc.text('Tel :', ml + idW * 0.65, y + 4);
  doc.text(data.tel_medecin || '', ml + idW * 0.65 + 9, y + 4);
  doc.setDrawColor(170, 170, 170);
  doc.line(ml + 34, y + 5, ml + idW * 0.65 - 2, y + 5);
  doc.line(ml + idW * 0.65 + 9, y + 5, ml + idW, y + 5);
  y += 8;

  // Email
  doc.setFont('helvetica', 'normal');
  doc.text('Email :', ml, y + 4);
  doc.setFont('helvetica', 'normal');
  doc.text(data.email || '—', ml + 14, y + 4);
  doc.setDrawColor(170, 170, 170);
  doc.line(ml + 14, y + 5, ml + idW, y + 5);
  y += 10;

  // ── QUESTIONNAIRE MEDICAL ────────────────────────────────────────────────
  y = pdfSectionHeader(doc, 'Questionnaire Medical', ml, y, cW);
  y += 3;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text('Repondre a chacune des questions et preciser s\'il y a lieu.', ml + 1, y + 3.5);
  y += 7;

  // Poids/Taille row
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 30, 30);
  doc.text('Poids actuel : ' + (data.poids ? data.poids + ' kg' : '...........'), ml + 2, y + 4);
  doc.text('Taille actuelle : ' + (data.taille ? data.taille + ' cm' : '...........'), ml + cW / 2 + 5, y + 4);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('L\'enfant a-t-il deja :', ml + 1, y + 4);
  y += 7;
  doc.setTextColor(0, 0, 0);

  y = pdfYesNoRow(doc, 'Subi une fracture, une luxation ou une entorse ?',
    data.fracture, data.fracture_detail, ml, y, cW);
  y = pdfYesNoRow(doc, 'Ressenti des troubles respiratoires associes a l\'effort ?',
    data.respi, data.respi_detail, ml, y, cW);
  y = pdfYesNoRow(doc, 'Perdu connaissance, ressenti des etourdissements ou des douleurs thoraciques ?',
    data.etourd, data.etourd_detail, ml, y, cW);
  y = pdfYesNoRow(doc, 'Souffert de problemes lies a la chaleur (insolation, malaise) ?',
    data.chaleur, data.chaleur_detail, ml, y, cW);
  y = pdfYesNoRow(doc, 'Ete diagnostique pour une maladie chronique ou recurrente ?',
    data.chronique, data.chronique_detail, ml, y, cW);

  // Medications
  y = pdfEnsurePage(doc, y, 22, pH, 14);
  y = pdfYesNoRow(doc, 'Prend-il un ou des medicaments ?', data.meds, '', ml, y, cW);
  if (data.meds === 'oui') {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(40, 40, 40);
    const medDetails = [];
    if (data.med1_nom) medDetails.push('1. ' + data.med1_nom + (data.med1_posologie ? ' — ' + data.med1_posologie : ''));
    if (data.med2_nom) medDetails.push('2. ' + data.med2_nom + (data.med2_posologie ? ' — ' + data.med2_posologie : ''));
    if (medDetails.length) {
      medDetails.forEach(m => {
        doc.text(m, ml + 5, y + 3.5);
        y += 5;
      });
    }
    y += 2;
  }

  // ── ALLERGIES ────────────────────────────────────────────────────────────
  y = pdfEnsurePage(doc, y, 40, pH, 14);
  y = pdfSectionHeader(doc, 'Allergies', ml, y, cW);
  y += 3;

  y = pdfYesNoRow(doc, 'L\'enfant souffre-t-il d\'allergies ?', data.allerg, '', ml, y, cW);
  if (data.allerg === 'oui') {
    const allergyGroups = [
      ['Alimentaires / vegetales', data.allerg_alim],
      ['Animales', data.allerg_animal],
      ['Medicamenteuses', data.allerg_med],
      ['Conduite a tenir en cas de reaction', data.allerg_conduite],
    ];
    allergyGroups.forEach(([label, val]) => {
      if (val && val.trim()) {
        y = pdfEnsurePage(doc, y, 10, pH, 14);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(50, 50, 50);
        doc.text(label + ' :', ml + 4, y + 3.5);
        doc.setFont('helvetica', 'normal');
        const vLines = doc.splitTextToSize(val, cW - 12);
        doc.text(vLines, ml + 4, y + 7.5);
        y += 6 + vLines.length * 4.5;
      }
    });
  }
  y += 3;

  // ── AUTORISATION ─────────────────────────────────────────────────────────
  y = pdfEnsurePage(doc, y, 60, pH, 14);
  y = pdfSectionHeader(doc, 'Autorisation Medicale et Signature', ml, y, cW);
  y += 4;

  doc.setFillColor(250, 250, 250);
  const authTextStart = y;
  const authText1 = 'En signant la presente, j\'autorise la structure DIPE Keur Yaye Sokhna Gueye a prodiguer les soins necessaires. Si la direction le juge pertinent, j\'autorise egalement a transporter mon enfant dans un etablissement hospitalier. De plus, s\'il est impossible de joindre un parent ou un tuteur, j\'autorise le medecin choisi par l\'ecole de prodiguer a mon enfant tous les soins medicaux requis par son etat.';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(40, 40, 40);
  const aLines = doc.splitTextToSize(authText1, cW - 4);
  doc.rect(ml, y, cW, aLines.length * 4.2 + 4, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(ml, y, cW, aLines.length * 4.2 + 4, 'S');
  doc.text(aLines, ml + 2, y + 4);
  y += aLines.length * 4.2 + 7;

  // Signataire + date
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  doc.text('Nom du signataire :', ml, y + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.text(data.signame || '—', ml + 38, y + 4.5);
  doc.setDrawColor(120, 120, 120);
  doc.line(ml + 38, y + 5.5, ml + cW * 0.65, y + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.text('Date :', ml + cW * 0.68, y + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.text(data.sigdate || '—', ml + cW * 0.68 + 12, y + 4.5);
  doc.setDrawColor(120, 120, 120);
  doc.line(ml + cW * 0.68 + 12, y + 5.5, ml + cW, y + 5.5);
  y += 11;

  // Signature image
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 60);
  doc.text('Signature du parent ou tuteur :', ml, y + 4);
  y += 6;
  const sigBoxH = 28;
  doc.setDrawColor(150, 150, 150);
  doc.setFillColor(252, 252, 252);
  doc.rect(ml, y, cW * 0.55, sigBoxH, 'FD');
  if (hasSignature) {
    doc.addImage(data.signature_image, 'PNG', ml + 1, y + 1, cW * 0.55 - 2, sigBoxH - 2);
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.text('(non renseignee)', ml + cW * 0.55 / 2, y + sigBoxH / 2 + 1, { align: 'center' });
  }
  y += sigBoxH + 6;

  // ── FOOTER ───────────────────────────────────────────────────────────────
  const footerY = pH - 12;
  doc.setDrawColor(180, 180, 180);
  doc.line(ml, footerY - 2, pW - mr, footerY - 2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(120, 120, 120);
  doc.text('Tel : 77 286 48 94', ml, footerY + 2);
  doc.text('@keur_yaye_sokhna', pW / 2, footerY + 2, { align: 'center' });
  doc.text('keuryayesokhna@gmail.com', pW - mr, footerY + 2, { align: 'right' });
  doc.setFontSize(7);
  doc.text('Donnees utilisees uniquement pour le suivi medical de l\'eleve  —  © 2025 KYSG Bilingual School', pW / 2, footerY + 5.5, { align: 'center' });

  return doc.output('blob');
}

async function trySharePdf(file, text) {
  if (!navigator.share || !navigator.canShare) return false;
  if (!navigator.canShare({ files: [file] })) return false;
  try {
    await navigator.share({
      title: 'Fiche sante KYSG',
      text,
      files: [file]
    });
    return true;
  } catch (_) {
    return false;
  }
}

async function copyToClipboard(text) {
  if (!navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_) {
    return false;
  }
}

async function submitForm() {
  if (!validateStep(3)) return;

  const btn = document.getElementById('btn-submit');
  const spinner = document.getElementById('btn-spinner');
  btn.disabled = true;
  spinner.style.display = 'block';

  try {
    const data = collectData();
    const fileName = 'Fiche_Sante_KYSG_' + cleanFileName(data.prenom) + '_' + (data.sigdate || 'date') + '.pdf';
    const pdfBlob = buildPdfBlob(data);
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
    const waMessage = buildWhatsappMessageForPdf(data, fileName);
    const copied = await copyToClipboard(waMessage);

    const shared = await trySharePdf(pdfFile, waMessage);
    if (!shared) {
      downloadBlob(pdfBlob, fileName);
    }

    const waUrl = 'https://wa.me/' + WHATSAPP_DIRECTION + '?text=' + encodeURIComponent(waMessage);
    window.open(waUrl, '_blank');

    document.getElementById('step-3').classList.remove('active');
    document.getElementById('progress-wrap').style.display = 'none';
    document.getElementById('form-body').style.display = 'none';
    document.getElementById('success-screen').style.display = 'block';

    const info = document.querySelector('#success-screen p');
    info.innerHTML = shared
      ? 'PDF genere. Le partage est ouvert (WhatsApp si disponible) et le chat du numero direction est lance.'
      : 'PDF genere et telecharge. Le chat WhatsApp de la direction est ouvert pour joindre le PDF.';

    if (copied) {
      info.innerHTML += '<br>Le message est aussi copie dans le presse-papiers.';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    alert('Impossible de generer le PDF pour le moment. Reessayez.');
    console.error(err);
  } finally {
    spinner.style.display = 'none';
    btn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('sigdate').value = today;
  resizeCanvas();
});