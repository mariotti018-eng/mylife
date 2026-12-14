// ================= ANIMAÇÃO DE BORBOLETAS COM RASTRO NEON =================
(function initNeonButterflies() {
    const canvas = document.getElementById('butterflyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const palette = [
        { main: '#f0abfc', glow: '#e879f9' },
        { main: '#d8b4fe', glow: '#a855f7' },
        { main: '#fae8ff', glow: '#d946ef' }
    ];

    class Butterfly {
        constructor(initial = false) {
            this.reset(initial);
        }

        reset(initial = false) {
            const fromLeft = Math.random() > 0.5;
            this.x = initial ? Math.random() * canvas.width : (fromLeft ? -30 : canvas.width + 30);
            this.y = Math.random() * canvas.height * 0.85 + canvas.height * 0.08;
            this.vx = (fromLeft ? 1 : -1) * (1.1 + Math.random() * 1.1);
            this.vy = (Math.random() - 0.5) * 0.65;
            this.waveOffset = Math.random() * Math.PI * 2;
            this.waveSpeed = 0.03 + Math.random() * 0.02;
            this.flapPhase = Math.random() * Math.PI * 2;
            this.flapSpeed = 0.18 + Math.random() * 0.08;
            this.size = 11 + Math.random() * 5;
            this.color = palette[Math.floor(Math.random() * palette.length)];
            this.trail = [];
            this.alpha = initial ? 0.95 : 0;
        }

        update() {
            this.waveOffset += this.waveSpeed;
            this.flapPhase += this.flapSpeed;

            this.x += this.vx;
            this.y += this.vy + Math.sin(this.waveOffset) * 0.95;

            if (this.alpha < 0.95) this.alpha += 0.02;

            this.trail.push({
                x: this.x,
                y: this.y,
                alpha: 0.9,
                radius: 2.8
            });

            for (let i = this.trail.length - 1; i >= 0; i--) {
                this.trail[i].alpha -= 0.011;
                this.trail[i].radius *= 0.99;
                if (this.trail[i].alpha <= 0) {
                    this.trail.splice(i, 1);
                }
            }

            if ((this.vx > 0 && this.x > canvas.width + 90) || (this.vx < 0 && this.x < -90)) {
                this.reset(false);
            }
        }

        draw() {
            if (this.trail.length > 1) {
                for (let i = 1; i < this.trail.length; i++) {
                    const p0 = this.trail[i - 1];
                    const p1 = this.trail[i];

                    ctx.save();
                    ctx.beginPath();
                    ctx.moveTo(p0.x, p0.y);
                    ctx.lineTo(p1.x, p1.y);
                    ctx.strokeStyle = this.color.main;
                    ctx.globalAlpha = p1.alpha * 0.85;
                    ctx.lineWidth = p1.radius * 1.7;
                    ctx.lineCap = 'round';
                    ctx.shadowBlur = 16;
                    ctx.shadowColor = this.color.glow;
                    ctx.stroke();
                    ctx.restore();
                }

                for (let i = 0; i < this.trail.length; i += 3) {
                    const p = this.trail[i];
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(p.x + Math.sin(i) * 5, p.y + Math.cos(i) * 5, p.radius * 0.75, 0, Math.PI * 2);
                    ctx.fillStyle = '#ffffff';
                    ctx.globalAlpha = p.alpha * 0.9;
                    ctx.shadowBlur = 14;
                    ctx.shadowColor = this.color.glow;
                    ctx.fill();
                    ctx.restore();
                }
            }

            const angle = Math.atan2(this.vy + Math.cos(this.waveOffset) * 0.95, this.vx);
            const wingFlap = 0.35 + Math.abs(Math.sin(this.flapPhase)) * 0.65;

            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(angle + Math.PI / 2);
            ctx.globalAlpha = this.alpha;
            ctx.shadowBlur = 18;
            ctx.shadowColor = this.color.glow;
            ctx.strokeStyle = '#ffffff';
            ctx.fillStyle = 'rgba(232, 121, 249, 0.28)';
            ctx.lineWidth = 1.6;

            const s = this.size;

            ctx.save();
            ctx.scale(wingFlap, 1);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-s * 1.3, -s * 1.1, -s * 1.5, s * 0.3, -s * 0.2, s * 0.3);
            ctx.bezierCurveTo(-s * 1.1, s * 0.5, -s * 0.9, s * 1.3, 0, s * 0.6);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            ctx.save();
            ctx.scale(wingFlap, 1);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(s * 1.3, -s * 1.1, s * 1.5, s * 0.3, s * 0.2, s * 0.3);
            ctx.bezierCurveTo(s * 1.1, s * 0.5, s * 0.9, s * 1.3, 0, s * 0.6);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            ctx.beginPath();
            ctx.moveTo(0, -s * 0.35);
            ctx.lineTo(0, s * 0.55);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.stroke();

            ctx.restore();
        }
    }

    const butterflies = Array.from({ length: 8 }, () => new Butterfly(true));

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        butterflies.forEach(b => {
            b.update();
            b.draw();
        });
        requestAnimationFrame(animate);
    }

    animate();
})();
// ================= BANCO DE DADOS LOCAL & SENHA =================
let db = JSON.parse(localStorage.getItem('myLifeGabiDB')) || {
    students: [],
    attendance: {},
    notes: [],
    agenda: [],
    finances: []
};

function getSavedPassword() {
    return localStorage.getItem('myLifeGabiPass') || '12345678';
}

let currentAttendanceTemp = {};
let selectedStudentForEarlyExit = null;

function saveDB() {
    localStorage.setItem('myLifeGabiDB', JSON.stringify(db));
}
// ================= CONEXÃO SUPABASE (NUVEM) =================
const SUPABASE_URL = 'https://' + 'edvpcqyoldcwddjnbjyd.supabase.co';
const SUPABASE_KEY = 'COLE_SUA_PUBLISHABLE_KEY_AQUI';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function loadDBFromSupabase() {
    try {
        const { data } = await supabaseClient
            .from('mylife_data')
            .select('payload')
            .eq('id', 'paulina_main')
            .single();

        if (data && data.payload) {
            db = data.payload;
        }
    } catch (err) {
        console.error('Erro ao carregar do Supabase:', err);
    }
    initApp();
}

saveDB = async function() {
    localStorage.setItem('myLifeGabiDB', JSON.stringify(db));
    try {
        await supabaseClient
            .from('mylife_data')
            .upsert({
                id: 'paulina_main',
                payload: db,
                updated_at: new Date().toISOString()
            });
    } catch (err) {
        console.error('Erro ao salvar no Supabase:', err);
    }
};


document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const user = document.getElementById('loginUser').value.trim().toLowerCase();
    const pass = document.getElementById('loginPass').value.trim();

    if (user === 'paulina' && pass === getSavedPassword()) {
        document.getElementById('loginError').style.display = 'none';
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('appScreen').style.display = 'block';
                await loadDBFromSupabase();
    } else {
        document.getElementById('loginError').style.display = 'block';
    }
});

function logout() {
    document.getElementById('appScreen').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('loginPass').value = '';
}

// ================= MODAL DE TROCA DE SENHA =================
function openPasswordModal() {
    document.getElementById('currentPassInput').value = '';
    document.getElementById('newPassInput').value = '';
    const msg = document.getElementById('passChangeMsg');
    msg.style.display = 'none';
    document.getElementById('passwordModal').style.display = 'flex';
}

function closePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
}

document.getElementById('changePasswordForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const currentPass = document.getElementById('currentPassInput').value.trim();
    const newPass = document.getElementById('newPassInput').value.trim();
    const msg = document.getElementById('passChangeMsg');

    if (currentPass !== getSavedPassword()) {
        msg.style.display = 'block';
        msg.style.color = '#fb7185';
        msg.innerText = 'A senha atual digitada está incorreta.';
        return;
    }

    if (newPass.length < 4) {
        msg.style.display = 'block';
        msg.style.color = '#fb7185';
        msg.innerText = 'A nova senha deve ter pelo menos 4 caracteres.';
        return;
    }

    localStorage.setItem('myLifeGabiPass', newPass);
    msg.style.display = 'block';
    msg.style.color = '#10b981';
    msg.innerText = 'Senha alterada com sucesso!';

    setTimeout(() => {
        closePasswordModal();
    }, 1100);
});

// ================= NAVEGAÇÃO & FUNCIONALIDADES =================
function openTab(tabId, btn) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    btn.classList.add('active');

    if (tabId === 'tabEstatisticas') renderStats();
    if (tabId === 'tabAnotacoes') updateStudentSelect();
    if (tabId === 'tabFinanceiro') renderFinances();
}

function initApp() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('attendanceDate').value = today;
    document.getElementById('agendaDate').value = today;

    renderAttendanceList();
    renderEarlyExitHistory();
    updateStudentSelect();
    renderNotes();
    renderAgenda();
    renderFinances();
}

function addStudent() {
    const input = document.getElementById('newStudentName');
    const name = input.value.trim();
    if (!name) return;
    if (!db.students.includes(name)) {
        db.students.push(name);
        db.students.sort();
        saveDB();
        renderAttendanceList();
        updateStudentSelect();
    }
    input.value = '';
}

function getNormalizedRecord(record) {
    if (!record) return { status: '', time: '', reason: '' };
    if (typeof record === 'string') return { status: record, time: '', reason: '' };
    return record;
}

function renderAttendanceList() {
    const date = document.getElementById('attendanceDate').value;
       const container = document.getElementById('attendanceList');
    currentAttendanceTemp = JSON.parse(JSON.stringify(db.attendance[date] || {}));

    if (db.students.length === 0) {
        container.innerHTML = '<p style="color: #c4b5fd; opacity: 0.75;">Nenhum aluno cadastrado ainda.</p>';
        return;
    }

    renderAttendanceRowsOnly();
    renderAttendanceHistory();

}

function renderAttendanceRowsOnly() {
    const container = document.getElementById('attendanceList');
    container.innerHTML = db.students.map(student => {
        const rec = getNormalizedRecord(currentAttendanceTemp[student]);
        const status = rec.status;
        const timeTag = (status === 'S' && rec.time)
            ? `<span class="early-badge">🕒 Saiu às ${rec.time}${rec.reason ? ' • ' + rec.reason : ''}</span>`
            : '';

        return `
            <div class="student-row">
                <div>
                    <span style="font-weight: 500;">${student}</span>
                    ${timeTag}
                </div>
                <div class="attendance-actions" style="align-items: center;">
                    <button class="att-btn present ${status === 'P' ? 'selected' : ''}" 
                        onclick="markTemp('${student}', 'P')">Presente</button>
                    <button class="att-btn absent ${status === 'F' ? 'selected' : ''}" 
                        onclick="markTemp('${student}', 'F')">Falta</button>
                    <button class="att-btn early ${status === 'S' ? 'selected' : ''}" 
                        onclick="openEarlyExitModal('${student}')">🕒 Saiu + cedo</button>
                    <button class="delete-btn" title="Excluir aluno" 
                        onclick="deleteStudent('${student}')">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

function openEarlyExitModal(student) {
    selectedStudentForEarlyExit = student;
    const rec = getNormalizedRecord(currentAttendanceTemp[student]);
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);

    document.getElementById('earlyExitStudentLabel').innerHTML =
        `Informe o horário em que <strong>${student}</strong> saiu mais cedo:`;
    document.getElementById('earlyExitTimeInput').value = rec.time || currentTime;
    document.getElementById('earlyExitReasonInput').value = rec.reason || '';
    document.getElementById('earlyExitModal').style.display = 'flex';
}

function closeEarlyExitModal() {
    document.getElementById('earlyExitModal').style.display = 'none';
    selectedStudentForEarlyExit = null;
}

function confirmEarlyExit() {
    const time = document.getElementById('earlyExitTimeInput').value;
    const reason = document.getElementById('earlyExitReasonInput').value.trim();

    if (!time) {
        alert('Por favor, informe o horário da saída.');
        return;
    }

    if (selectedStudentForEarlyExit) {
        currentAttendanceTemp[selectedStudentForEarlyExit] = {
            status: 'S',
            time: time,
            reason: reason
        };
        renderAttendanceRowsOnly();
    }
    closeEarlyExitModal();
}

function markTemp(student, status) {
    currentAttendanceTemp[student] = { status: status, time: '', reason: '' };
    renderAttendanceRowsOnly();
}

function saveAttendance() {
    const date = document.getElementById('attendanceDate').value;
    if (!date) return alert('Selecione uma data!');
    db.attendance[date] = JSON.parse(JSON.stringify(currentAttendanceTemp));
    saveDB();
    renderEarlyExitHistory();
    alert('Chamada salva com sucesso para o dia ' + date.split('-').reverse().join('/'));
        renderAttendanceHistory();

}

function renderEarlyExitHistory() {
    const container = document.getElementById('earlyExitHistoryList');
    if (!container) return;

    const records = [];
    Object.keys(db.attendance).sort().reverse().forEach(date => {
        const dayRecords = db.attendance[date];
        Object.keys(dayRecords).forEach(student => {
            const rec = getNormalizedRecord(dayRecords[student]);
            if (rec.status === 'S') {
                records.push({
                    date,
                    student,
                    time: rec.time || '--:--',
                    reason: rec.reason || 'Sem observação'
                });
            }
        });
    });

    if (records.length === 0) {
        container.innerHTML = '<p style="color: #c4b5fd; opacity: 0.75;">Nenhuma saída antecipada registrada até o momento.</p>';
        return;
    }

    container.innerHTML = records.map(r => `
        <div class="student-row" style="border-left: 3px solid #fbbf24;">
            <div>
                <strong>${r.student}</strong>
                <span class="early-badge">🕒 Saiu às ${r.time}</span>
                <div style="font-size: 0.82rem; color: #c4b5fd; margin-top: 4px;">
                    📅 Dia ${r.date.split('-').reverse().join('/')} • ${r.reason}
                </div>
            </div>
        </div>
    `).join('');
}
function renderAttendanceHistory() {
    const container = document.getElementById('attendanceHistoryList');
    if (!container) return;

    const dates = Object.keys(db.attendance || {}).sort().reverse();

    if (dates.length === 0) {
        container.innerHTML = '<p class="subtitle-text" style="margin:0;">Nenhuma chamada salva até o momento.</p>';
        return;
    }

    container.innerHTML = dates.map(date => {
        const dayRecords = db.attendance[date];
        const students = Object.keys(dayRecords);
        
        let presentes = 0;
        let faltas = 0;
        let saidas = 0;

        students.forEach(student => {
            const rec = getNormalizedRecord(dayRecords[student]);
            if (rec.status === 'P') presentes++;
            else if (rec.status === 'F') faltas++;
            else if (rec.status === 'S') saidas++;
        });

        const formattedDate = date.split('-').reverse().join('/');

        return `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; margin-bottom:8px; background:rgba(255,255,255,0.03); border:1px solid rgba(168,85,247,0.2); border-radius:10px;">
                <div>
                    <strong style="color:#e9d5ff; font-size:0.95rem;">📆 Dia ${formattedDate}</strong>
                    <div style="font-size:0.82rem; color:#9ca3af; margin-top:4px;">
                        <span style="color:#4ade80;">✔ Presentes: ${presentes}</span> • 
                        <span style="color:#f87171;">✖ Faltas: ${faltas}</span>
                        ${saidas > 0 ? ` • <span style="color:#c084fc;">🕒 Saídas: ${saidas}</span>` : ''}
                    </div>
                </div>
                <button type="button" class="btn btn-sm" onclick="loadAttendanceFromHistory('${date}')">Ver / Editar</button>
            </div>
        `;
    }).join('');
}

function loadAttendanceFromHistory(date) {
    const dayRecords = db.attendance[date] || {};
    const students = Object.keys(dayRecords);
    const formattedDate = date.split('-').reverse().join('/');

    let presentes = 0;
    let faltas = 0;
    let saidas = 0;

    const rowsHtml = students.length === 0
        ? '<p style="color:#9ca3af; text-align:center;">Nenhum registro encontrado para este dia.</p>'
        : students.map(student => {
            const rec = getNormalizedRecord(dayRecords[student]);
            let badge = '<span style="color:#9ca3af;">Não marcado</span>';

            if (rec.status === 'P') {
                presentes++;
                badge = '<span style="background:rgba(74,222,128,0.15); color:#4ade80; padding:4px 10px; border-radius:20px; font-size:0.8rem; font-weight:600;">✔ Presente</span>';
            } else if (rec.status === 'F') {
                faltas++;
                badge = '<span style="background:rgba(248,113,113,0.15); color:#f87171; padding:4px 10px; border-radius:20px; font-size:0.8rem; font-weight:600;">✖ Falta</span>';
            } else if (rec.status === 'S') {
                saidas++;
                badge = `<span style="background:rgba(192,132,252,0.15); color:#c084fc; padding:4px 10px; border-radius:20px; font-size:0.8rem; font-weight:600;">🕒 Saída (${rec.time || '--:--'})</span>`;
            }

            const motivoHtml = (rec.status === 'S' && rec.reason)
                ? `<div style="font-size:0.78rem; color:#c4b5fd; margin-top:4px;">Motivo: ${rec.reason}</div>`
                : '';

            return `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-bottom:1px solid rgba(168,85,247,0.15);">
                    <div>
                        <strong style="color:#f3e8ff; font-size:0.95rem;">${student}</strong>
                        ${motivoHtml}
                    </div>
                    <div>${badge}</div>
                </div>
            `;
        }).join('');

    let modal = document.getElementById('historyDetailsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'historyDetailsModal';
        document.body.appendChild(modal);
    }

    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:9999; padding:16px;';

    modal.innerHTML = `
        <div style="background:#160d24; border:1px solid rgba(168,85,247,0.4); border-radius:16px; width:100%; max-width:480px; max-height:85vh; display:flex; flex-direction:column; box-shadow:0 20px 50px rgba(0,0,0,0.6);">
            <div style="padding:18px 20px; border-bottom:1px solid rgba(168,85,247,0.2); display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <h3 style="margin:0; color:#f3e8ff; font-size:1.15rem;">📅 Chamada do Dia ${formattedDate}</h3>
                    <div style="font-size:0.82rem; color:#9ca3af; margin-top:5px;">
                        <span style="color:#4ade80;">✔ Presentes: <strong>${presentes}</strong></span> • 
                        <span style="color:#f87171;">✖ Faltas: <strong>${faltas}</strong></span>
                        ${saidas > 0 ? ` • <span style="color:#c084fc;">🕒 Saídas: <strong>${saidas}</strong></span>` : ''}
                    </div>
                </div>
                <button type="button" onclick="closeHistoryDetailsModal()" style="background:none; border:none; color:#9ca3af; font-size:1.5rem; cursor:pointer; line-height:1;">&times;</button>
            </div>

            <div style="padding:10px 20px; overflow-y:auto; flex:1;">
                ${rowsHtml}
            </div>

            <div style="padding:14px 20px; border-top:1px solid rgba(168,85,247,0.2); display:flex; justify-content:flex-end; gap:10px;">
                <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.08);" onclick="editAttendanceFromModal('${date}')">✏️ Editar este dia</button>
                <button type="button" class="btn btn-sm" onclick="closeHistoryDetailsModal()">Fechar</button>
            </div>
        </div>
    `;
}

function closeHistoryDetailsModal() {
    const modal = document.getElementById('historyDetailsModal');
    if (modal) modal.style.display = 'none';
}

function editAttendanceFromModal(date) {
    closeHistoryDetailsModal();
    const dateInput = document.getElementById('attendanceDate');
    if (dateInput) {
        dateInput.value = date;
        dateInput.dispatchEvent(new Event('change'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}


function deleteStudent(name) {
    if (!confirm(`Deseja realmente apagar o aluno "${name}" da lista?`)) return;

    db.students = db.students.filter(s => s !== name);

    Object.keys(db.attendance).forEach(date => {
        delete db.attendance[date][name];
    });
    delete currentAttendanceTemp[name];

    saveDB();
    renderAttendanceList();
    renderEarlyExitHistory();
    renderAttendanceHistory();
    updateStudentSelect();
}

function renderStats() {
    const container = document.getElementById('statsContainer');
    const dates = Object.keys(db.attendance);

    if (dates.length === 0 || db.students.length === 0) {
        container.innerHTML = '<p style="color: #c4b5fd; opacity: 0.75;">Salve pelo menos uma chamada para ver as estatísticas.</p>';
        return;
    }

    container.innerHTML = db.students.map(student => {
        let presences = 0;
        let absences = 0;
        let earlyExits = 0;

        dates.forEach(d => {
            const rec = getNormalizedRecord(db.attendance[d][student]);
            if (rec.status === 'P') presences++;
            if (rec.status === 'F') absences++;
            if (rec.status === 'S') {
                earlyExits++;
                presences++;
            }
        });

        const total = presences + absences;
        const percPresence = total > 0 ? Math.round((presences / total) * 100) : 0;
        const percAbsence = total > 0 ? 100 - percPresence : 0;

        return `
            <div style="background: var(--bg-input); padding: 16px; border-radius: 15px; margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
                    <strong>${student}</strong>
                    <span style="font-size: 0.85rem;">
                        <span style="color: var(--success);">Presença: ${percPresence}% (${presences})</span> | 
                        <span style="color: var(--danger);">Faltas: ${percAbsence}% (${absences})</span>
                        ${earlyExits > 0 ? ` | <span style="color: #fde68a;">Saídas + cedo: ${earlyExits}</span>` : ''}
                    </span>
                </div>
                <div class="progress-bg">
                    <div class="progress-fill" style="width: ${percPresence}%;"></div>
                </div>
            </div>
        `;
    }).join('');
}

function updateStudentSelect() {
    const select = document.getElementById('noteStudentSelect');
    select.innerHTML = db.students.map(s => `<option value="${s}">${s}</option>`).join('');
}

function addStudentNote() {
    const student = document.getElementById('noteStudentSelect').value;
    const category = document.getElementById('noteCategory').value;
    const text = document.getElementById('noteText').value.trim();

    if (!student || !text) return alert('Escolha o aluno e escreva a observação.');

    db.notes.unshift({
        id: Date.now(),
        student,
        category,
        text,
        date: new Date().toLocaleDateString('pt-BR')
    });

    saveDB();
    document.getElementById('noteText').value = '';
    renderNotes();
}

function renderNotes() {
    const container = document.getElementById('notesList');
    if (db.notes.length === 0) {
        container.innerHTML = '<p style="color: #c4b5fd; opacity: 0.75;">Nenhuma observação registrada.</p>';
        return;
    }
container.innerHTML = db.notes.map(n => `
        <div style="background: var(--bg-input); padding: 14px; border-radius: 15px; margin-bottom: 10px; border-left: 3px solid var(--purple-neon);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <strong>${n.student}</strong>
                <span class="tag-badge">${n.category}</span>
            </div>
            <p style="font-size: 0.9rem; color: #f3e8ff; margin-bottom: 6px;">${n.text}</p>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <small style="color: #c4b5fd; opacity: 0.7;">Registrado em ${n.date}</small>
                <button class="delete-btn" onclick="deleteNote(${n.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

function deleteNote(id) {
    db.notes = db.notes.filter(n => n.id !== id);
    saveDB();
    renderNotes();
}

function addAgendaItem() {
    const date = document.getElementById('agendaDate').value;
    const time = document.getElementById('agendaTime').value;
    const task = document.getElementById('agendaTask').value.trim();

    if (!date || !task) return alert('Preencha a data e a tarefa.');

    db.agenda.push({ id: Date.now(), date, time, task, done: false });
    db.agenda.sort((a, b) => a.date.localeCompare(b.date));
    saveDB();
    document.getElementById('agendaTask').value = '';
    renderAgenda();
}

function toggleAgenda(id) {
    const item = db.agenda.find(a => a.id === id);
    if (item) item.done = !item.done;
    saveDB();
      renderAgenda();
}

function deleteAgenda(id) {
    db.agenda = db.agenda.filter(a => a.id !== id);
    saveDB();
    renderAgenda();
}

function renderAgenda() {
    const container = document.getElementById('agendaList');
    if (db.agenda.length === 0) {
        container.innerHTML = '<p style="color: #c4b5fd; opacity: 0.75;">Sua agenda está livre por enquanto.</p>';
        return;
    }

    container.innerHTML = db.agenda.map(item => `
        <div class="student-row" style="opacity: ${item.done ? '0.5' : '1'};">
            <div style="display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick="toggleAgenda(${item.id})">
                <span style="color: var(--purple-neon); font-size: 1.2rem;">${item.done ? '☑' : '☐'}</span>
                <div>
                    <div style="font-weight: 500; text-decoration: ${item.done ? 'line-through' : 'none'};">${item.task}</div>
                    <small style="color: var(--purple-soft);">
                        📅 ${item.date.split('-').reverse().join('/')} ${item.time ? 'às ' + item.time : ''}
                    </small>
                </div>
            </div>
            <button class="delete-btn" onclick="deleteAgenda(${item.id})">🗑️</button>
        </div>
    `).join('');
}

function addTransaction() {
    const type = document.getElementById('finType').value;
    const desc = document.getElementById('finDesc').value.trim();
    const amount = parseFloat(document.getElementById('finAmount').value);

    if (!desc || isNaN(amount) || amount <= 0) return alert('Preencha a descrição e um valor válido.');

    db.finances.unshift({
        id: Date.now(),
        type,
        desc,
        amount,
        date: new Date().toLocaleDateString('pt-BR')
    });

    saveDB();
    document.getElementById('finDesc').value = '';
    document.getElementById('finAmount').value = '';
    renderFinances();
}

function deleteTransaction(id) {
    db.finances = db.finances.filter(f => f.id !== id);
    saveDB();
    renderFinances();
}

function renderFinances() {
    let income = 0;
    let expense = 0;

    db.finances.forEach(f => {
        if (f.type === 'income') income += f.amount;
        else expense += f.amount;
    });

    const balance = income - expense;

    document.getElementById('totalIncome').innerText = income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    document.getElementById('totalExpense').innerText = expense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    document.getElementById('totalBalance').innerText = balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const alertBox = document.getElementById('financeAlert');
    if (balance >= 0) {
        alertBox.className = 'status-banner status-green';
        alertBox.innerHTML = `<span>✅ Você está no VERDE! Saldo positivo de ${balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.</span>`;
    } else {
        alertBox.className = 'status-banner status-red';
        alertBox.innerHTML = `<span>⚠️ Atenção: Você está no VERMELHO! Déficit de ${Math.abs(balance).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.</span>`;
    }

    const list = document.getElementById('transactionList');
    list.innerHTML = db.finances.map(f => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid var(--border-subtle);">
            <div>
                <div style="font-size: 0.9rem; font-weight: 500;">${f.desc}</div>
                <small style="color: #c4b5fd; opacity: 0.7;">${f.date}</small>
            </div>
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-weight: 600; color: ${f.type === 'income' ? 'var(--success)' : 'var(--danger)'};">
                    ${f.type === 'income' ? '+' : '-'} ${f.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
                <button class="delete-btn" onclick="deleteTransaction(${f.id})">🗑️</button>
            </div>
        </div>
    `).join('');

    drawDoughnutChart(income, expense);
}

function drawDoughnutChart(income, expense) {
    const canvas = document.getElementById('financeChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 85;
    const cutout = 58;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const total = income + expense;
    if (total === 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = '#271d3b';
        ctx.fill();
    } else {
        const incomeAngle = (income / total) * 2 * Math.PI;

        if (income > 0) {
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + incomeAngle);
            ctx.closePath();
            ctx.fillStyle = '#10b981';
            ctx.fill();
        }

        if (expense > 0) {
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, -Math.PI / 2 + incomeAngle, 1.5 * Math.PI);
            ctx.closePath();
            ctx.fillStyle = '#fb7185';
            ctx.fill();
        }
    }

    ctx.beginPath();
    ctx.arc(centerX, centerY, cutout, 0, 2 * Math.PI);
    ctx.fillStyle = '#120d1c';
    ctx.fill();

    ctx.fillStyle = '#f0abfc';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total === 0 ? 'Sem dados' : 'Balanço', centerX, centerY);
}
// ================= EXPORTAÇÃO EXCEL PROFISSIONAL (ROXO, PRETO E BRANCO) =================
function openExportModal() {
    document.getElementById('exportModal').style.display = 'flex';
}

function closeExportModal() {
    document.getElementById('exportModal').style.display = 'none';
}

function toggleAllExports(masterCheckbox) {
    document.querySelectorAll('.export-option').forEach(cb => {
        cb.checked = masterCheckbox.checked;
    });
}

function syncAllCheckbox() {
    const options = Array.from(document.querySelectorAll('.export-option'));
    document.getElementById('chkExportAll').checked = options.every(cb => cb.checked);
}

function createChartImageForExcel(title, labels, values, colors) {
    const c = document.createElement('canvas');
    c.width = 680;
    c.height = 310;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#E9D5FF';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, c.width - 4, c.height - 4);

    ctx.fillStyle = '#120D1C';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, c.width / 2, 34);

    const maxVal = Math.max(...values, 1);
    const chartLeft = 70;
    const chartBottom = 250;
    const chartHeight = 175;
    const chartWidth = c.width - 140;

    ctx.strokeStyle = '#F3E8FF';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = chartBottom - (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(chartLeft, y);
        ctx.lineTo(chartLeft + chartWidth, y);
        ctx.stroke();
    }

    const barArea = chartWidth / labels.length;
    const barWidth = Math.min(75, barArea * 0.52);

    labels.forEach((label, idx) => {
        const val = values.at(idx);
        const barH = (val / maxVal) * chartHeight;
        const x = chartLeft + idx * barArea + (barArea - barWidth) / 2;
        const y = chartBottom - barH;

        ctx.fillStyle = colors.at(idx % colors.length);
        ctx.fillRect(x, y, barWidth, barH);

        ctx.fillStyle = '#120D1C';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        const displayVal = typeof val === 'number' && title.includes('R$')
            ? val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
            : val;
        ctx.fillText(displayVal, x + barWidth / 2, y - 8);

        ctx.fillStyle = '#3B0764';
        ctx.font = '600 12px sans-serif';
        const shortLabel = label.length > 14 ? label.slice(0, 13) + '…' : label;
        ctx.fillText(shortLabel, x + barWidth / 2, chartBottom + 22);
    });

    return c.toDataURL('image/png');
}

function styleBannerHeader(ws, titleText, subtitleText, lastColLetter) {
    ws.mergeCells(`A1:${lastColLetter}1`);
    const titleCell = ws.getCell('A1');
    titleCell.value = `MY LIFE GABI — ${titleText}`;
    titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D0916' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(1).height = 34;

    ws.mergeCells(`A2:${lastColLetter}2`);
    const subCell = ws.getCell('A2');
    subCell.value = subtitleText;
    subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FFF5D0FE' } };
    subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6B21A8' } };
    subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(2).height = 22;
}

function styleTableHeaderRow(row) {
    row.height = 24;
    row.eachCell(cell => {
        cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF120D1C' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
            top: { style: 'thin', color: { argb: 'FF9333EA' } },
            bottom: { style: 'medium', color: { argb: 'FF9333EA' } }
        };
    });
}

async function generateStyledExcel() {
    const incFinance = document.getElementById('chkExportFinance').checked;
     const incAttendance = document.getElementById('chkExportAttendance').checked;
    const incNotes = document.getElementById('chkExportNotes').checked;
    const incAgenda = document.getElementById('chkExportAgenda').checked;

    if (!incFinance && !incAttendance && !incNotes && !incAgenda) {
        alert('Selecione pelo menos uma opção para exportar.');
        return;
    }

    if (typeof ExcelJS === 'undefined') {
        alert('Aguarde o carregamento da biblioteca de Excel e tente novamente.');
        return;
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'My Life Gabi';
    workbook.created = new Date();
    const todayStr = new Date().toLocaleDateString('pt-BR');

    if (incFinance) {
        const wsFin = workbook.addWorksheet('Financeiro - My Life', {
            views: [{ showGridLines: true }]
        });

        styleBannerHeader(
            wsFin,
            'PAINEL EXECUTIVO FINANCEIRO',
            `Professora Paulina | Gerado em ${todayStr}`,
            'E'
        );

        let totalIncome = 0;
        let totalExpense = 0;
        db.finances.forEach(f => {
            if (f.type === 'income') totalIncome += f.amount;
            else totalExpense += f.amount;
        });
        const balance = totalIncome - totalExpense;

        const kpis = [
            { col: 'A', label: 'ENTRADAS TOTAIS', val: totalIncome, color: 'FF10B981' },
            { col: 'C', label: 'SAÍDAS / GASTOS', val: totalExpense, color: 'FFE11D48' },
            { col: 'E', label: 'SALDO ATUAL', val: balance, color: balance >= 0 ? 'FF7E22CE' : 'FFE11D48' }
        ];

        wsFin.getRow(4).height = 20;
        wsFin.getRow(5).height = 28;

        kpis.forEach(k => {
            const lbl = wsFin.getCell(`${k.col}4`);
            lbl.value = k.label;
            lbl.font = { size: 9, bold: true, color: { argb: 'FF581C87' } };
            lbl.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3E8FF' } };
            lbl.alignment = { horizontal: 'center', vertical: 'middle' };

            const valCell = wsFin.getCell(`${k.col}5`);
            valCell.value = k.val;
            valCell.numFmt = '"R$ "#,##0.00';
            valCell.font = { size: 14, bold: true, color: { argb: k.color } };
            valCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
            valCell.alignment = { horizontal: 'center', vertical: 'middle' };
            valCell.border = {
                left: { style: 'thin', color: { argb: 'FFD8B4FE' } },
                right: { style: 'thin', color: { argb: 'FFD8B4FE' } },
                bottom: { style: 'medium', color: { argb: 'FF9333EA' } }
            };
        });

        wsFin.mergeCells('A7:E7');
        const secTitle = wsFin.getCell('A7');
        secTitle.value = 'HISTÓRICO DETALHADO DE MOVIMENTAÇÕES';
        secTitle.font = { size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        secTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7E22CE' } };
        secTitle.alignment = { vertical: 'middle', indent: 1 };
        wsFin.getRow(7).height = 24;

        const headerRow = wsFin.getRow(8);
        headerRow.values = ['Data', 'Tipo', 'Descrição', 'Status', 'Valor (R$)'];
        styleTableHeaderRow(headerRow);

        db.finances.forEach((f, idx) => {
            const r = wsFin.addRow([
                f.date,
                f.type === 'income' ? 'Rendimento' : 'Despesa',
                f.desc,
                f.type === 'income' ? 'Entrada (+)' : 'Saída (-)',
                f.amount
            ]);
            r.height = 21;
            const zebraColor = idx % 2 === 0 ? 'FFFFFFFF' : 'FFFAF5FF';
            r.eachCell((cell, colNumber) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraColor } };
                cell.border = { bottom: { style: 'thin', color: { argb: 'FFE9D5FF' } } };
                cell.alignment = { vertical: 'middle', horizontal: colNumber === 3 ? 'left' : 'center' };
                if (colNumber === 5) {
                    cell.numFmt = '"R$ "#,##0.00';
                    cell.font = {
                        bold: true,
                        color: { argb: f.type === 'income' ? 'FF059669' : 'FFE11D48' }
                    };
                }
            });
        });

        wsFin.columns = [
            { width: 18 },
            { width: 18 },
            { width: 38 },
            { width: 18 },
            { width: 22 }
        ];

        const chartBase64 = createChartImageForExcel(
            'Resumo Financeiro (R$) - My Life Gabi',
            ['Entradas', 'Saídas', 'Saldo Atual'],
            [totalIncome, totalExpense, Math.max(0, balance)],
            ['#9333EA', '#120D1C', '#C084FC']
        );
        const imageId = workbook.addImage({ base64: chartBase64, extension: 'png' });
        const chartStartRow = Math.max(11, db.finances.length + 10);
        wsFin.addImage(imageId, {
            tl: { col: 0, row: chartStartRow },
            ext: { width: 540, height: 245 }
        });
    }

    if (incAttendance) {
        const wsAtt = workbook.addWorksheet('Frequência & Saídas - My Life');
        styleBannerHeader(
            wsAtt,
            'CONTROLE DE FREQUÊNCIA, FALTAS E SAÍDAS ANTECIPADAS',
            `Professora Paulina | Gerado em ${todayStr}`,
            'F'
        );

        wsAtt.mergeCells('A4:F4');
        const secAtt = wsAtt.getCell('A4');
        secAtt.value = 'DESEMPENHO DE FREQUÊNCIA POR ALUNO';
        secAtt.font = { size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        secAtt.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7E22CE' } };
        secAtt.alignment = { vertical: 'middle', indent: 1 };
        wsAtt.getRow(4).height = 24;

        const attHeader = wsAtt.getRow(5);
        attHeader.values = ['Aluno', 'Presenças', 'Faltas', 'Saídas + Cedo', 'Total Aulas', '% Frequência'];
        styleTableHeaderRow(attHeader);

        const dates = Object.keys(db.attendance);
        const studentNames = new Array();
        const studentPercs = new Array();

        db.students.forEach((student, idx) => {
            let p = 0, f = 0, s = 0;
            dates.forEach(d => {
                const rec = getNormalizedRecord(db.attendance[d][student]);
                if (rec.status === 'P') p++;
                if (rec.status === 'F') f++;
                if (rec.status === 'S') { s++; p++; }
            });
            const total = p + f;
            const perc = total > 0 ? Math.round((p / total) * 100) : 0;

            studentNames.push(student.split(' ').at(0));
            studentPercs.push(perc);

            const r = wsAtt.addRow([student, p, f, s, total, `${perc}%`]);
            r.height = 21;
            const zebraColor = idx % 2 === 0 ? 'FFFFFFFF' : 'FFFAF5FF';
            r.eachCell((cell, colNumber) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraColor } };
                cell.border = { bottom: { style: 'thin', color: { argb: 'FFE9D5FF' } } };
                cell.alignment = { vertical: 'middle', horizontal: colNumber === 1 ? 'left' : 'center' };
                if (colNumber === 6) {
                    cell.font = { bold: true, color: { argb: perc >= 75 ? 'FF6B21A8' : 'FFE11D48' } };
                }
            });
        });

        const exitStartRow = db.students.length + 8;
        wsAtt.mergeCells(`A${exitStartRow}:F${exitStartRow}`);
        const secExit = wsAtt.getCell(`A${exitStartRow}`);
        secExit.value = 'REGISTRO DETALHADO DE SAÍDAS ANTECIPADAS (HORÁRIOS)';
        secExit.font = { size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        secExit.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF120D1C' } };
        secExit.alignment = { vertical: 'middle', indent: 1 };
        wsAtt.getRow(exitStartRow).height = 24;

        const exitHeader = wsAtt.getRow(exitStartRow + 1);
        exitHeader.values = ['Data', 'Aluno', 'Horário da Saída', 'Motivo / Observação', '', ''];
        styleTableHeaderRow(exitHeader);

        let exitCount = 0;
        dates.sort().reverse().forEach(d => {
            Object.keys(db.attendance[d]).forEach(st => {
                const rec = getNormalizedRecord(db.attendance[d][st]);
                if (rec.status === 'S') {
                    const r = wsAtt.addRow([
                        d.split('-').reverse().join('/'),
                        st,
                        rec.time || '--:--',
                        rec.reason || 'Saída antecipada registrada',
                        '',
                        ''
                    ]);
                    r.height = 20;
                    r.eachCell((cell, colNum) => {
                        if (colNum <= 4) {
                            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAF5FF' } };
                            cell.border = { bottom: { style: 'thin', color: { argb: 'FFE9D5FF' } } };
                            cell.alignment = { vertical: 'middle', horizontal: colNum === 4 ? 'left' : 'center' };
                        }
                    });
                    exitCount++;
                }
            });
        });

        wsAtt.columns = [
            { width: 28 },
            { width: 16 },
            { width: 18 },
            { width: 28 },
            { width: 16 },
            { width: 18 }
        ];

        if (studentNames.length > 0) {
            const attChart = createChartImageForExcel(
                'Frequência dos Alunos (%) - My Life Gabi',
                studentNames.slice(0, 8),
                studentPercs.slice(0, 8),
                ['#7E22CE', '#120D1C', '#A855F7', '#3B0764']
            );
            const attImgId = workbook.addImage({ base64: attChart, extension: 'png' });
            wsAtt.addImage(attImgId, {
                   tl: { col: 0, row: exitStartRow + exitCount + 3 },
                ext: { width: 580, height: 255 }
            });
        }
    }

    if (incNotes) {
        const wsNotes = workbook.addWorksheet('Ocorrências - My Life');
        styleBannerHeader(
            wsNotes,
            'REGISTRO DE OCORRÊNCIAS E OBSERVAÇÕES',
            `Professora Paulina | Gerado em ${todayStr}`,
            'D'
        );

        const noteHeader = wsNotes.getRow(4);
        noteHeader.values = ['Data', 'Aluno', 'Categoria', 'Observação Detalhada'];
        styleTableHeaderRow(noteHeader);

        db.notes.forEach((n, idx) => {
            const r = wsNotes.addRow([n.date, n.student, n.category, n.text]);
            r.height = 22;
            const zebraColor = idx % 2 === 0 ? 'FFFFFFFF' : 'FFFAF5FF';
            r.eachCell((cell, colNum) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraColor } };
                cell.border = { bottom: { style: 'thin', color: { argb: 'FFE9D5FF' } } };
                cell.alignment = { vertical: 'middle', horizontal: colNum === 4 ? 'left' : 'center' };
            });
        });

        wsNotes.columns = [
            { width: 16 },
            { width: 26 },
            { width: 28 },
            { width: 50 }
        ];
    }

    if (incAgenda) {
        const wsAgenda = workbook.addWorksheet('Agenda - My Life');
        styleBannerHeader(
            wsAgenda,
            'AGENDA DE COMPROMISSOS DOCENTES E PESSOAIS',
            `Professora Paulina | Gerado em ${todayStr}`,
            'D'
        );

        const agHeader = wsAgenda.getRow(4);
        agHeader.values = ['Data', 'Horário', 'Compromisso / Tarefa', 'Status'];
        styleTableHeaderRow(agHeader);

        db.agenda.forEach((item, idx) => {
            const r = wsAgenda.addRow([
                item.date.split('-').reverse().join('/'),
                item.time || '--:--',
                item.task,
                item.done ? 'Concluído ✓' : 'Pendente'
            ]);
            r.height = 22;
            const zebraColor = idx % 2 === 0 ? 'FFFFFFFF' : 'FFFAF5FF';
            r.eachCell((cell, colNum) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraColor } };
                cell.border = { bottom: { style: 'thin', color: { argb: 'FFE9D5FF' } } };
                cell.alignment = { vertical: 'middle', horizontal: colNum === 3 ? 'left' : 'center' };
            });
        });

        wsAgenda.columns = [
            { width: 18 },
            { width: 16 },
            { width: 46 },
            { width: 18 }
        ];
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
        a.download = `My_Life_Gabi_Relatorio_${todayStr.split('/').join('-')}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    closeExportModal();
}